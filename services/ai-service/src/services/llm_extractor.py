import json
import logging
import re
import urllib.request
import urllib.error
from typing import Tuple, Optional, Dict, Any, List

from src.config import settings
from src.schemas.profile import (
    DeepProfileData,
    ExtractedPII,
    PersonalProfile,
    EducationDetail,
    WorkExperienceDetail,
    SkillItem,
    ProjectDetail,
    CertificationDetail,
    FieldProvenance,
)
from src.services.extractor import deep_parse_document

logger = logging.getLogger("LlmExtractor")

EXTRACTION_SYSTEM_PROMPT = """You are an expert HR Data Scientist and Resume Intelligence Engine for InterviewX DataHub.
Your task is to accurately extract comprehensive structured professional data from candidate document text.

You MUST respond strictly with a valid JSON object matching this schema:
{
  "profile": {
    "full_name": "string or null",
    "email": "string or null",
    "phone_number": "string or null",
    "location": "string or null",
    "professional_title": "string",
    "professional_summary": "string",
    "industry": "string",
    "profession": "string",
    "career_level": "string"
  },
  "educations": [
    {
      "institution": "string",
      "degree": "string",
      "major": "string",
      "graduation_year": 2020,
      "gpa": 3.5
    }
  ],
  "experiences": [
    {
      "organization": "string",
      "job_title": "string",
      "start_date": "YYYY-MM",
      "end_date": "YYYY-MM or Present",
      "current_employment_status": true,
      "responsibilities": ["string"],
      "tools_and_technologies": ["string"],
      "measurable_results": ["string"]
    }
  ],
  "skills": [
    {
      "skill_name": "string",
      "category": "Technical Skills | Domain Knowledge | Analytical Skills | Communication | Leadership | Digital Skills",
      "proficiency": "Intermediate",
      "is_explicit": true
    }
  ],
  "projects": [
    {
      "project_title": "string",
      "project_description": "string",
      "candidate_role": "string",
      "tools_and_technologies": ["string"]
    }
  ],
  "certifications": [
    {
      "certificate_name": "string",
      "issuing_organization": "string",
      "issue_date": "YYYY or null"
    }
  ],
  "classification": "Resume | CV | Academic CV | Portfolio | Certificate | Other",
  "confidence_score": 0.95
}
Do not wrap in markdown quotes if possible, return raw JSON. Never invent facts not present in text.
"""


class LlmExtractorService:
    @classmethod
    def extract(cls, raw_text: str, document_id: str = "DOC-001") -> Tuple[DeepProfileData, ExtractedPII, float]:
        """
        Orchestrates Deep Structured Extraction.
        If GEMINI_API_KEY or OPENAI_API_KEY is configured, invokes LLM with schema validation.
        Otherwise, falls back to the deterministic heuristic extractor.
        """
        if settings.gemini_api_key:
            try:
                return cls._extract_via_gemini(raw_text, document_id)
            except Exception as e:
                logger.warning(f"Gemini LLM extraction failed: {e}. Falling back to heuristic extractor.")

        if settings.openai_api_key:
            try:
                return cls._extract_via_openai(raw_text, document_id)
            except Exception as e:
                logger.warning(f"OpenAI LLM extraction failed: {e}. Falling back to heuristic extractor.")

        # Default: Deterministic heuristic extractor with provenance
        deep_data, pii, conf = deep_parse_document(raw_text, document_id)
        deep_data.extraction_limitations.append(
            "Extracted via heuristic rule-based engine. Configure GEMINI_API_KEY or OPENAI_API_KEY for deep LLM semantic parsing."
        )
        return deep_data, pii, conf

    @classmethod
    def _extract_via_gemini(cls, raw_text: str, document_id: str) -> Tuple[DeepProfileData, ExtractedPII, float]:
        url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": f"{EXTRACTION_SYSTEM_PROMPT}\n\nDocument Text:\n{raw_text[:12000]}"}
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.1,
                "responseMimeType": "application/json",
            },
        }

        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": settings.gemini_api_key,
            },
            method="POST",
        )

        with urllib.request.urlopen(req, timeout=20) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            candidate = data.get("candidates", [{}])[0]
            text_response = candidate.get("content", {}).get("parts", [{}])[0].get("text", "")
            parsed_json = json.loads(text_response)
            return cls._map_llm_json_to_deep_data(parsed_json, raw_text, document_id)

    @classmethod
    def _extract_via_openai(cls, raw_text: str, document_id: str) -> Tuple[DeepProfileData, ExtractedPII, float]:
        url = "https://api.openai.com/v1/chat/completions"
        payload = {
            "model": "gpt-4o-mini",
            "messages": [
                {"role": "system", "content": EXTRACTION_SYSTEM_PROMPT},
                {"role": "user", "content": f"Document Text:\n{raw_text[:12000]}"},
            ],
            "temperature": 0.1,
            "response_format": {"type": "json_object"},
        }

        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {settings.openai_api_key}",
            },
            method="POST",
        )

        with urllib.request.urlopen(req, timeout=20) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            content = data["choices"][0]["message"]["content"]
            parsed_json = json.loads(content)
            return cls._map_llm_json_to_deep_data(parsed_json, raw_text, document_id)

    @classmethod
    def _map_llm_json_to_deep_data(
        cls, parsed: Dict[str, Any], raw_text: str, document_id: str
    ) -> Tuple[DeepProfileData, ExtractedPII, float]:
        prof_dict = parsed.get("profile", {})
        pii = ExtractedPII(
            full_name=prof_dict.get("full_name"),
            email=prof_dict.get("email"),
            phone_number=prof_dict.get("phone_number"),
            address=prof_dict.get("location"),
        )

        personal_profile = PersonalProfile(
            full_name=prof_dict.get("full_name"),
            email=prof_dict.get("email"),
            phone_number=prof_dict.get("phone_number"),
            location=prof_dict.get("location"),
            professional_title=prof_dict.get("professional_title", "Professional"),
            professional_summary=prof_dict.get("professional_summary", ""),
            industry=prof_dict.get("industry", "Technology"),
            profession=prof_dict.get("profession", "Specialist"),
            career_level=prof_dict.get("career_level", "Mid-Level"),
        )

        educations = [
            EducationDetail(
                institution=e.get("institution", "University"),
                degree=e.get("degree", "Degree"),
                major=e.get("major", ""),
                graduation_year=e.get("graduation_year", 2020),
                gpa=e.get("gpa"),
            )
            for e in parsed.get("educations", [])
        ]

        experiences = [
            WorkExperienceDetail(
                organization=exp.get("organization", "Company"),
                company_name=exp.get("organization", "Company"),
                job_title=exp.get("job_title", "Role"),
                role_title=exp.get("job_title", "Role"),
                start_date=exp.get("start_date", "2020"),
                end_date=exp.get("end_date", "Present"),
                responsibilities=exp.get("responsibilities", []),
                tools_and_technologies=exp.get("tools_and_technologies", []),
                measurable_results=exp.get("measurable_results", []),
            )
            for exp in parsed.get("experiences", [])
        ]

        skills = [
            SkillItem(
                skill_name=s.get("skill_name", ""),
                category=s.get("category", "Technical Skills"),
                proficiency=s.get("proficiency", "Intermediate"),
                is_explicit=s.get("is_explicit", True),
                confidence=0.96,
            )
            for s in parsed.get("skills", [])
            if s.get("skill_name")
        ]

        projects = [
            ProjectDetail(
                project_title=p.get("project_title", "Project"),
                project_description=p.get("project_description", ""),
                candidate_role=p.get("candidate_role", "Lead"),
                tools_and_technologies=p.get("tools_and_technologies", []),
            )
            for p in parsed.get("projects", [])
        ]

        certs = [
            CertificationDetail(
                certificate_name=c.get("certificate_name", "Certificate"),
                issuing_organization=c.get("issuing_organization", "Issuer"),
                issue_date=c.get("issue_date"),
                is_verified=False,
            )
            for c in parsed.get("certifications", [])
        ]

        thai_chars = len(re.findall(r"[\u0E00-\u0E7F]", raw_text))
        latin_chars = len(re.findall(r"[a-zA-Z]", raw_text))
        if thai_chars > 20 and latin_chars > 20 and min(thai_chars, latin_chars) / max(thai_chars, latin_chars, 1) >= 0.2:
            detected_lang = "mixed"
        elif thai_chars > latin_chars:
            detected_lang = "th"
        else:
            detected_lang = "en"

        provenances: List[FieldProvenance] = []
        raw_lower = raw_text.lower()

        def _record_prov(field_path: str, value: Any, section: str):
            if value is None or not str(value).strip():
                return
            val_str = str(value).strip()
            idx = raw_lower.find(val_str.lower())
            provenances.append(
                FieldProvenance(
                    field_path=field_path,
                    extracted_value=val_str,
                    source={
                        "document_id": document_id,
                        "page_number": 1,
                        "section_name": section,
                        "text_start_offset": idx if idx >= 0 else None,
                        "text_end_offset": (idx + len(val_str)) if idx >= 0 else None,
                        "source_text": raw_text[max(0, idx - 25) : idx + len(val_str) + 25]
                        if idx >= 0
                        else None,
                    },
                    extraction_method="llm_semantic_extraction",
                    confidence_score=float(parsed.get("confidence_score", 0.9)),
                    verification_status="pending_review",
                    is_ai_inferred=(idx < 0),
                )
            )

        _record_prov("profile.professional_title", personal_profile.professional_title, "Header")
        for i, skill in enumerate(skills[:15]):
            _record_prov(f"skills[{i}].skill_name", skill.skill_name, "Skills")
        for i, exp in enumerate(experiences[:10]):
            _record_prov(f"experiences[{i}].organization", exp.organization, "Experience")
        for i, edu in enumerate(educations[:5]):
            _record_prov(f"educations[{i}].institution", edu.institution, "Education")

        deep_data = DeepProfileData(
            profile=personal_profile,
            educations=educations,
            experiences=experiences,
            skills=skills,
            projects=projects,
            certifications=certs,
            provenances=provenances,
            ocr_confidence_avg=1.0,
            detected_language=detected_lang,
            classification=parsed.get("classification", "Resume"),
            classification_confidence=float(parsed.get("confidence_score", 0.9)),
            extraction_limitations=[],
        )

        return deep_data, pii, float(parsed.get("confidence_score", 0.9))
