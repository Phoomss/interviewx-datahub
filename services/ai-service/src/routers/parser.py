import hmac
import html
import re
import shutil
from io import BytesIO
from typing import Dict, Any, List
from fastapi import APIRouter, Header, HTTPException, Response, status
from pydantic import BaseModel, Field
import pymupdf as fitz
from docx import Document
from minio import Minio

from src.schemas.profile import (
    ExtractTextRequest,
    ExtractTextResponse,
    ExtractProfileRequest,
    ExtractProfileResponse,
    PageExtractionDetail,
    ResumeProfileData,
    WorkExperience,
    Education,
)
from src.config import settings
from src.services.extractor import (
    classify_document,
    parse_resume,
)
from src.services.llm_extractor import LlmExtractorService

router = APIRouter(prefix="/internal/v1/parser", tags=["Parser"])


class RenderPdfRequest(BaseModel):
    title: str = Field(default="InterviewX Document", max_length=300)
    text: str = Field(..., min_length=1)


def verify_internal_key(x_internal_service_key: str = Header(default="")):
    if (not settings.internal_service_key.strip() or not x_internal_service_key.strip()
        or x_internal_service_key == settings.gpu_training_worker_token
        or not hmac.compare_digest(x_internal_service_key.encode("utf-8"), settings.internal_service_key.encode("utf-8"))):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal service key",
        )


def detect_document_language(text: str) -> str:
    """Heuristic language detection: Thai, English, or Mixed."""
    thai_chars = len(re.findall(r"[\u0E00-\u0E7F]", text))
    latin_chars = len(re.findall(r"[a-zA-Z]", text))
    if thai_chars > 20 and latin_chars > 20:
        ratio = min(thai_chars, latin_chars) / max(thai_chars, latin_chars, 1)
        if ratio >= 0.2:
            return "mixed"
    if thai_chars > latin_chars:
        return "th"
    return "en"


def _run_page_ocr(page: Any, limitations: List[str], page_label: str) -> tuple[str, bool, float]:
    """Run real Tesseract OCR via PyMuPDF only when Tesseract binary is available."""
    if not shutil.which("tesseract"):
        limitations.append(
            f"{page_label}: Tesseract OCR binary is not installed in this runtime environment."
        )
        return "", False, 0.0

    for lang_code in ("tha+eng", "eng"):
        try:
            tp = page.get_textpage_ocr(language=lang_code)
            ocr_text = tp.extractText().strip()
            if ocr_text:
                if lang_code == "eng":
                    limitations.append(
                        f"{page_label}: Thai OCR traineddata unavailable; used English-only OCR."
                    )
                return ocr_text, True, 0.85
        except Exception as ocr_err:
            if lang_code == "eng":
                limitations.append(f"{page_label}: PyMuPDF OCR failed ({ocr_err}).")
    return "", False, 0.0


@router.post("/extract-text", response_model=ExtractTextResponse)
def extract_text(request: ExtractTextRequest, x_internal_service_key: str = Header(default="")):
    verify_internal_key(x_internal_service_key)
    client = Minio(
        settings.minio_endpoint,
        access_key=settings.minio_root_user,
        secret_key=settings.minio_root_password,
        secure=settings.minio_use_ssl,
    )
    response = None
    pages: List[PageExtractionDetail] = []
    limitations: List[str] = []
    metadata: Dict[str, Any] = {}
    raw_text = ""
    page_count = 1

    try:
        response = client.get_object(request.storage_bucket, request.storage_key)
        content = response.read()
        file_type = request.file_type.upper().strip()

        if file_type == "PDF":
            pdf = fitz.open(stream=content, filetype="pdf")
            page_count = pdf.page_count
            pages_text = []

            for idx, page in enumerate(pdf):
                page_str = page.get_text("text").strip()
                ocr_applied = False
                ocr_conf = 1.0

                if not page_str:
                    page_str, ocr_applied, ocr_conf = _run_page_ocr(
                        page, limitations, f"Page {idx + 1}"
                    )
                    if not page_str:
                        limitations.append(
                            f"Page {idx+1} contains no selectable text and OCR extracted no readable content."
                        )

                tables_data: List[List[List[str]]] = []
                try:
                    tabs = page.find_tables()
                    for tab in tabs:
                        extracted = tab.extract()
                        if extracted:
                            tables_data.append(extracted)
                except Exception:
                    pass

                pages.append(
                    PageExtractionDetail(
                        page_number=idx + 1,
                        text=page_str,
                        ocr_applied=ocr_applied,
                        ocr_confidence=ocr_conf,
                        tables=tables_data,
                    )
                )
                if page_str:
                    pages_text.append(page_str)

            raw_text = "\n\n".join(pages_text)
            metadata = {k: v for k, v in (pdf.metadata or {}).items() if v}
            pdf.close()

        elif file_type == "DOCX":
            document = Document(BytesIO(content))
            parts = [paragraph.text.strip() for paragraph in document.paragraphs if paragraph.text.strip()]
            tables_data = []

            for table in document.tables:
                rows = []
                for row in table.rows:
                    cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                    if cells:
                        rows.append(cells)
                        parts.append(" | ".join(cells))
                if rows:
                    tables_data.append(rows)

            raw_text = "\n".join(parts)
            page_count = max(1, len(raw_text) // 2500)
            pages.append(
                PageExtractionDetail(
                    page_number=1,
                    text=raw_text,
                    ocr_applied=False,
                    ocr_confidence=1.0,
                    tables=tables_data,
                )
            )
            metadata = {
                "paragraph_count": len(document.paragraphs),
                "table_count": len(document.tables),
            }

        elif file_type in ["XLSX", "XLS"]:
            try:
                import openpyxl
            except ImportError as exc:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=f"openpyxl dependency is not installed: {exc}",
                )

            wb = openpyxl.load_workbook(BytesIO(content), data_only=True)
            sheet_texts = []
            tables_data = []

            for sheet_name in wb.sheetnames:
                sheet = wb[sheet_name]
                sheet_rows = []
                for row in sheet.iter_rows(values_only=True):
                    cells = [str(c).strip() for c in row if c is not None and str(c).strip()]
                    if cells:
                        sheet_rows.append(cells)
                        sheet_texts.append(" | ".join(cells))
                if sheet_rows:
                    tables_data.append(sheet_rows)

            raw_text = "\n".join(sheet_texts)
            page_count = max(1, len(wb.sheetnames))
            pages.append(
                PageExtractionDetail(
                    page_number=1,
                    text=raw_text,
                    ocr_applied=False,
                    ocr_confidence=1.0,
                    tables=tables_data,
                )
            )
            metadata = {"sheet_count": len(wb.sheetnames), "sheet_names": wb.sheetnames}

        elif file_type in ["PPTX", "PPT"]:
            try:
                from pptx import Presentation
            except ImportError as exc:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=f"python-pptx dependency is not installed: {exc}",
                )

            prs = Presentation(BytesIO(content))
            slide_texts = []
            page_count = max(1, len(prs.slides))

            for idx, slide in enumerate(prs.slides):
                shape_texts = []
                for shape in slide.shapes:
                    if hasattr(shape, "text") and shape.text.strip():
                        shape_texts.append(shape.text.strip())
                slide_str = "\n".join(shape_texts)
                slide_texts.append(f"--- Slide {idx+1} ---\n{slide_str}")
                pages.append(
                    PageExtractionDetail(
                        page_number=idx + 1,
                        text=slide_str,
                        ocr_applied=False,
                        ocr_confidence=1.0,
                    )
                )

            raw_text = "\n\n".join(slide_texts)
            metadata = {"slide_count": len(prs.slides)}

        elif file_type in ["PNG", "JPG", "JPEG", "TIFF"]:
            page_count = 1
            raw_text = ""
            ocr_applied = False
            ocr_conf = 0.0
            img_meta: Dict[str, Any] = {"image_format": file_type}

            img_doc = fitz.open(stream=content, filetype=file_type.lower())
            page = img_doc[0]
            rect = page.rect
            img_meta["width"] = round(rect.width, 2)
            img_meta["height"] = round(rect.height, 2)
            raw_text, ocr_applied, ocr_conf = _run_page_ocr(page, limitations, "Image")
            img_doc.close()

            if not raw_text:
                limitations.append(
                    "Document is a raster image. No text could be optically recognized without an active OCR engine."
                )

            pages.append(
                PageExtractionDetail(
                    page_number=1,
                    text=raw_text,
                    ocr_applied=ocr_applied,
                    ocr_confidence=ocr_conf,
                    tables=[],
                )
            )
            metadata = img_meta

        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported document type: {file_type}",
            )

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Unable to extract document text: {exc}",
        )
    finally:
        if response:
            try:
                response.close()
                response.release_conn()
            except Exception:
                pass

    lang = detect_document_language(raw_text)

    return ExtractTextResponse(
        raw_text=raw_text,
        page_count=page_count,
        extracted_metadata={"bucket": request.storage_bucket, "file_type": request.file_type, **metadata},
        pages=pages,
        detected_language=lang,
        limitations=limitations,
    )


@router.post("/render-pdf")
def render_unicode_pdf(request: RenderPdfRequest, x_internal_service_key: str = Header(default="")):
    """Render UTF-8 Thai/English document text into a real multi-page PDF via PyMuPDF HTMLBox."""
    verify_internal_key(x_internal_service_key)

    doc = fitz.open()
    try:
        safe_title = html.escape(request.title)
        paragraphs = [p for p in request.text.replace("\r\n", "\n").split("\n")]
        # Chunk paragraphs so each page fits cleanly on A4
        chunk_size = 38
        chunks = [paragraphs[i : i + chunk_size] for i in range(0, max(1, len(paragraphs)), chunk_size)]

        for page_idx, chunk in enumerate(chunks):
            page = doc.new_page(width=595, height=842)
            body_html = "<br/>".join(html.escape(line) if line.strip() else "&nbsp;" for line in chunk)
            header_html = (
                f"<h2 style='margin:0 0 10px 0;font-size:15px;color:#0f172a;'>{safe_title}</h2>"
                if page_idx == 0
                else f"<div style='font-size:10px;color:#64748b;margin-bottom:8px;'>{safe_title} — Page {page_idx + 1}</div>"
            )
            html_content = (
                "<div style='font-family:sans-serif;font-size:11px;line-height:1.5;color:#1e293b;'>"
                f"{header_html}"
                f"<div>{body_html}</div>"
                "</div>"
            )
            rect = fitz.Rect(42, 42, 553, 800)
            page.insert_htmlbox(rect, html_content)

        pdf_bytes = doc.tobytes()
        return Response(content=pdf_bytes, media_type="application/pdf")
    finally:
        doc.close()


@router.post("/extract-profile", response_model=ExtractProfileResponse)
def extract_profile(request: ExtractProfileRequest, x_internal_service_key: str = Header(default="")):
    verify_internal_key(x_internal_service_key)

    try:
        # 1. Deep Structured Extraction with Provenance and Classification via LlmExtractorService
        deep_data, pii_data, confidence = LlmExtractorService.extract(request.raw_text, request.document_id)

        # 2. Classic ResumeProfileData mapped directly from deep_data (preserving LLM semantic output)
        fallback_profile, _, _ = parse_resume(request.raw_text)

        mapped_skills = [s.skill_name for s in deep_data.skills if s.skill_name] or fallback_profile.skills
        mapped_experiences = (
            [
                WorkExperience(
                    company_name=exp.organization or exp.company_name,
                    role_title=exp.job_title or exp.role_title,
                    start_date=exp.start_date,
                    end_date=exp.end_date,
                    responsibilities=exp.responsibilities,
                    technologies_used=exp.tools_and_technologies or exp.technologies_used,
                )
                for exp in deep_data.experiences
            ]
            if deep_data.experiences
            else fallback_profile.experiences
        )
        mapped_educations = (
            [
                Education(
                    institution=edu.institution,
                    degree=edu.degree,
                    field_of_study=edu.major or "",
                    graduation_year=edu.graduation_year,
                )
                for edu in deep_data.educations
            ]
            if deep_data.educations
            else fallback_profile.educations
        )
        mapped_certs = (
            [c.certificate_name for c in deep_data.certifications if c.certificate_name]
            or fallback_profile.certifications
        )
        mapped_projects = (
            [
                {
                    "title": p.project_title,
                    "description": p.project_description,
                    "role": p.candidate_role,
                    "technologies": p.tools_and_technologies,
                }
                for p in deep_data.projects
            ]
            if deep_data.projects
            else fallback_profile.projects
        )

        profile_data = ResumeProfileData(
            professional_summary=(
                deep_data.profile.professional_summary or fallback_profile.professional_summary
            ),
            skills=mapped_skills,
            experiences=mapped_experiences,
            educations=mapped_educations,
            certifications=mapped_certs,
            projects=mapped_projects,
        )

        return ExtractProfileResponse(
            structured_data=profile_data,
            deep_structured_data=deep_data,
            pii_extracted=pii_data,
            provenance={"document_id": request.document_id, "text_chars": len(request.raw_text)},
            provenances_list=deep_data.provenances,
            confidence_score=confidence,
            extractor_version="interviewx-deep-extractor-v2.0",
            classification=deep_data.classification,
            classification_confidence=deep_data.classification_confidence,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Profile deep extraction failed: {exc}",
        )


@router.post("/classify")
def classify_endpoint(request: Dict[str, Any], x_internal_service_key: str = Header(default="")):
    verify_internal_key(x_internal_service_key)
    text = request.get("text", "")
    doc_type, conf = classify_document(text)
    return {
        "classification": doc_type,
        "confidence": conf,
    }
