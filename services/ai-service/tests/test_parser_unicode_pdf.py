import pymupdf as fitz

from src.config import settings
from src.routers.parser import RenderPdfRequest, render_unicode_pdf
from src.services.llm_extractor import LlmExtractorService


def test_render_unicode_pdf_preserves_thai_and_english_text():
    thai_sample = (
        "ประวัติย่อผู้สมัคร\n"
        "ชื่อตำแหน่ง: วิศวกรซอฟต์แวร์อาวุโส (Senior Software Engineer)\n"
        "ทักษะ: Python, TypeScript, NestJS"
    )
    res = render_unicode_pdf(
        RenderPdfRequest(title="เรซูเม่ทดสอบ", text=thai_sample),
        x_internal_service_key=settings.internal_service_key,
    )
    assert res.status_code == 200
    assert res.media_type == "application/pdf"
    assert res.body.startswith(b"%PDF-")

    doc = fitz.open(stream=res.body, filetype="pdf")
    extracted = "\n".join(page.get_text("text") for page in doc)
    doc.close()
    assert "วิศวกรซอฟต์แวร์อาวุโส" in extracted
    assert "Senior Software Engineer" in extracted
    assert "Python" in extracted


def test_llm_extractor_mapping_computes_real_language_and_provenance():
    raw_text = (
        "นางสาวสมหญิง ใจดี\n"
        "ตำแหน่ง: นักวิทยาศาสตร์ข้อมูล\n"
        "ประสบการณ์ที่ บริษัท เทคไทย จำกัด\n"
        "ทักษะ: Python, SQL"
    )
    parsed_json = {
        "profile": {
            "full_name": "นางสาวสมหญิง ใจดี",
            "professional_title": "นักวิทยาศาสตร์ข้อมูล",
            "professional_summary": "ผู้เชี่ยวชาญด้านข้อมูล",
        },
        "experiences": [
            {
                "organization": "บริษัท เทคไทย จำกัด",
                "job_title": "นักวิทยาศาสตร์ข้อมูล",
                "start_date": "2022-01",
                "end_date": "Present",
            }
        ],
        "skills": [{"skill_name": "Python"}, {"skill_name": "SQL"}],
        "educations": [],
        "projects": [],
        "certifications": [],
        "classification": "Resume",
        "confidence_score": 0.93,
    }
    deep_data, pii, score = LlmExtractorService._map_llm_json_to_deep_data(
        parsed_json, raw_text, "doc-th-1"
    )
    assert deep_data.detected_language == "th"
    assert score == 0.93
    assert len(deep_data.provenances) >= 3
    python_prov = next(p for p in deep_data.provenances if p.extracted_value == "Python")
    assert python_prov.source["text_start_offset"] == raw_text.lower().find("python")
    assert python_prov.is_ai_inferred is False
