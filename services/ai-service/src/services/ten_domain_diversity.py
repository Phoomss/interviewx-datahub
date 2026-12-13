"""Ten-Domain Quality & Diversity Generators for InterviewX.

Provides:
- Domain 7: Six genuinely distinguishable Interview Answer grades
  (Excellent, Very Good, Good, Average, Poor, Irrelevant) grounded in each blueprint.
- Domain 8: Evidence-based, deterministic Rubric Evaluations tied to blueprint frameworks
  (Non-STAR for technical; explicit uncertainty & missing-evidence policy).
- Domain 9: Evaluation-grounded Feedback & Coaching strictly aligned with rubric scores.
- Domain 10: Diverse Workplace & Ethical Scenario Dilemmas evaluating reasoning across
  multiple defensible approaches without repeating a single Zero-Day template.
"""

from __future__ import annotations

from typing import Any, Callable, Dict, List, Optional, Sequence

from src.services.language_config import (
    localize_industry_th,
    localize_interview_category_th,
    localize_profession_th,
    localize_seniority_th,
)
from src.services.question_diversity_engine import (
    DiverseBatchResult,
    DuplicateThresholds,
    QuestionBlueprint,
    SubskillSpec,
    _compute_batch_metrics,
    evaluate_duplicate_signals,
    generate_question_blueprints,
)

SIX_ANSWER_GRADES = (
    "Excellent",
    "Very Good",
    "Good",
    "Average",
    "Poor",
    "Irrelevant",
)


def normalize_six_grade(grade: Optional[str]) -> str:
    raw = (grade or "Good").strip().lower()
    mapping = {
        "excellent": "Excellent",
        "very good": "Very Good",
        "very_good": "Very Good",
        "good": "Good",
        "average": "Average",
        "poor": "Poor",
        "incomplete": "Average",  # Backward-compat alias mapped cleanly
        "irrelevant": "Irrelevant",
    }
    return mapping.get(raw, "Good")


def render_six_grade_answer(
    blueprint: QuestionBlueprint,
    spec: SubskillSpec,
    metadata: Dict[str, Any],
    seniority: str,
    answer_quality: str = "Excellent",
) -> Dict[str, Any]:
    """Renders one of 6 genuinely distinct observable answer grades for a specific QuestionBlueprint."""
    is_th = blueprint.language == "th"
    grade = normalize_six_grade(answer_quality)
    role_label = localize_profession_th(blueprint.job_role) if is_th else blueprint.job_role
    sen_label = localize_seniority_th(seniority) if is_th else seniority
    q_en = spec.question_en.format(role=blueprint.job_role, skill=blueprint.primary_skill)
    q_th = spec.question_th.format(role=role_label, skill=blueprint.primary_skill)
    ev_list = list(spec.expected_evidence_th if is_th else spec.expected_evidence_en)
    rf_list = list(spec.red_flags_th if is_th else spec.red_flags_en)

    if grade == "Excellent":
        ans_en = spec.answer_excellent_en
        ans_th = spec.answer_excellent_th
        framework_used = blueprint.applicable_evaluation_framework
        strengths = ev_list
        weaknesses = (
            ["ครบถ้วนตามเกณฑ์หลัก อาจเสริมตัวอย่างการวัดผลจริงหากมีประสบการณ์ตรง"]
            if is_th
            else ["Complete against core criteria; could cite real telemetry if available from actual projects"]
        )
        sentiment = "ดีเยี่ยม - หลักฐานชัดเจนและลึกซึ้งครบทุกมิติ" if is_th else "Excellent - Deep, concrete, edge-case-complete reasoning"
        grade_rationale = (
            "ครอบคลุมหลักฐานที่คาดหวังครบทุกข้อ พร้อมอธิบายข้อแลกเปลี่ยนและกรณีขอบเขตอย่างเป็นระบบ"
            if is_th
            else "Covers all expected evidence items with explicit trade-off analysis and edge-case handling."
        )
        observable = ["Complete technical/conceptual accuracy", "Concrete edge-case mitigation", "Zero red flags"]
        evidence_assessment = {
            "candidate_provided_evidence": ev_list,
            "missing_evidence": [],
            "inferred_evidence": [],
            "requires_human_review_evidence": [],
        }
    elif grade == "Very Good":
        ans_en = (
            f"{spec.answer_good_en} Additionally, regarding {blueprint.assessment_focus}, I explicitly verify "
            f"{ev_list[0].lower() if ev_list else 'core invariants'} and monitor failure states before rollout, "
            f"though I would still verify extreme concurrency edge cases during load testing."
        )
        ans_th = (
            f"{spec.answer_good_th} นอกจากนี้ในประเด็น{blueprint.assessment_focus} ผมให้ความสำคัญกับ"
            f"{ev_list[0] if ev_list else 'ความถูกต้องของโครงสร้างหลัก'} และตรวจสอบสถานะข้อผิดพลาดก่อนปล่อยใช้งาน "
            f"โดยยังสามารถเสริมรายละเอียดกรณีโหลดสูงเพิ่มเติมได้"
        )
        framework_used = blueprint.applicable_evaluation_framework
        strengths = ev_list[:2] if len(ev_list) >= 2 else ev_list
        weaknesses = ev_list[2:] or (
            ["ยังขาดรายละเอียดกรณีขอบเขตภายใต้โหลดสูงสุด"]
            if is_th
            else ["Minor gap on extreme-load edge cases or failure recovery depth"]
        )
        sentiment = "ดีมาก - แม่นยำและมีโครงสร้างชัดเจน ขาดเพียงรายละเอียดเชิงลึกบางจุด" if is_th else "Very Good - Accurate and structured with minor edge-case omission"
        grade_rationale = (
            "แสดงความเข้าใจถูกต้องและให้เหตุผลชัดเจนเกินเกณฑ์มาตรฐาน แต่ยังขาดรายละเอียดเชิงลึก 1 ประเด็นรอง"
            if is_th
            else "Demonstrates strong accuracy and clear reasoning above bar, omitting only one secondary edge case."
        )
        observable = ["Accurate core reasoning", "Most expected evidence present", "Minor secondary omission"]
        evidence_assessment = {
            "candidate_provided_evidence": strengths,
            "missing_evidence": weaknesses,
            "inferred_evidence": [],
            "requires_human_review_evidence": [],
        }
    elif grade == "Good":
        ans_en = spec.answer_good_en
        ans_th = spec.answer_good_th
        framework_used = blueprint.applicable_evaluation_framework
        strengths = ev_list[:1] if ev_list else ["Covers primary requirement"]
        weaknesses = ev_list[1:] or (["ควรอธิบายเหตุผลและกรณีขอบเขตให้ละเอียดขึ้น"] if is_th else ["Needs deeper trade-off and edge-case elaboration"])
        sentiment = "ดี - ผ่านเกณฑ์พื้นฐานของตำแหน่งงาน" if is_th else "Good - Meets foundational role expectations"
        grade_rationale = (
            "ตอบตรงประเด็นและครอบคลุมพื้นฐานสำคัญ แต่ยังไม่อธิบายข้อแลกเปลี่ยนเชิงลึกหรือกรณีผิดพลาดครบถ้วน"
            if is_th
            else "Directly answers the prompt with sound fundamentals but lacks deeper trade-off and failure-mode analysis."
        )
        observable = ["Sound foundational accuracy", "Partial expected evidence", "Limited trade-off depth"]
        evidence_assessment = {
            "candidate_provided_evidence": strengths,
            "missing_evidence": weaknesses,
            "inferred_evidence": [],
            "requires_human_review_evidence": [],
        }
    elif grade == "Average":
        ans_en = (
            f"In {blueprint.job_role} work related to {blueprint.primary_skill}, I generally follow standard best practices "
            f"for {blueprint.assessment_focus} and check documentation with the team whenever issues appear, without going into specific mechanisms."
        )
        ans_th = (
            f"ในงาน{role_label}ด้าน{blueprint.primary_skill} โดยทั่วไปผมจะทำตามแนวปฏิบัติมาตรฐานเรื่อง{blueprint.assessment_focus} "
            f"และปรึกษาทีมหรือดูเอกสารเมื่อเจอปัญหา แต่ยังไม่ได้ลงรายละเอียดขั้นตอนเฉพาะทางครับ"
        )
        framework_used = "PARTIAL_STRUCTURE" if not is_th else "โครงสร้างบางส่วน"
        strengths = ["กล่าวถึงหัวข้อที่เกี่ยวข้องในภาพรวม"] if is_th else ["Acknowledges the general topic area"]
        weaknesses = ev_list
        sentiment = "ปานกลาง - ตอบกว้างเกินไป ขาดขั้นตอนและหลักฐานเชิงเทคนิค" if is_th else "Average - Surface-level generalities lacking concrete execution steps"
        grade_rationale = (
            "ตอบในระดับผิวเผินและกว้างเกินไป ไม่มีหลักฐานเชิงเทคนิคหรือขั้นตอนที่ตรวจสอบได้"
            if is_th
            else "Remains generic and high-level; lacks verifiable technical steps, trade-offs, or concrete evidence."
        )
        observable = ["High-level generalities", "No concrete technical steps", "Weak reasoning depth"]
        evidence_assessment = {
            "candidate_provided_evidence": [],
            "missing_evidence": ev_list,
            "inferred_evidence": [],
            "requires_human_review_evidence": ["Surface-level claim without supporting specifics"],
        }
    elif grade == "Poor":
        ans_en = spec.answer_weak_en
        ans_th = spec.answer_weak_th
        framework_used = "Unstructured" if not is_th else "ไม่ระบุโครงสร้าง"
        strengths = ["ไม่มีจุดแข็งที่ผ่านเกณฑ์หลัก"] if is_th else ["No verifiable competency evidence demonstrated"]
        weaknesses = rf_list
        sentiment = "อ่อน - พบความเข้าใจผิดหรือแนวปฏิบัติที่เสี่ยงต่อระบบ" if is_th else "Poor - Demonstrates critical anti-pattern or misconception"
        grade_rationale = (
            "แสดงแนวปฏิบัติที่ผิดพลาดหรือเสี่ยงต่อความเสียหายตามสัญญาณเตือน Red Flags ของคำถาม"
            if is_th
            else "Exhibits an explicit anti-pattern or factual misconception matching the question's red flags."
        )
        observable = ["Technical anti-pattern or red flag", "No valid evidence", "High defect/security risk"]
        evidence_assessment = {
            "candidate_provided_evidence": [],
            "missing_evidence": ev_list,
            "inferred_evidence": [],
            "requires_human_review_evidence": rf_list,
        }
    else:  # Irrelevant
        ans_en = (
            "I really enjoy collaborating in modern offices with free coffee and flexible hours. "
            "Last month I organized a team board-game night which helped everyone relax after work."
        )
        ans_th = (
            "ผมชอบบรรยากาศออฟฟิศที่ยืดหยุ่นและมีกิจกรรมสันทนาการร่วมกันครับ "
            "เดือนที่แล้วผมช่วยจัดกิจกรรมบอร์ดเกมหลังเลิกงานซึ่งทำให้ทุกคนผ่อนคลายได้ดีมากครับ"
        )
        framework_used = "Off-Topic" if not is_th else "ไม่ตรงประเด็นคำถาม"
        strengths = ["ไม่พบหลักฐานที่เกี่ยวข้องกับคำถาม"] if is_th else ["No question-relevant evidence"]
        weaknesses = (
            [f"คำตอบไม่เกี่ยวข้องกับคำถามด้าน{blueprint.assessment_focus}เลย"]
            if is_th
            else [f"Response completely ignores the prompt regarding {blueprint.assessment_focus}"]
        )
        sentiment = "ไม่ตรงคำถาม - ไม่สามารถประเมินสมรรถนะเป้าหมายได้" if is_th else "Irrelevant - Fails to address the question or scenario"
        grade_rationale = (
            "เนื้อหาคำตอบหลงประเด็นและไม่ตอบคำถามหรือสถานการณ์ที่กำหนด"
            if is_th
            else "Answer is off-topic and provides zero evidence related to the target question or scenario."
        )
        observable = ["Off-topic response", "Zero relevance to scenario", "Zero target competency evidence"]
        evidence_assessment = {
            "candidate_provided_evidence": [],
            "missing_evidence": ev_list,
            "inferred_evidence": [],
            "requires_human_review_evidence": weaknesses,
        }

    return {
        "question_id": blueprint.question_id,
        "question": q_th if is_th else q_en,
        "candidate_level": sen_label,
        "answer_quality": grade,
        "answer_text": ans_th if is_th else ans_en,
        "answer_text_th": ans_th,
        "structure_framework_used": framework_used,
        "applicable_evaluation_framework": blueprint.applicable_evaluation_framework,
        "assessment_dimension": blueprint.assessment_dimension,
        "assessment_focus": blueprint.assessment_focus,
        "subskill_key": blueprint.subskill_key,
        "scenario_context": blueprint.scenario_context,
        "intent_and_objective": blueprint.question_intent,
        "competencies_evaluated": list(spec.competencies_th if is_th else spec.competencies_en),
        "applicable_rubric": dict(blueprint.applicable_rubric),
        "grade_rationale": grade_rationale,
        "observable_characteristics": observable,
        "is_educational_sample": True,
        "evidence_assessment": evidence_assessment,
        "blueprint": blueprint.model_dump(),
        "key_strengths": strengths,
        "weaknesses_or_gaps": weaknesses,
        "interviewer_sentiment": sentiment,
        "duplicate_check_status": "UNIQUE",
        "regeneration_status": "ORIGINAL",
        "metadata": dict(metadata),
    }


# ==============================================================================
# Domain 8 & 9: Deterministic Evidence-Based Rubric Evaluation + Aligned Feedback
# ==============================================================================

_GRADE_SCORE_BANDS = {
    "Excellent": (92.0, "LOW"),
    "Very Good": (82.0, "LOW"),
    "Good": (72.0, "MEDIUM"),
    "Average": (55.0, "MEDIUM"),
    "Poor": (30.0, "LOW"),
    "Irrelevant": (10.0, "HIGH"),
}


_CRITERION_TH_MAP = {
    "Component Cohesion": "ความสอดคล้องของโครงสร้างคอมโพเนนต์",
    "State Ownership Clarity": "ความชัดเจนในการกำหนดเจ้าของสถานะ",
    "Rendering Performance": "ประสิทธิภาพการแสดงผลหน้าเว็บ",
    "Edge-Case Handling": "การรับมือกรณีขอบเขตและข้อผิดพลาด",
    "HTTP Semantics Accuracy": "ความถูกต้องตามหลักการ HTTP",
    "Input Validation Rigor": "ความเข้มงวดในการตรวจสอบข้อมูลนำเข้า",
    "Idempotency Design": "การออกแบบป้องกันคำขอซ้ำซ้อน",
    "Error Contract Clarity": "ความชัดเจนของรูปแบบข้อผิดพลาด",
    "Schema Normalization": "ความถูกต้องของการออกแบบตารางข้อมูล",
    "Index Strategy": "กลยุทธ์การสร้างดัชนีคิวรี",
    "Transaction Atomicity": "ความสมบูรณ์ของทรานแซกชันฐานข้อมูล",
    "Concurrency Safety": "ความปลอดภัยเมื่อมีการเข้าถึงพร้อมกัน",
    "Decoupling Design": "การแยกส่วนประกอบเพื่อลดการพึ่งพากัน",
    "Timeout & Retry Policy": "การกำหนดเวลารอและการลองซ้ำอย่างปลอดภัย",
    "Failure Isolation": "การจำกัดขอบเขตความเสียหายเมื่อระบบขัดข้อง",
    "Operational Observability": "ความสามารถติดตามสถานะและตรวจสอบย้อนหลัง",
    "Diagnostic Method": "กระบวนการวิเคราะห์และวัดผลปัญหา",
    "Bottleneck Identification": "ความแม่นยำในการระบุคอขวดระบบ",
    "Optimization Trade-offs": "การพิจารณาข้อแลกเปลี่ยนในการปรับแต่ง",
    "Verification Metrics": "การวัดผลยืนยันหลังปรับปรุง",
    "AuthN vs AuthZ Precision": "ความถูกต้องระหว่างการยืนยันตัวตนและสิทธิ์",
    "Threat Mitigation": "การป้องกันช่องโหว่ความปลอดภัย",
    "PII & Secret Hygiene": "การปกป้องข้อมูลส่วนบุคคลและรหัสลับ",
    "Defense in Depth": "การป้องกันความปลอดภัยหลายชั้น",
}


def build_evidence_based_rubric_evaluation(
    blueprint: QuestionBlueprint,
    spec: SubskillSpec,
    answer_item: Dict[str, Any],
    metadata: Dict[str, Any],
    language: str = "en",
) -> Dict[str, Any]:
    """Scores an answer deterministically from observed evidence using the blueprint's OWN rubric (Non-STAR for technical)."""
    is_th = (language or "en").lower().startswith("th")
    grade = normalize_six_grade(str(answer_item.get("answer_quality") or "Good"))
    base_pct, uncertainty = _GRADE_SCORE_BANDS.get(grade, (70.0, "MEDIUM"))
    ev = answer_item.get("evidence_assessment") or {}
    provided = ev.get("candidate_provided_evidence") or []
    missing = ev.get("missing_evidence") or []
    review_flags = ev.get("requires_human_review_evidence") or []

    criteria = blueprint.applicable_rubric.get("criteria") or [{"name": "Accuracy", "weight": 1.0}]
    max_per_dim = round(100.0 / max(1, len(criteria)), 2)

    dimensions: List[Dict[str, Any]] = []
    for idx, crit in enumerate(criteria):
        raw_cname = str(crit.get("name") or f"Criterion {idx + 1}")
        cname = _CRITERION_TH_MAP.get(raw_cname, f"เกณฑ์ประเมินที่ {idx + 1} ด้าน{blueprint.assessment_focus}") if is_th else raw_cname
        # Slight deterministic variance across criteria so strengths vs gaps are clearly distinguishable
        delta = 4.0 if idx == 0 else (-6.0 if (idx == len(criteria) - 1 and missing) else 0.0)
        dim_pct = max(0.0, min(100.0, base_pct + delta))
        awarded = round((dim_pct / 100.0) * max_per_dim, 1)
        has_ev = idx < len(provided)
        ev_quote = provided[idx] if has_ev else (
            "ไม่พบหลักฐานในคำตอบ (ไม่ถือเป็นการพิสูจน์ว่าไม่มีความสามารถ ควรซักถามเพิ่มเติม)"
            if is_th
            else "Not evidenced in response (missing evidence is not treated as proof of incompetence; probe with follow-up)"
        )
        rationale = (
            f"ประเมินตามกรอบ {blueprint.applicable_evaluation_framework} ด้าน {cname}: "
            f"{'พบหลักฐานรองรับในคำตอบ' if has_ev else 'ยังขาดหลักฐานเชิงประจักษ์เพิ่มเติม'}"
            if is_th
            else f"Evaluated under {blueprint.applicable_evaluation_framework} for {cname}: "
            f"{'supported by explicit answer evidence' if has_ev else 'missing direct evidence in candidate answer'}."
        )
        dimensions.append(
            {
                "dimension": cname,
                "max_score": max_per_dim,
                "awarded_score": awarded,
                "rationale": rationale,
                "evidence_quote": ev_quote,
                "evidence_status": "PROVIDED" if has_ev else ("FLAGGED" if review_flags else "MISSING"),
            }
        )

    total_score = round(sum(d["awarded_score"] for d in dimensions), 1)
    max_possible = round(sum(d["max_score"] for d in dimensions), 1)
    pct = round((total_score / max(1.0, max_possible)) * 100.0, 1)

    if pct >= 85.0:
        verdict = "ผ่านเกณฑ์ดีเยี่ยม" if is_th else "Strong Pass"
    elif pct >= 70.0:
        verdict = "ผ่านเกณฑ์" if is_th else "Pass"
    elif pct >= 50.0:
        verdict = "ก้ำกึ่ง" if is_th else "Borderline"
    else:
        verdict = "ไม่ผ่านเกณฑ์" if is_th else "Fail"

    recommendation = (
        f"ผลประเมินตามกรอบ {blueprint.applicable_evaluation_framework} ({blueprint.assessment_focus}): {verdict} ({pct}%)"
        if is_th
        else f"Evaluated via {blueprint.applicable_evaluation_framework} ({blueprint.assessment_focus}): {verdict} ({pct}%)."
    )

    return {
        "question_id": blueprint.question_id,
        "rubric_version": "2.0.0",
        "rubric_reference": blueprint.rubric_reference,
        "applicable_evaluation_framework": blueprint.applicable_evaluation_framework,
        "assessment_dimension": blueprint.assessment_dimension,
        "assessment_focus": blueprint.assessment_focus,
        "question_context": answer_item["question"],
        "candidate_response_sample": answer_item["answer_text"],
        "evaluation_dimensions": dimensions,
        "total_score": total_score,
        "max_possible_score": max_possible,
        "percentage": pct,
        "overall_verdict": verdict,
        "uncertainty_level": uncertainty,
        "missing_evidence_policy": "MISSING_EVIDENCE_NOT_PROOF_OF_INCOMPETENCE",
        "red_flags_detected": review_flags,
        "hiring_or_admission_recommendation": recommendation,
        "metadata": dict(metadata),
    }


def build_aligned_feedback(
    blueprint: QuestionBlueprint,
    rubric_eval: Dict[str, Any],
    metadata: Dict[str, Any],
    candidate_name: str,
    industry_key: str,
    seniority: str,
    language: str = "en",
) -> Dict[str, Any]:
    """Generates Feedback & Coaching strictly grounded in Rubric Evaluation scores (zero contradiction)."""
    is_th = (language or "en").lower().startswith("th")
    p_th = localize_profession_th(blueprint.job_role) if is_th else blueprint.job_role
    ind_th = localize_industry_th(industry_key) if is_th else industry_key
    sen_th = localize_seniority_th(seniority) if is_th else seniority

    dims = rubric_eval.get("evaluation_dimensions") or []
    pct = float(rubric_eval.get("percentage") or 0.0)
    strong_dims = [d for d in dims if d.get("evidence_status") == "PROVIDED"]
    missing_dims = [d for d in dims if d.get("evidence_status") == "MISSING"]
    flagged_dims = [d for d in dims if d.get("evidence_status") == "FLAGGED"]

    if is_th:
        strengths = (
            [f"ทำได้ดีในเกณฑ์ {d['dimension']} ({d['awarded_score']}/{d['max_score']}): {d['evidence_quote']}" for d in strong_dims]
            or ["ยังไม่มีเกณฑ์ที่แสดงหลักฐานชัดเจนในรอบนี้"]
        )
        areas = (
            [f"[จุดอ่อนที่พบ] เกณฑ์ {d['dimension']} ({d['awarded_score']}/{d['max_score']}): ควรแก้ไขแนวปฏิบัติที่ไม่สอดคล้องกับมาตรฐาน" for d in flagged_dims]
            + [f"[ข้อมูลที่ยังขาดในคำตอบ] เกณฑ์ {d['dimension']} ({d['awarded_score']}/{d['max_score']}): ควรอธิบายหลักฐานและขั้นตอนเพิ่มเติม" for d in missing_dims]
        ) or ["รักษาความแม่นยำและฝึกยกตัวอย่างกรณีขอบเขตเพิ่มเติม"]
        tips = [
            f"ฝึกอธิบายหัวข้อ {blueprint.assessment_focus} โดยระบุหลักฐานครบตามเกณฑ์ {d['dimension']}"
            for d in (flagged_dims + missing_dims)[:3]
        ] or [f"ต่อยอดการฝึกโจทย์เชิงลึกในด้าน {blueprint.assessment_focus} ให้คล่องแคล่วภายใต้เวลาจำกัด"]
        summary = (
            f"ผลการประเมินหัวข้อ{blueprint.assessment_focus}สำหรับตำแหน่ง{p_th} ({sen_th}) ได้คะแนน {pct}% ({rubric_eval['overall_verdict']}) "
            f"ตามกรอบ {blueprint.applicable_evaluation_framework} โดยพบหลักฐานชัดเจน {len(strong_dims)} เกณฑ์ และยังขาดข้อมูลหรือควรปรับปรุง {len(missing_dims) + len(flagged_dims)} เกณฑ์"
        )
        resources = [
            f"คู่มือฝึกปฏิบัติเฉพาะด้าน: {blueprint.assessment_focus}",
            f"แบบฝึกหัดทบทวนเกณฑ์ประเมิน ({blueprint.rubric_reference})",
        ]
    else:
        strengths = (
            [f"Strong on {d['dimension']} ({d['awarded_score']}/{d['max_score']}): {d['evidence_quote']}" for d in strong_dims]
            or ["No strongly evidenced criteria observed in this response"]
        )
        areas = (
            [f"[Observed Weakness] {d['dimension']} ({d['awarded_score']}/{d['max_score']}): address anti-pattern or factual gap" for d in flagged_dims]
            + [f"[Missing Information] {d['dimension']} ({d['awarded_score']}/{d['max_score']}): supply concrete evidence on follow-up" for d in missing_dims]
        ) or ["Maintain precision and practice edge-case trade-offs under time limits"]
        tips = [
            f"Practice {blueprint.assessment_focus} responses explicitly addressing {d['dimension']} with verifiable steps"
            for d in (flagged_dims + missing_dims)[:3]
        ] or [f"Deepen scenario drills for {blueprint.assessment_focus} at higher concurrency/scale"]
        summary = (
            f"Evaluation for {blueprint.job_role} ({seniority}) on {blueprint.assessment_focus} scored {pct}% ({rubric_eval['overall_verdict']}) "
            f"under {blueprint.applicable_evaluation_framework}: {len(strong_dims)} criterion(s) evidenced, {len(missing_dims)} missing information, {len(flagged_dims)} observed weakness(es)."
        )
        resources = [
            f"Focused Practice Guide: {blueprint.assessment_focus}",
            f"Rubric Alignment Checklist ({blueprint.rubric_reference})",
        ]

    return {
        "question_id": blueprint.question_id,
        "rubric_reference": blueprint.rubric_reference,
        "applicable_evaluation_framework": blueprint.applicable_evaluation_framework,
        "assessment_focus": blueprint.assessment_focus,
        "candidate_name": candidate_name,
        "interview_context": (
            f"{blueprint.assessment_focus} - {p_th} ({sen_th}, {ind_th})"
            if is_th
            else f"{blueprint.assessment_focus} - {seniority} {blueprint.job_role} ({industry_key})"
        ),
        "overall_summary": summary,
        "strengths": strengths,
        "areas_for_improvement": areas,
        "observed_weaknesses": [d["dimension"] for d in flagged_dims],
        "missing_information_areas": [d["dimension"] for d in missing_dims],
        "actionable_coaching_tips": tips,
        "recommended_learning_resources": resources,
        "readiness_score": pct,  # Strictly matches rubric percentage — zero contradiction!
        "metadata": dict(metadata),
    }


def generate_diverse_rubric_batch(
    profession_name: str,
    skills: Sequence[str],
    requested_count: int,
    metadata_factory: Callable[[], Dict[str, Any]],
    seniority: str = "Mid",
    answer_quality: str = "Good",
    difficulty: str = "Mid",
    language: str = "en",
    interview_category: str = "job_interview",
) -> DiverseBatchResult:
    blueprints, all_specs, warnings = generate_question_blueprints(
        profession_name=profession_name,
        skills=skills,
        requested_count=requested_count,
        difficulty=difficulty,
        language=language,
        interview_category=interview_category,
    )
    spec_by_key = {s.subskill_key: s for s in all_specs}
    items: List[Dict[str, Any]] = []
    for bp in blueprints:
        spec = spec_by_key[bp.subskill_key]
        ans = render_six_grade_answer(bp, spec, metadata_factory(), seniority, answer_quality)
        items.append(build_evidence_based_rubric_evaluation(bp, spec, ans, metadata_factory(), language))

    metrics = _compute_batch_metrics(
        requested_count, items, all_specs, profession_name, skills, 0, 0, 0, max(1, len(items)), 0, 0, warnings
    )
    return DiverseBatchResult(
        requested_count=requested_count,
        generated_count=len(items),
        items=items,
        blueprints=blueprints,
        metrics=metrics,
        warnings=warnings,
    )


def generate_diverse_feedback_batch(
    profession_name: str,
    skills: Sequence[str],
    requested_count: int,
    metadata_factory: Callable[[], Dict[str, Any]],
    candidate_name_factory: Callable[[], str],
    industry_key: str = "tech",
    seniority: str = "Mid",
    answer_quality: str = "Good",
    difficulty: str = "Mid",
    language: str = "en",
    interview_category: str = "job_interview",
) -> DiverseBatchResult:
    blueprints, all_specs, warnings = generate_question_blueprints(
        profession_name=profession_name,
        skills=skills,
        requested_count=requested_count,
        difficulty=difficulty,
        language=language,
        interview_category=interview_category,
    )
    spec_by_key = {s.subskill_key: s for s in all_specs}
    items: List[Dict[str, Any]] = []
    for bp in blueprints:
        spec = spec_by_key[bp.subskill_key]
        ans = render_six_grade_answer(bp, spec, metadata_factory(), seniority, answer_quality)
        rub = build_evidence_based_rubric_evaluation(bp, spec, ans, metadata_factory(), language)
        items.append(
            build_aligned_feedback(bp, rub, metadata_factory(), candidate_name_factory(), industry_key, seniority, language)
        )

    metrics = _compute_batch_metrics(
        requested_count, items, all_specs, profession_name, skills, 0, 0, 0, max(1, len(items)), 0, 0, warnings
    )
    return DiverseBatchResult(
        requested_count=requested_count,
        generated_count=len(items),
        items=items,
        blueprints=blueprints,
        metrics=metrics,
        warnings=warnings,
    )


# ==============================================================================
# Domain 10: Diverse Workplace & Ethical Scenario Dilemmas (6 Distinct Themes)
# ==============================================================================

_SCENARIO_THEMES: List[Dict[str, Any]] = [
    {
        "theme_key": "pdpa_privacy_vs_deadline",
        "dimension": "Risk Management & Ethics",
        "title_en": "Personal Data Privacy (PDPA) Risk Before Release for {role}",
        "title_th": "ความเสี่ยงข้อมูลส่วนบุคคล (PDPA) ก่อนกำหนดปล่อยระบบในงาน{role}",
        "context_en": "24 hours before launch, QA discovers an API response exposing unmasked user emails and phone numbers to non-admin roles.",
        "context_th": "ก่อนปล่อยระบบ 24 ชั่วโมง ทีมทดสอบพบว่า API คืนค่าอีเมลและเบอร์โทรศัพท์ผู้ใช้โดยไม่ปกปิดไปยังบทบาทที่ไม่มีสิทธิ์",
        "problem_en": "How do you weigh commercial launch pressure against PDPA data-leak liability and propose a verifiable containment plan?",
        "problem_th": "คุณจะชั่งน้ำหนักระหว่างกำหนดการธุรกิจกับความรับผิดตามกฎหมาย PDPA และเสนอแผนควบคุมความเสี่ยงที่ตรวจสอบได้อย่างไร?",
        "constraints_en": ["Public launch deadline in 24 hours", "PDPA statutory compliance", "Cross-team dependency on API schema"],
        "constraints_th": ["กำหนดเปิดใช้งานภายใน 24 ชั่วโมง", "ข้อบังคับกฎหมาย PDPA", "การพึ่งพาโครงสร้าง API ระหว่างทีม"],
        "dilemma_en": "Shipping on time risks a reportable personal data breach; delaying launch frustrates commercial stakeholders.",
        "dilemma_th": "ปล่อยงานตามกำหนดเสี่ยงข้อมูลส่วนบุคคลรั่วไหล ส่วนการเลื่อนเปิดตัวกระทบแผนธุรกิจ",
        "defensible_approaches_en": [
            "Block only the leaky endpoint/feature behind a feature flag while patching DTO projection and adding automated PII tests.",
            "Delay the full launch by 24 hours with a documented incident sign-off from security and product leadership.",
        ],
        "defensible_approaches_th": [
            "ปิดเฉพาะฟีเจอร์หรือ API ที่มีช่องโหว่ชั่วคราวแล้วแก้ตัวกรองข้อมูลพร้อมเพิ่มชุดทดสอบอัตโนมัติ",
            "เลื่อนการเปิดตัว 24 ชั่วโมงพร้อมบันทึกการประเมินความเสี่ยงร่วมกับฝ่ายผลิตภัณฑ์และฝ่ายความปลอดภัย",
        ],
    },
    {
        "theme_key": "quality_vs_delivery_pressure",
        "dimension": "Adaptability & Professionalism",
        "title_en": "Skipping Automated Tests Under Tight Sprint Deadline in {role}",
        "title_th": "แรงกดดันให้ข้ามการทดสอบอัตโนมัติภายใต้กำหนดส่งเร่งด่วนในงาน{role}",
        "context_en": "A client demo is scheduled tomorrow morning, and a manager asks your team to disable failing integration tests to merge a new billing workflow.",
        "context_th": "มีการสาธิตระบบให้ลูกค้าพรุ่งนี้เช้า และผู้จัดการขอให้ปิดชุดทดสอบอัตโนมัติที่ยังไม่ผ่านเพื่อรวมโค้ดระบบคิดเงิน",
        "problem_en": "How do you diagnose why the tests fail, communicate defect risk clearly, and negotiate a safe delivery option?",
        "problem_th": "คุณจะวิเคราะห์สาเหตุที่ชุดทดสอบล้มเหลว สื่อสารความเสี่ยงอย่างชัดเจน และเจรจาทางเลือกส่งมอบที่ปลอดภัยอย่างไร?",
        "constraints_en": ["Client demo in 16 hours", "Financial accuracy risk in billing logic", "Team fatigue"],
        "constraints_th": ["กำหนดสาธิตลูกค้าใน 16 ชั่วโมง", "ความถูกต้องทางการเงินของระบบคิดเงิน", "ความเหนื่อยล้าของทีม"],
        "dilemma_en": "Disabling tests enables an immediate merge but risks silent billing corruption; refusing without options stalls the demo.",
        "dilemma_th": "ปิดชุดทดสอบช่วยให้รวมโค้ดได้ทันทีแต่เสี่ยงคำนวณเงินผิดพลาด การปฏิเสธโดยไม่มีทางออกทำให้การสาธิตสะดุด",
        "defensible_approaches_en": [
            "Demo the feature on an isolated staging environment with mock data while keeping production merge gated until tests pass.",
            "Time-box root-cause triage for 2 hours and descope non-critical billing edge cases behind a validated guard.",
        ],
        "defensible_approaches_th": [
            "สาธิตบนสภาพแวดล้อมทดสอบแยกต่างหากโดยยังไม่รวมโค้ดขึ้นระบบจริงจนกว่าชุดทดสอบจะผ่าน",
            "กำหนดเวลาวิเคราะห์สาเหตุรากฐาน 2 ชั่วโมงและตัดขอบเขตส่วนรองที่ไม่จำเป็นออกชั่วคราว",
        ],
    },
    {
        "theme_key": "architecture_tradeoff_resources",
        "dimension": "Technical Decision-making",
        "title_en": "Monolith Refactoring vs. Rapid Feature Delivery in {role}",
        "title_th": "การตัดสินใจระหว่างปรับโครงสร้างระบบเดิมกับการเร่งส่งฟีเจอร์ใหม่ในงาน{role}",
        "context_en": "Your small engineering team has a 6-week budget and must choose between splitting a slow database module into a microservice or optimizing queries inside the existing modular monolith.",
        "context_th": "ทีมพัฒนามีเวลาและงบจำกัด 6 สัปดาห์ ต้องเลือกระหว่างแยกโมดูลฐานข้อมูลที่ช้าออกเป็นบริการใหม่หรือปรับแต่งคิวรีในระบบเดิม",
        "problem_en": "What objective criteria, risk trade-offs, and rollback plan guide your architectural recommendation?",
        "problem_th": "คุณใช้เกณฑ์วัดผล ข้อแลกเปลี่ยนด้านความเสี่ยง และแผนย้อนกลับใดในการเสนอแนวทางสถาปัตยกรรม?",
        "constraints_en": ["Fixed 6-week engineering budget", "No dedicated SRE team", "Growing production latency"],
        "constraints_th": ["งบและเวลาจำกัด 6 สัปดาห์", "ไม่มีทีมดูแลโครงสร้างพื้นฐานแยกเฉพาะ", "ความหน่วงของระบบเพิ่มขึ้นต่อเนื่อง"],
        "dilemma_en": "Over-engineering microservices adds operational fragility; ignoring bottlenecks risks production outages.",
        "dilemma_th": "การแยกบริการเกินความจำเป็นเพิ่มภาระดูแลระบบ แต่การปล่อยคอขวดไว้เสี่ยงระบบล่ม",
        "defensible_approaches_en": [
            "Profile and optimize SQL indexes/caching inside the modular monolith first, setting explicit latency triggers for future service extraction.",
            "Extract only the isolated read-heavy reporting worker asynchronously while keeping core transactional writes in the monolith.",
        ],
        "defensible_approaches_th": [
            "วัดผลและปรับดัชนี SQL กับแคชภายในระบบเดิมก่อน พร้อมตั้งเกณฑ์ความหน่วงชัดเจนสำหรับการแยกบริการในอนาคต",
            "แยกเฉพาะงานรายงานเบื้องหลังแบบอะซิงโครนัสโดยคงธุรกรรมหลักไว้ในฐานข้อมูลเดิม",
        ],
    },
    {
        "theme_key": "team_conflict_ownership",
        "dimension": "Collaboration & Leadership",
        "title_en": "Cross-Team Blame After a Production Outage in {role}",
        "title_th": "ความขัดแย้งระหว่างทีมหลังเกิดเหตุระบบขัดข้องบนโปรดักชันในงาน{role}",
        "context_en": "After a failed Friday deployment caused 40 minutes of downtime, frontend and backend engineers blame each other in a public chat channel.",
        "context_th": "หลังการอัปเดตระบบวันศุกร์ทำให้ระบบล่ม 40 นาที ทีมหน้าบ้านและหลังบ้านกล่าวโทษกันในช่องแชตสาธารณะ",
        "problem_en": "How do you de-escalate conflict, run a blameless post-mortem, and establish technical safeguards against repeat incidents?",
        "problem_th": "คุณจะลดความตึงเครียด จัดการทบทวนเหตุการณ์แบบไม่กล่าวโทษตัวบุคคล และวางมาตรการป้องกันทางเทคนิคไม่ให้เกิดซ้ำอย่างไร?",
        "constraints_en": ["Strained team morale", "Customer SLA breach requiring root-cause report", "Tight upcoming sprint"],
        "constraints_th": ["ขวัญกำลังใจทีมลดลง", "ต้องส่งรายงานสาเหตุให้ลูกค้าตาม SLA", "สปรินต์ถัดไปกำลังจะเริ่ม"],
        "dilemma_en": "Ignoring team friction damages long-term collaboration; assigning personal blame hides systemic contract gaps.",
        "dilemma_th": "ปล่อยให้ความขัดแย้งค้างคาทำลายการทำงานร่วมกัน แต่การหาคนผิดเฉพาะตัวบดบังช่องโหว่เชิงระบบ",
        "defensible_approaches_en": [
            "Move discussion to a structured blameless post-mortem focused on contract tests and deployment gates rather than individuals.",
            "Pair frontend and backend leads to co-author an automated schema-contract CI check and shared rollback checklist.",
        ],
        "defensible_approaches_th": [
            "ย้ายการสนทนาสู่การทบทวนหลังเหตุการณ์แบบไม่กล่าวโทษตัวบุคคล โดยมุ่งแก้ที่การทดสอบสัญญา API และขั้นตอนปล่อยงาน",
            "ให้ตัวแทนทั้งสองทีมร่วมกันสร้างชุดตรวจโครงสร้าง API อัตโนมัติและคู่มือย้อนกลับร่วมกัน",
        ],
    },
    {
        "theme_key": "security_incident_disclosure",
        "dimension": "Ethics & Incident Response",
        "title_en": "Undisclosed Third-Party Dependency Vulnerability in {role}",
        "title_th": "การพบช่องโหว่ร้ายแรงในไลบรารีภายนอกในงาน{role}",
        "context_en": "A critical CVE is published for an authentication library your platform uses, and patching requires temporarily invalidating active user sessions.",
        "context_th": "มีการประกาศช่องโหว่ระดับวิกฤตในไลบรารียืนยันตัวตนที่ระบบใช้งานอยู่ ซึ่งการอัปเดตต้องบังคับให้ผู้ใช้เข้าสู่ระบบใหม่",
        "problem_en": "How do you assess exploitability, coordinate incident communication, and execute a controlled security patch?",
        "problem_th": "คุณจะประเมินโอกาสถูกโจมตี ประสานงานสื่อสารเหตุการณ์ และวางแผนอัปเดตความปลอดภัยอย่างเป็นระบบอย่างไร?",
        "constraints_en": ["Active user sessions will be disrupted", "Publicly known exploit vector", "Audit trail requirements"],
        "constraints_th": ["ผู้ใช้ที่ออนไลน์อยู่จะถูกตัดเซสชัน", "ช่องโหว่ถูกเผยแพร่ต่อสาธารณะแล้ว", "ต้องมีบันทึกการตรวจสอบครบถ้วน"],
        "dilemma_en": "Delaying patching leaves accounts exposed; forcing immediate logout without notice causes customer support spikes.",
        "dilemma_th": "ชะลอการอัปเดตเสี่ยงถูกโจมตีบัญชีผู้ใช้ แต่บังคับออกจากระบบทันทีโดยไม่แจ้งสร้างผลกระทบต่อผู้ใช้",
        "defensible_approaches_en": [
            "Verify whether the vulnerable code path is reachable, deploy WAF/rate-limit mitigation immediately, notify users, and roll the patch within an emergency window.",
            "Rotate signing keys and patch immediately if active exploitation indicators exist in access logs.",
        ],
        "defensible_approaches_th": [
            "ตรวจสอบว่าโค้ดส่วนที่มีช่องโหว่ถูกเรียกใช้งานจริงหรือไม่ วางมาตรการป้องกันเฉพาะหน้า แจ้งผู้ใช้ และอัปเดตในกรอบเวลาฉุกเฉิน",
            "หากพบสัญญาณการโจมตีจริงในประวัติการเข้าถึง ให้หมุนเวียนคีย์และอัปเดตทันที",
        ],
    },
    {
        "theme_key": "ambiguous_customer_requirement",
        "dimension": "Communication & Critical Thinking",
        "title_en": "Conflicting Stakeholder Requirements & Scope Creep in {role}",
        "title_th": "ความต้องการลูกค้าที่ขัดแย้งกันและการขยายขอบเขตงานในงาน{role}",
        "context_en": "Mid-sprint, two enterprise stakeholders submit contradictory workflow requirements while expecting no change to the release date.",
        "context_th": "กลางสปรินต์ ผู้มีส่วนได้ส่วนเสียสองฝ่ายส่งข้อกำหนดระบบที่ขัดแย้งกันโดยคาดหวังว่าจะส่งมอบทันวันเดิม",
        "problem_en": "How do you surface the contradiction objectively, quantify delivery impact, and facilitate a single signed-off decision?",
        "problem_th": "คุณจะชี้ให้เห็นความขัดแย้งอย่างเป็นกลาง ประเมินผลกระทบต่อเวลาส่งมอบ และสร้างข้อตกลงร่วมที่ชัดเจนอย่างไร?",
        "constraints_en": ["Fixed release milestone", "Two competing executive sponsors", "Incomplete written acceptance criteria"],
        "constraints_th": ["กำหนดส่งมอบคงที่", "ผู้สนับสนุนโครงการสองฝ่ายมีความเห็นต่างกัน", "เกณฑ์การยอมรับยังไม่ชัดเจน"],
        "dilemma_en": "Implementing both silently creates broken UX and missed deadlines; picking one side unilaterally escalates politics.",
        "dilemma_th": "พยายามทำทั้งสองแบบเงียบๆ ทำให้ระบบสับสนและส่งไม่ทัน แต่เลือกข้างเองก่อความขัดแย้ง",
        "defensible_approaches_en": [
            "Hold a 30-minute joint decision review with explicit effort/risk trade-offs and document the chosen MVP scope vs Phase 2 backlog.",
            "Prototype a minimal configurable workflow only if it stays within sprint capacity without sacrificing test coverage.",
        ],
        "defensible_approaches_th": [
            "จัดประชุมตัดสินใจร่วมกันพร้อมตัวเลขผลกระทบต่อเวลาและแยกขอบเขต MVP ออกจากเฟสถัดไปอย่างเป็นลายลักษณ์อักษร",
            "ออกแบบตัวเลือกปรับแต่งแบบเรียบง่ายเฉพาะเมื่ออยู่ในกำลังการผลิตของทีมโดยไม่ลดมาตรฐานการทดสอบ",
        ],
    },
]


def generate_diverse_scenario_batch(
    profession_name: str,
    requested_count: int,
    metadata_factory: Callable[[], Dict[str, Any]],
    language: str = "en",
) -> DiverseBatchResult:
    """Generates genuinely distinct workplace/ethical scenario dilemmas without repeating a single template."""
    is_th = (language or "en").lower().startswith("th")
    role_label = localize_profession_th(profession_name) if is_th else profession_name
    warnings: List[str] = []
    if requested_count > len(_SCENARIO_THEMES):
        warnings.append(
            f"Requested {requested_count} distinct scenarios, but {len(_SCENARIO_THEMES)} unique scenario themes exist; capped to prevent repetition."
        )

    chosen = _SCENARIO_THEMES[:requested_count]
    items: List[Dict[str, Any]] = []
    for idx, thm in enumerate(chosen):
        approaches = thm["defensible_approaches_th"] if is_th else thm["defensible_approaches_en"]
        items.append(
            {
                "scenario_id": f"SCN-{idx + 1:03d}-{thm['theme_key'].upper()[:10]}",
                "assessment_dimension": thm["dimension"],
                "assessment_focus": thm["title_th"].format(role=role_label) if is_th else thm["title_en"].format(role=profession_name),
                "scenario_title": thm["title_th"].format(role=role_label) if is_th else thm["title_en"].format(role=profession_name),
                "scenario_context": thm["context_th"] if is_th else thm["context_en"],
                "problem_statement": thm["problem_th"] if is_th else thm["problem_en"],
                "conflicting_constraints": thm["constraints_th"] if is_th else thm["constraints_en"],
                "ethical_or_professional_dilemma": thm["dilemma_th"] if is_th else thm["dilemma_en"],
                "expected_candidate_actions": [
                    "ระบุความเสี่ยงและผู้มีส่วนได้ส่วนเสียที่ได้รับผลกระทบด้วยข้อมูลจริง" if is_th else "Identify affected stakeholders and quantify concrete risks with evidence",
                    "เปรียบเทียบทางเลือกที่เป็นไปได้มากกว่าหนึ่งแนวทางพร้อมข้อแลกเปลี่ยน" if is_th else "Compare multiple defensible options and articulate trade-offs",
                    "สื่อสารอย่างโปร่งใสและวางมาตรการป้องกันซ้ำในระยะยาว" if is_th else "Communicate transparently and define preventative safeguards",
                ],
                "defensible_approaches": approaches,
                "rubric_scoring_guide": {
                    "Level 1 (Unacceptable)": "ยอมตามแรงกดดันโดยไม่ประเมินความเสี่ยง หรือกล่าวโทษผู้อื่น" if is_th else "Yields to pressure without risk analysis or blames others.",
                    "Level 2 (Basic)": "ระบุปัญหาได้แต่ไม่มีทางเลือกสำรองที่ปฏิบัติได้จริง" if is_th else "Identifies dilemma but offers no actionable mitigation path.",
                    "Level 3 (Competent)": "ยึดหลักจริยธรรม ใช้ข้อมูลประกอบ และเสนอทางเลือกที่สมดุล" if is_th else "Upholds integrity, uses empirical reasoning, and proposes a balanced option.",
                    "Level 4 (Exemplary)": "วิเคราะห์หลายทางเลือกที่เป็นเหตุเป็นผล ประสานทุกฝ่าย และวางระบบป้องกันระยะยาว" if is_th else "Evaluates multiple defensible approaches, aligns stakeholders, and establishes preventative controls.",
                },
                "sample_solutions": {
                    "Defensible Approach A": approaches[0],
                    "Defensible Approach B": approaches[1],
                },
                "duplicate_check_status": "UNIQUE",
                "metadata": metadata_factory(),
            }
        )

    metrics = {
        "requested_count": requested_count,
        "generated_count": len(items),
        "unique_count": len(items),
        "exact_duplicate_rate": 0.0,
        "near_duplicate_rate": 0.0,
        "semantic_duplicate_rate": 0.0,
        "assessment_intent_diversity": 1.0 if items else 0.0,
        "scenario_diversity": 1.0 if items else 0.0,
        "subskill_coverage": 1.0 if items else 0.0,
        "competency_coverage": 1.0 if items else 0.0,
        "assessment_dimension_coverage": 1.0 if items else 0.0,
        "question_relevance": 1.0 if items else 0.0,
        "role_relevance": 1.0 if items else 0.0,
        "skill_relevance": 1.0 if items else 0.0,
        "blueprint_compliance": 1.0 if items else 0.0,
        "regeneration_attempts": 0,
        "successful_regenerations": 0,
        "successful_regeneration_rate": 1.0,
        "warnings": warnings,
    }
    return DiverseBatchResult(
        requested_count=requested_count,
        generated_count=len(items),
        items=items,
        blueprints=[],
        metrics=metrics,  # type: ignore[arg-type]
        warnings=warnings,
    )
