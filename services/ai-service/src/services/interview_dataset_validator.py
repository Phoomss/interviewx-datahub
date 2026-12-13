"""Deterministic 12-Dimension Bundle Validator & NFR02 Calibration Engine for DS01–DS06."""

from __future__ import annotations

import math
from typing import List, Set

from src.schemas.interview_datasets import (
    BundleDimensionCheck,
    CalibrateNfr02Request,
    CalibrateNfr02Response,
    CoreRubricDimension,
    DS06EvaluationCase,
    ValidateBundleRequest,
    ValidateBundleResponse,
)

REQUIRED_CORE_DIMENSIONS: Set[str] = {d.value for d in CoreRubricDimension}


def validate_interview_bundle(req: ValidateBundleRequest) -> ValidateBundleResponse:
    """Runs deterministic checks across DS01–DS06. NEVER auto-approves."""
    checks: List[BundleDimensionCheck] = []
    errors: List[str] = []

    # 1. DS01 & DS03 Competency Alignment
    defined_competencies = {r.competency_id for r in req.role_competencies}
    orphan_questions = [
        q.question_id
        for q in req.question_bank
        if defined_competencies and q.competency_id not in defined_competencies
    ]
    comp_ok = len(orphan_questions) == 0
    if not comp_ok:
        errors.append(f"Orphan question competencies: {orphan_questions}")
    checks.append(
        BundleDimensionCheck(
            dimension="COMPETENCY_ALIGNMENT",
            passed=comp_ok,
            detail="All DS03 questions map to DS01 competencies." if comp_ok else f"Orphan IDs: {orphan_questions}",
        )
    )

    # 2. DS04 Rubric Consistency (Must cover exact 4 Core dimensions)
    present_dims = {r.evaluation_dimension.value for r in req.rubric_anchors}
    rubric_ok = len(req.rubric_anchors) > 0 and REQUIRED_CORE_DIMENSIONS.issubset(present_dims)
    if not rubric_ok:
        missing = sorted(REQUIRED_CORE_DIMENSIONS - present_dims)
        errors.append(f"DS04 missing required Core rubric dimensions: {missing}")
    checks.append(
        BundleDimensionCheck(
            dimension="RUBRIC_CONSISTENCY",
            passed=rubric_ok,
            detail="All 4 Core dimensions present (0-100)." if rubric_ok else "Missing Core rubric dimensions.",
        )
    )

    # 3. Source Traceability
    missing_refs = [
        q.question_id
        for q in req.question_bank
        if not q.source_refs
    ]
    trace_ok = len(missing_refs) == 0
    if not trace_ok:
        errors.append(f"DS03 questions missing source_refs: {missing_refs}")
    checks.append(
        BundleDimensionCheck(
            dimension="SOURCE_TRACEABILITY",
            passed=trace_ok,
            detail="100% DS03 questions have source_refs." if trace_ok else f"Missing refs: {missing_refs}",
        )
    )

    # 4. Exact Question Duplication Check
    seen_texts: Set[str] = set()
    dup_q_ids: List[str] = []
    for q in req.question_bank:
        norm = " ".join(q.question_text.lower().split())
        if norm in seen_texts:
            dup_q_ids.append(q.question_id)
        seen_texts.add(norm)
    dup_ok = len(dup_q_ids) == 0
    if not dup_ok:
        errors.append(f"Duplicate DS03 question texts detected: {dup_q_ids}")
    checks.append(
        BundleDimensionCheck(
            dimension="QUESTION_DUPLICATION",
            passed=dup_ok,
            detail="Zero exact duplicate questions." if dup_ok else f"Duplicates: {dup_q_ids}",
        )
    )

    # 5. DS05 Reference Answer Coverage & Alternatives
    q_ids = {q.question_id for q in req.question_bank}
    ref_q_ids = {r.question_id for r in req.reference_answers}
    missing_ref_qs = sorted(q_ids - ref_q_ids)
    ref_ok = len(missing_ref_qs) == 0
    if not ref_ok:
        errors.append(f"DS03 questions missing DS05 reference answers: {missing_ref_qs}")
    checks.append(
        BundleDimensionCheck(
            dimension="REFERENCE_ANSWER_QUALITY",
            passed=ref_ok,
            detail="Every DS03 question has >=1 DS05 reference answer." if ref_ok else f"Missing refs for: {missing_ref_qs}",
        )
    )

    # 6. DS06 Leakage Check (Candidate answer must not duplicate reference answer verbatim)
    ref_texts = {" ".join(r.reference_answer.lower().split()) for r in req.reference_answers}
    leaked_evals = [
        c.evaluation_case_id
        for c in req.evaluation_cases
        if " ".join(c.candidate_answer.lower().split()) in ref_texts
    ]
    eval_ok = len(leaked_evals) == 0
    if not eval_ok:
        errors.append(f"DS06 leakage detected (verbatim reference answer): {leaked_evals}")
    checks.append(
        BundleDimensionCheck(
            dimension="EVALUATION_DATASET_QUALITY",
            passed=eval_ok,
            detail="Zero reference-answer leakage in DS06." if eval_ok else f"Leakage: {leaked_evals}",
        )
    )

    overall_valid = len(errors) == 0
    return ValidateBundleResponse(
        overall_valid=overall_valid,
        recommended_status="VALIDATED" if overall_valid else "NEEDS_REVISION",
        auto_approved=False,
        checks=checks,
        errors=errors,
    )


def compute_nfr02_calibration(req: CalibrateNfr02Request) -> CalibrateNfr02Response:
    """Computes Pearson correlation (r) and MAE between human_score and ai_score."""
    scored: List[DS06EvaluationCase] = [
        c for c in req.cases if c.human_score is not None and c.ai_score is not None
    ]
    n = len(scored)
    if n < 5:
        return CalibrateNfr02Response(
            status="INSUFFICIENT_DATA",
            pair_count=n,
            pearson_r=None,
            mae=None,
            passes_mvp_gate=False,
            passes_target_stretch=False,
            detail=f"At least 5 human+AI scored DS06 pairs required for correlation; got {n}.",
        )

    xs = [float(c.human_score) for c in scored]  # type: ignore[arg-type]
    ys = [float(c.ai_score) for c in scored]     # type: ignore[arg-type]

    mean_x = sum(xs) / n
    mean_y = sum(ys) / n
    num = sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, ys))
    den_x = math.sqrt(sum((x - mean_x) ** 2 for x in xs))
    den_y = math.sqrt(sum((y - mean_y) ** 2 for y in ys))

    if den_x == 0.0 or den_y == 0.0:
        r = 0.0
    else:
        r = round(num / (den_x * den_y), 4)

    mae = round(sum(abs(x - y) for x, y in zip(xs, ys)) / n, 4)
    passes_mvp = r >= req.min_correlation and mae <= req.max_mae
    passes_stretch = r >= req.target_correlation and mae <= req.max_mae

    return CalibrateNfr02Response(
        status="EVALUATED",
        pair_count=n,
        pearson_r=r,
        mae=mae,
        passes_mvp_gate=passes_mvp,
        passes_target_stretch=passes_stretch,
        detail=(
            f"Evaluated {n} pairs: Pearson r={r} (min={req.min_correlation}, target={req.target_correlation}), "
            f"MAE={mae} (max={req.max_mae})."
        ),
    )
