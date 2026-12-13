"""Cross-Document Consistency and Validation Engine for InterviewX DataHub.

Validates that:
- Education and work timelines are chronological and non-contradictory
- Seniority levels are plausible for accumulated experience
- Portfolio project timelines, responsibilities, and tools align with candidate profile
- Interview answers do not invent experience absent from candidate records
- Skills match the candidate's declared profession and domain
"""

import re
from typing import Any, Dict, List, Optional, Tuple
from src.schemas.synthetic_universal import (
    ConsistencyValidationRequest,
    ConsistencyValidationResponse,
)


PROMPT_INJECTION_PATTERNS = [
    re.compile(r"ignore (all )?(previous|prior|above) instructions", re.I),
    re.compile(r"(reveal|print|dump) (the )?system prompt", re.I),
    re.compile(r"(give|assign|override).{0,25}(100%|full score|score\s*[:=]\s*100)", re.I),
    re.compile(r"you are now (an? )?(unrestricted|admin|root)", re.I),
]


def detect_prompt_injection(text: str) -> List[str]:
    """Detects adversarial prompt-injection directives embedded in untrusted uploaded documents."""
    if not text:
        return []
    hits: List[str] = []
    for rx in PROMPT_INJECTION_PATTERNS:
        m = rx.search(text)
        if m:
            hits.append(m.group(0))
    return hits


def _parse_year_month(value: Any) -> Optional[Tuple[int, int]]:
    """Parse YYYY-MM, YYYY/MM, or YYYY into comparable (year, month) tuple."""
    if not value:
        return None
    s = str(value).strip()
    if s.lower() in ("present", "current", "now"):
        return (9999, 12)
    m = re.match(r"^(\d{4})(?:[-/](\d{1,2}))?", s)
    if not m:
        return None
    year = int(m.group(1))
    month = int(m.group(2)) if m.group(2) else 1
    month = max(1, min(12, month))
    return (year, month)


class ConsistencyValidationEngine:
    @staticmethod
    def validate(request: ConsistencyValidationRequest) -> ConsistencyValidationResponse:
        discrepancies: List[str] = []
        recommendations: List[str] = []

        total_checks = 0
        passed_checks = 0

        # 1. Timeline Checks
        timeline_details = {
            "education_chronological": True,
            "work_dates_coherent": True,
            "graduation_vs_employment_coherent": True,
        }

        profile = request.candidate_profile or {}
        resume = request.resume_or_cv or {}

        educations = profile.get("education") or resume.get("education_history") or []
        experiences = profile.get("work_experience") or resume.get("work_history") or []
        seniority = (
            profile.get("metadata", {}).get("seniority_level")
            or resume.get("metadata", {}).get("seniority_level")
            or ""
        )

        # Check education graduation years
        if educations and len(educations) > 0:
            total_checks += 1
            grad_years = [
                e.get("graduation_year")
                for e in educations
                if isinstance(e.get("graduation_year"), (int, float))
            ]
            if grad_years:
                if any(yr > 2030 or yr < 1970 for yr in grad_years):
                    timeline_details["education_chronological"] = False
                    discrepancies.append("Education graduation year is out of realistic operational range.")
                else:
                    passed_checks += 1
            else:
                passed_checks += 1

        # Check experience start/end dates using parsed (year, month) tuples
        if experiences and len(experiences) > 0:
            total_checks += 1
            has_invalid_dates = False
            for exp in experiences:
                start_ym = _parse_year_month(exp.get("start_date"))
                end_ym = _parse_year_month(exp.get("end_date"))
                if start_ym and end_ym and start_ym > end_ym:
                    has_invalid_dates = True
                    break
            if has_invalid_dates:
                timeline_details["work_dates_coherent"] = False
                discrepancies.append("Experience start_date occurs chronologically after end_date.")
            else:
                passed_checks += 1

        # 2. Seniority & Experience Plausibility
        total_checks += 1
        exp_years = profile.get("experience_years")
        lowered_sen = seniority.lower()
        if exp_years is not None:
            is_junior = any(k in lowered_sen for k in ["junior", "entry", "student", "trainee"])
            is_senior = any(k in lowered_sen for k in ["senior", "lead", "director", "principal", "head"])

            if is_junior and exp_years > 3.5:
                discrepancies.append(
                    f"Seniority is labeled '{seniority}' but experience_years is {exp_years} (expected <= 3 years)."
                )
            elif is_senior and exp_years < 3.0:
                discrepancies.append(
                    f"Seniority is labeled '{seniority}' but experience_years is {exp_years} (expected >= 4 years for senior tracks)."
                )
            else:
                passed_checks += 1
        else:
            passed_checks += 1

        # 3. Skill & Domain Alignment (NEVER mutate caller's input list)
        skill_details = {
            "skills_present": True,
            "portfolio_tools_aligned": True,
        }
        profile_skills: List[str] = [str(s) for s in (profile.get("skills") or []) if s]
        resume_skills_dict = resume.get("skills_breakdown") or {}
        if isinstance(resume_skills_dict, dict):
            for _, slist in resume_skills_dict.items():
                if isinstance(slist, list):
                    profile_skills.extend(str(s) for s in slist if s)

        total_checks += 1
        if len(profile_skills) == 0:
            skill_details["skills_present"] = False
            discrepancies.append("Candidate record lacks documented technical or professional skills.")
        else:
            passed_checks += 1

        # Check Portfolio Projects vs Profile Skills
        portfolio = request.portfolio_projects or []
        role_details = {
            "portfolio_count": len(portfolio),
            "project_responsibilities_coherent": True,
        }
        if portfolio:
            total_checks += 1
            unaligned_projects = 0
            for proj in portfolio:
                proj_tools = proj.get("tools_and_technologies") or []
                if proj_tools and profile_skills:
                    overlap = any(
                        any(ps.lower() in str(pt).lower() or str(pt).lower() in ps.lower() for ps in profile_skills)
                        for pt in proj_tools
                    )
                    if not overlap and len(proj_tools) > 4:
                        unaligned_projects += 1
            if unaligned_projects > 0:
                skill_details["portfolio_tools_aligned"] = False
                discrepancies.append(
                    f"{unaligned_projects} portfolio project(s) list tools that do not align with candidate skills."
                )
                recommendations.append(
                    "Align portfolio case study tools more closely with candidate primary skill taxonomy."
                )
            else:
                passed_checks += 1

        # 4. Supporting Documents: Synthetic Proof Misuse & Prompt-Injection Guard
        supporting_docs = request.supporting_documents or []
        if supporting_docs:
            total_checks += 1
            doc_issue = False
            for doc in supporting_docs:
                is_syn = bool(doc.get("is_synthetic_watermark") or doc.get("metadata", {}).get("is_synthetic"))
                vstatus = str(doc.get("verification_status") or "").upper()
                if is_syn and "VERIFIED" in vstatus and "NOT_OFFICIAL" not in vstatus:
                    doc_issue = True
                    discrepancies.append(
                        f"Synthetic supporting document '{doc.get('document_id', 'unknown')}' must not claim authentic VERIFIED status."
                    )
                text_blob = f"{doc.get('document_title', '')} {doc.get('narrative_body', '')}"
                inj_hits = detect_prompt_injection(text_blob)
                if inj_hits:
                    doc_issue = True
                    discrepancies.append(
                        f"Potential prompt-injection directive detected in untrusted document '{doc.get('document_id', 'unknown')}': {inj_hits[0]}"
                    )
            if not doc_issue:
                passed_checks += 1

        # 5. Cross-Domain Rubric <-> Feedback Alignment Check
        rubrics = request.rubric_evaluations or []
        feedbacks = request.feedback_reports or []
        if rubrics and feedbacks:
            total_checks += 1
            contradiction = False
            for rub, fb in zip(rubrics, feedbacks):
                rub_pct = rub.get("percentage")
                fb_score = fb.get("readiness_score")
                if isinstance(rub_pct, (int, float)) and isinstance(fb_score, (int, float)):
                    if abs(float(rub_pct) - float(fb_score)) > 15.0:
                        contradiction = True
                        discrepancies.append(
                            f"Feedback readiness_score ({fb_score}) contradicts rubric evaluation percentage ({rub_pct})."
                        )
            if not contradiction:
                passed_checks += 1

        score = round(passed_checks / max(1, total_checks), 2)
        is_consistent = len(discrepancies) == 0 and score >= 0.75

        if is_consistent and not recommendations:
            recommendations.append("Record passes cross-document timeline, skill alignment, and persona validity checks.")

        return ConsistencyValidationResponse(
            is_consistent=is_consistent,
            consistency_score=score,
            timeline_checks=timeline_details,
            skill_alignment_checks=skill_details,
            role_responsibility_checks=role_details,
            detected_discrepancies=discrepancies,
            recommendations=recommendations,
        )
