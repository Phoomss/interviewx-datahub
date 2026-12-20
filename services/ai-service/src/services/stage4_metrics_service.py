"""Deterministic Stage 4 metric, rubric, evidence-quote, performance & delta engine.

Guarantees:
- Unavailable or statistically undefined measurements return None / UNAVAILABLE (never fake 0).
- Percentage changes guard against zero denominators and separate percentage-point deltas.
- Evidence quotes cited by evaluators are verified against the actual candidate answer.
- Failed/timed-out records are preserved in denominator counts (never silently dropped).
"""

from __future__ import annotations

import json
import math
import re
import statistics
from typing import Any, Dict, List, Optional, Sequence, Tuple

from src.schemas.stage4_evaluation import (
    BaseVsFineTunedRequest,
    BaseVsFineTunedResponse,
    EvidenceCheckResult,
    MetricDelta,
    PerformanceMetricsSummary,
    QualityMetricsSummary,
    RecordEvaluationDetail,
    ReferenceAgreementMetrics,
    ScoreRecordsRequest,
    ScoreRecordsResponse,
    StatisticValue,
)

_MARKDOWN_FENCE_RE = re.compile(
    r"^\s*```(?:json)?\s*\r?\n?(.*?)\r?\n?```\s*$",
    re.DOTALL | re.IGNORECASE,
)
_WHITESPACE_RE = re.compile(r"\s+")


def parse_json_payload(raw_text: Optional[str]) -> Tuple[Optional[Dict[str, Any]], bool]:
    """Parse raw model text as a JSON object (stripping optional markdown fences)."""
    if not raw_text or not raw_text.strip():
        return None, False
    candidate = raw_text.strip()
    try:
        parsed = json.loads(candidate)
    except json.JSONDecodeError:
        match = _MARKDOWN_FENCE_RE.match(candidate)
        if not match:
            return None, False
        try:
            parsed = json.loads(match.group(1).strip())
        except json.JSONDecodeError:
            return None, False
    if not isinstance(parsed, dict):
        return None, False
    return parsed, True


def _normalize_quote(text: str) -> str:
    return _WHITESPACE_RE.sub(" ", text.strip()).lower()


def validate_evidence_quotes(
    parsed_output: Optional[Dict[str, Any]],
    candidate_answer: Optional[str],
) -> EvidenceCheckResult:
    """Verify quoted evidence strings exist verbatim (whitespace-normalized) in candidate_answer."""
    if not parsed_output or not isinstance(parsed_output, dict):
        return EvidenceCheckResult()

    quotes: List[str] = []
    for key in ("evidence_quotes", "evidence", "quoted_evidence"):
        val = parsed_output.get(key)
        if isinstance(val, list):
            for item in val:
                if isinstance(item, str) and item.strip():
                    quotes.append(item.strip())
                elif isinstance(item, dict):
                    q = item.get("quote") or item.get("excerpt") or item.get("text")
                    if isinstance(q, str) and q.strip():
                        quotes.append(q.strip())

    # Also check criterion_scores[*].evidence if present
    crit_list = parsed_output.get("criterion_scores")
    if isinstance(crit_list, list):
        for item in crit_list:
            if isinstance(item, dict):
                ev = item.get("evidence") or item.get("evidence_quote")
                if isinstance(ev, str) and ev.strip():
                    quotes.append(ev.strip())
                elif isinstance(ev, list):
                    for q in ev:
                        if isinstance(q, str) and q.strip():
                            quotes.append(q.strip())

    if not quotes:
        return EvidenceCheckResult(quotes_checked=0, quotes_verified=0, valid=None, missing_quotes=[])

    if not candidate_answer or not candidate_answer.strip():
        return EvidenceCheckResult(
            quotes_checked=len(quotes),
            quotes_verified=0,
            valid=False,
            missing_quotes=quotes,
        )

    norm_answer = _normalize_quote(candidate_answer)
    missing: List[str] = []
    verified = 0
    for quote in quotes:
        if _normalize_quote(quote) in norm_answer:
            verified += 1
        else:
            missing.append(quote)

    return EvidenceCheckResult(
        quotes_checked=len(quotes),
        quotes_verified=verified,
        valid=len(missing) == 0,
        missing_quotes=missing,
    )


def _linear_percentile(sorted_values: Sequence[float], percentile: float) -> Optional[float]:
    if not sorted_values:
        return None
    n = len(sorted_values)
    if n == 1:
        return float(sorted_values[0])
    pos = (n - 1) * (percentile / 100.0)
    low = math.floor(pos)
    high = math.ceil(pos)
    if low == high:
        return float(sorted_values[low])
    weight = pos - low
    return float(sorted_values[low] + weight * (sorted_values[high] - sorted_values[low]))


def _rank_values(values: Sequence[float]) -> List[float]:
    indexed = sorted(enumerate(values), key=lambda pair: pair[1])
    ranks = [0.0] * len(values)
    i = 0
    while i < len(indexed):
        j = i
        while j + 1 < len(indexed) and indexed[j + 1][1] == indexed[i][1]:
            j += 1
        avg_rank = (i + j) / 2.0 + 1.0
        for k in range(i, j + 1):
            ranks[indexed[k][0]] = avg_rank
        i = j + 1
    return ranks


def compute_pearson(xs: Sequence[float], ys: Sequence[float]) -> StatisticValue:
    n = len(xs)
    if n < 3 or len(ys) != n:
        return StatisticValue(
            value=None,
            status="UNAVAILABLE",
            sample_count=n,
            reason="Pearson correlation requires at least 3 paired samples",
        )
    mean_x = sum(xs) / n
    mean_y = sum(ys) / n
    dx = [x - mean_x for x in xs]
    dy = [y - mean_y for y in ys]
    var_x = sum(v * v for v in dx)
    var_y = sum(v * v for v in dy)
    if var_x <= 1e-12 or var_y <= 1e-12:
        return StatisticValue(
            value=None,
            status="UNAVAILABLE",
            sample_count=n,
            reason="Undefined Pearson correlation: constant input values (zero variance)",
        )
    r = sum(a * b for a, b in zip(dx, dy)) / math.sqrt(var_x * var_y)
    r = max(-1.0, min(1.0, r))
    return StatisticValue(value=round(r, 6), status="COMPUTED", sample_count=n)


def compute_spearman(xs: Sequence[float], ys: Sequence[float]) -> StatisticValue:
    n = len(xs)
    if n < 3 or len(ys) != n:
        return StatisticValue(
            value=None,
            status="UNAVAILABLE",
            sample_count=n,
            reason="Spearman correlation requires at least 3 paired samples",
        )
    rx = _rank_values(xs)
    ry = _rank_values(ys)
    res = compute_pearson(rx, ry)
    if res.status == "UNAVAILABLE":
        return StatisticValue(
            value=None,
            status="UNAVAILABLE",
            sample_count=n,
            reason="Undefined Spearman correlation: constant ranked inputs (zero variance)",
        )
    return res


def compute_quadratic_weighted_kappa(
    xs: Sequence[float],
    ys: Sequence[float],
    min_score: float,
    max_score: float,
) -> StatisticValue:
    """Compute quadratic weighted Cohen's kappa on integer-rounded ordinal scores."""
    n = len(xs)
    if n < 2 or len(ys) != n:
        return StatisticValue(
            value=None,
            status="UNAVAILABLE",
            sample_count=n,
            reason="Weighted Cohen's kappa requires at least 2 paired samples",
        )
    lo = int(math.floor(min_score))
    hi = int(math.ceil(max_score))
    if hi <= lo:
        return StatisticValue(
            value=None,
            status="UNAVAILABLE",
            sample_count=n,
            reason="Invalid score range for weighted kappa",
        )
    k = hi - lo + 1
    if k > 101:
        return StatisticValue(
            value=None,
            status="UNAVAILABLE",
            sample_count=n,
            reason="Score scale exceeds ordinal kappa bin limit",
        )

    def _bin(v: float) -> int:
        return max(0, min(k - 1, int(round(v)) - lo))

    bx = [_bin(v) for v in xs]
    by = [_bin(v) for v in ys]

    hist_x = [0] * k
    hist_y = [0] * k
    obs_num = 0.0
    for a, b in zip(bx, by):
        hist_x[a] += 1
        hist_y[b] += 1
        obs_num += ((a - b) ** 2) / ((k - 1) ** 2)

    exp_num = 0.0
    for i in range(k):
        if hist_x[i] == 0:
            continue
        for j in range(k):
            if hist_y[j] == 0:
                continue
            w = ((i - j) ** 2) / ((k - 1) ** 2)
            exp_num += w * (hist_x[i] * hist_y[j]) / n

    if exp_num <= 1e-12:
        return StatisticValue(
            value=None,
            status="UNAVAILABLE",
            sample_count=n,
            reason="Undefined weighted kappa: zero expected disagreement (identical constant ratings)",
        )
    kappa = 1.0 - (obs_num / exp_num)
    return StatisticValue(value=round(kappa, 6), status="COMPUTED", sample_count=n)


def compute_reference_agreement(
    predicted: Sequence[float],
    reference: Sequence[float],
    min_score: float = 0.0,
    max_score: float = 10.0,
) -> ReferenceAgreementMetrics:
    n = len(predicted)
    if n == 0 or len(reference) != n:
        empty = StatisticValue(
            value=None,
            status="UNAVAILABLE",
            sample_count=0,
            reason="No paired predicted and reference scores available",
        )
        return ReferenceAgreementMetrics(
            mae=empty,
            rmse=empty,
            pearson_r=empty,
            spearman_rho=empty,
            weighted_kappa=empty,
        )

    abs_errors = [abs(p - r) for p, r in zip(predicted, reference)]
    sq_errors = [(p - r) ** 2 for p, r in zip(predicted, reference)]
    mae = StatisticValue(value=round(sum(abs_errors) / n, 6), status="COMPUTED", sample_count=n)
    rmse = StatisticValue(value=round(math.sqrt(sum(sq_errors) / n), 6), status="COMPUTED", sample_count=n)
    pearson = compute_pearson(predicted, reference)
    spearman = compute_spearman(predicted, reference)
    kappa = compute_quadratic_weighted_kappa(predicted, reference, min_score, max_score)
    return ReferenceAgreementMetrics(
        mae=mae,
        rmse=rmse,
        pearson_r=pearson,
        spearman_rho=spearman,
        weighted_kappa=kappa,
    )


def score_evaluation_records(req: ScoreRecordsRequest) -> ScoreRecordsResponse:
    total = len(req.records)
    details: List[RecordEvaluationDetail] = []

    successful_count = 0
    failed_count = 0
    timeout_count = 0

    json_valid_count = 0
    schema_compliant_count = 0
    required_present_count = 0
    score_in_range_count = 0
    explanation_present_count = 0
    evidence_checked_records = 0
    evidence_valid_records = 0

    extracted_scores: List[float] = []
    dimension_buckets: Dict[str, List[float]] = {}
    paired_pred: List[float] = []
    paired_ref: List[float] = []

    latencies: List[float] = []
    gen_durations: List[float] = []
    ttfts: List[float] = []
    in_tokens_list: List[int] = []
    out_tokens_list: List[int] = []
    tps_list: List[float] = []

    for rec in req.records:
        if rec.latency_ms is not None and math.isfinite(rec.latency_ms):
            latencies.append(float(rec.latency_ms))
        if rec.generation_duration_ms is not None and math.isfinite(rec.generation_duration_ms):
            gen_durations.append(float(rec.generation_duration_ms))
        if rec.time_to_first_token_ms is not None and math.isfinite(rec.time_to_first_token_ms):
            ttfts.append(float(rec.time_to_first_token_ms))
        if rec.input_tokens is not None:
            in_tokens_list.append(int(rec.input_tokens))
        if rec.output_tokens is not None:
            out_tokens_list.append(int(rec.output_tokens))
        if (
            rec.output_tokens is not None
            and rec.generation_duration_ms is not None
            and rec.generation_duration_ms > 0
        ):
            tps_list.append(rec.output_tokens / (rec.generation_duration_ms / 1000.0))

        if rec.status == "TIMEOUT":
            timeout_count += 1
            failed_count += 1
            details.append(
                RecordEvaluationDetail(
                    record_id=rec.record_id,
                    status="TIMEOUT",
                    reference_score=rec.reference_score,
                    error=rec.error or "Inference timed out",
                )
            )
            continue
        if rec.status == "FAILED":
            failed_count += 1
            details.append(
                RecordEvaluationDetail(
                    record_id=rec.record_id,
                    status="FAILED",
                    reference_score=rec.reference_score,
                    error=rec.error or "Inference failed",
                )
            )
            continue

        successful_count += 1
        if rec.parsed_output is not None:
            parsed, is_json = rec.parsed_output, True
        else:
            parsed, is_json = parse_json_payload(rec.generated_text)

        if is_json:
            json_valid_count += 1

        missing_fields: List[str] = []
        if is_json and parsed is not None:
            for field in req.required_fields:
                val = parsed.get(field)
                if val is None or (isinstance(val, str) and not val.strip()):
                    missing_fields.append(field)
        else:
            missing_fields = list(req.required_fields)

        req_present = is_json and len(missing_fields) == 0
        if req_present:
            required_present_count += 1

        extracted_score: Optional[float] = None
        score_ok: Optional[bool] = False
        if is_json and parsed is not None:
            raw_score = parsed.get(req.score_field)
            if isinstance(raw_score, (int, float)) and not isinstance(raw_score, bool) and math.isfinite(raw_score):
                extracted_score = float(raw_score)
                score_ok = req.min_score <= extracted_score <= req.max_score
                if score_ok:
                    score_in_range_count += 1
                    extracted_scores.append(extracted_score)
                    if rec.reference_score is not None and math.isfinite(rec.reference_score):
                        paired_pred.append(extracted_score)
                        paired_ref.append(float(rec.reference_score))

        # Dimension scores
        rec_dims: Dict[str, float] = {}
        if is_json and parsed is not None:
            crits = parsed.get("criterion_scores")
            if isinstance(crits, list):
                for item in crits:
                    if isinstance(item, dict):
                        cname = item.get("criterion")
                        cval = item.get("score")
                        if (
                            isinstance(cname, str)
                            and cname.strip()
                            and isinstance(cval, (int, float))
                            and not isinstance(cval, bool)
                            and math.isfinite(cval)
                        ):
                            rec_dims[cname.strip()] = float(cval)
                            dimension_buckets.setdefault(cname.strip(), []).append(float(cval))

        explanation_ok: Optional[bool] = None
        if req.require_explanation:
            explanation_ok = False
            if is_json and parsed is not None:
                summary = parsed.get("summary") or parsed.get("reasoning") or parsed.get("explanation")
                explanation_ok = isinstance(summary, str) and len(summary.strip()) >= 10
                if explanation_ok:
                    explanation_present_count += 1

        evidence_check = (
            validate_evidence_quotes(parsed, rec.candidate_answer)
            if req.validate_evidence_quotes and is_json
            else EvidenceCheckResult()
        )
        if evidence_check.quotes_checked > 0:
            evidence_checked_records += 1
            if evidence_check.valid:
                evidence_valid_records += 1

        schema_compliant = bool(
            is_json
            and req_present
            and (score_ok is not False)
            and (explanation_ok is not False)
            and (evidence_check.valid is not False)
        )
        if schema_compliant:
            schema_compliant_count += 1

        abs_err = (
            round(abs(extracted_score - rec.reference_score), 6)
            if extracted_score is not None and rec.reference_score is not None
            else None
        )

        details.append(
            RecordEvaluationDetail(
                record_id=rec.record_id,
                status="SUCCESS",
                json_valid=is_json,
                schema_compliant=schema_compliant,
                required_fields_present=req_present,
                missing_fields=missing_fields,
                score_in_range=score_ok,
                explanation_present=explanation_ok,
                evidence_check=evidence_check,
                extracted_score=extracted_score,
                dimension_scores=rec_dims,
                reference_score=rec.reference_score,
                absolute_error=abs_err,
                provenance="DETERMINISTIC_RULE",
            )
        )

    def _rate(num: int, denom: int) -> Optional[float]:
        return round(num / denom, 6) if denom > 0 else None

    quality = QualityMetricsSummary(
        sample_count=total,
        successful_count=successful_count,
        failed_count=failed_count,
        timeout_count=timeout_count,
        success_rate=_rate(successful_count, total),
        failure_rate=_rate(failed_count, total),
        timeout_rate=_rate(timeout_count, total),
        # Evaluate JSON / schema rates over ALL attempted records so failed records are never hidden
        json_validity_rate=_rate(json_valid_count, total),
        schema_compliance_rate=_rate(schema_compliant_count, total),
        required_field_completeness=_rate(required_present_count, total),
        score_range_compliance=_rate(score_in_range_count, total),
        explanation_presence_rate=_rate(explanation_present_count, total) if req.require_explanation else None,
        evidence_validity_rate=_rate(evidence_valid_records, evidence_checked_records),
        mean_rubric_score=round(sum(extracted_scores) / len(extracted_scores), 6) if extracted_scores else None,
        dimension_mean_scores={
            k: round(sum(vals) / len(vals), 6) for k, vals in sorted(dimension_buckets.items()) if vals
        },
        reference_agreement=compute_reference_agreement(
            paired_pred, paired_ref, req.min_score, req.max_score
        ),
        provenance="DETERMINISTIC_RULE",
    )

    sorted_lat = sorted(latencies)
    p95 = _linear_percentile(sorted_lat, 95.0)
    p95_warning = (
        f"P95 computed from small sample (n={len(sorted_lat)}); interpret with caution"
        if 0 < len(sorted_lat) < 20
        else None
    )
    perf = PerformanceMetricsSummary(
        sample_count=total,
        latency_sample_count=len(sorted_lat),
        mean_latency_ms=round(sum(sorted_lat) / len(sorted_lat), 3) if sorted_lat else None,
        median_latency_ms=round(statistics.median(sorted_lat), 3) if sorted_lat else None,
        p95_latency_ms=round(p95, 3) if p95 is not None else None,
        p95_method="LINEAR_INTERPOLATION",
        p95_sample_warning=p95_warning,
        min_latency_ms=round(sorted_lat[0], 3) if sorted_lat else None,
        max_latency_ms=round(sorted_lat[-1], 3) if sorted_lat else None,
        stddev_latency_ms=round(statistics.stdev(sorted_lat), 3) if len(sorted_lat) >= 2 else None,
        mean_generation_duration_ms=round(sum(gen_durations) / len(gen_durations), 3) if gen_durations else None,
        mean_ttft_ms=round(sum(ttfts) / len(ttfts), 3) if ttfts else None,
        mean_input_tokens=round(sum(in_tokens_list) / len(in_tokens_list), 2) if in_tokens_list else None,
        mean_output_tokens=round(sum(out_tokens_list) / len(out_tokens_list), 2) if out_tokens_list else None,
        mean_tokens_per_second=round(sum(tps_list) / len(tps_list), 3) if tps_list else None,
        tokens_per_second_sample_count=len(tps_list),
        timeout_rate=_rate(timeout_count, total),
        failure_rate=_rate(failed_count, total),
    )

    return ScoreRecordsResponse(
        task_type=req.task_type,
        rubric_version=req.rubric_version,
        execution_mode=req.execution_mode,
        is_mock=req.execution_mode == "MOCK",
        quality_metrics=quality,
        performance_metrics=perf,
        record_results=details,
    )


def _compute_delta(
    metric: str,
    direction: str,
    unit: str,
    base_val: Optional[float],
    ft_val: Optional[float],
    is_rate: bool = False,
) -> MetricDelta:
    if base_val is None or ft_val is None or not math.isfinite(base_val) or not math.isfinite(ft_val):
        return MetricDelta(
            metric=metric,
            direction=direction,  # type: ignore[arg-type]
            unit=unit,
            base_value=base_val,
            fine_tuned_value=ft_val,
            status="UNAVAILABLE",
            reason="One or both comparison values are unavailable",
        )
    improvement = (ft_val - base_val) if direction == "HIGHER_IS_BETTER" else (base_val - ft_val)
    pct_change: Optional[float] = None
    reason: Optional[str] = None
    if abs(base_val) > 1e-12:
        pct_change = round((improvement / abs(base_val)) * 100.0, 4)
    else:
        reason = "Percentage change unavailable because base baseline is 0"

    pp_change = round(improvement * 100.0, 4) if is_rate else None
    return MetricDelta(
        metric=metric,
        direction=direction,  # type: ignore[arg-type]
        unit=unit,
        base_value=round(base_val, 6),
        fine_tuned_value=round(ft_val, 6),
        improvement=round(improvement, 6),
        percentage_change=pct_change,
        percentage_point_change=pp_change,
        status="COMPUTED",
        reason=reason,
    )


def compare_base_vs_finetuned(req: BaseVsFineTunedRequest) -> BaseVsFineTunedResponse:
    base = req.base_run
    ft = req.fine_tuned_run
    warnings: List[str] = []

    if base.provider != ft.provider:
        warnings.append(f"Inference providers differ: base='{base.provider}' vs fine_tuned='{ft.provider}'")
    if base.quantization != ft.quantization:
        warnings.append(f"Quantization differs: base='{base.quantization}' vs fine_tuned='{ft.quantization}'")
    if base.hardware_environment != ft.hardware_environment:
        warnings.append(
            f"Hardware environments differ: base='{base.hardware_environment}' vs fine_tuned='{ft.hardware_environment}'"
        )
    if base.chat_template != ft.chat_template:
        warnings.append(
            f"Chat templates differ (preserved per model family): base='{base.chat_template}' vs fine_tuned='{ft.chat_template}'"
        )
    if base.quality_metrics.sample_count != ft.quality_metrics.sample_count:
        warnings.append(
            f"Sample counts differ: base={base.quality_metrics.sample_count} vs fine_tuned={ft.quality_metrics.sample_count}"
        )

    bq, fq = base.quality_metrics, ft.quality_metrics
    bp, fp = base.performance_metrics, ft.performance_metrics

    quality_deltas = [
        _compute_delta("mean_rubric_score", "HIGHER_IS_BETTER", "score", bq.mean_rubric_score, fq.mean_rubric_score),
        _compute_delta("json_validity_rate", "HIGHER_IS_BETTER", "rate", bq.json_validity_rate, fq.json_validity_rate, is_rate=True),
        _compute_delta("schema_compliance_rate", "HIGHER_IS_BETTER", "rate", bq.schema_compliance_rate, fq.schema_compliance_rate, is_rate=True),
        _compute_delta("evidence_validity_rate", "HIGHER_IS_BETTER", "rate", bq.evidence_validity_rate, fq.evidence_validity_rate, is_rate=True),
        _compute_delta("success_rate", "HIGHER_IS_BETTER", "rate", bq.success_rate, fq.success_rate, is_rate=True),
        _compute_delta("failure_rate", "LOWER_IS_BETTER", "rate", bq.failure_rate, fq.failure_rate, is_rate=True),
        _compute_delta(
            "reference_mae",
            "LOWER_IS_BETTER",
            "score_error",
            bq.reference_agreement.mae.value,
            fq.reference_agreement.mae.value,
        ),
        _compute_delta(
            "reference_pearson_r",
            "HIGHER_IS_BETTER",
            "correlation",
            bq.reference_agreement.pearson_r.value,
            fq.reference_agreement.pearson_r.value,
        ),
    ]

    performance_deltas = [
        _compute_delta("mean_latency_ms", "LOWER_IS_BETTER", "ms", bp.mean_latency_ms, fp.mean_latency_ms),
        _compute_delta("median_latency_ms", "LOWER_IS_BETTER", "ms", bp.median_latency_ms, fp.median_latency_ms),
        _compute_delta("p95_latency_ms", "LOWER_IS_BETTER", "ms", bp.p95_latency_ms, fp.p95_latency_ms),
        _compute_delta("mean_tokens_per_second", "HIGHER_IS_BETTER", "tok/s", bp.mean_tokens_per_second, fp.mean_tokens_per_second),
    ]

    return BaseVsFineTunedResponse(
        execution_mode=req.execution_mode,
        is_mock=req.execution_mode == "MOCK",
        dataset_id=req.dataset_id,
        dataset_version=req.dataset_version,
        rubric_version=req.rubric_version,
        comparable_conditions=len(warnings) == 0,
        comparability_warnings=warnings,
        quality_deltas=quality_deltas,
        performance_deltas=performance_deltas,
        training_diagnostics=ft.training_diagnostics,
    )
