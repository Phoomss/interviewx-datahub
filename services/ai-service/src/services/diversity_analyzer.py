"""Stage 5: Deterministic 8-Dimension Dataset Diversity Analysis & Coverage Gap Detection Engine.

Guarantees:
- Analyzes existing records across 8 independent dimensions without collapsing weaknesses
  into a single arbitrary opaque number.
- Enforces small-sample guards (`min_sample_size`) to prevent misleading entropy/Gini scores.
- Preserves explicit vs derived vs missing provenance (never fabricates seniority, difficulty,
  competencies, or structural labels when evidence is insufficient).
- Reuses Stage 3/4 similarity pairs for Semantic Diversity cluster analysis without overwriting
  Stage 3/4 results or equating similarity with confirmed duplication.
- Produces authentic-data-only acquisition recommendations (never generates synthetic records).
"""

from __future__ import annotations

import hashlib
import json
import math
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Sequence, Set, Tuple

from src.schemas.diversity import (
    DimensionMetricsResult,
    DiversityAnalysisRequest,
    DiversityAnalysisResponse,
    DiversityAssessmentStatus,
    DiversityConfig,
    DiversityDimension,
    DiversityFindingSeverity,
    DiversityFindingType,
    DiversityGapFinding,
    DiversityRecordInput,
    SimilarityPairInput,
)

DIVERSITY_ALGORITHM_VERSION = "div-8d-1.0.0"
DIVERSITY_CONFIG_VERSION = "div-cfg-1.0.0"

_KNOWN_INTENTS = (
    "BEHAVIORAL_PAST_EXPERIENCE",
    "TECHNICAL_ARCHITECTURE",
    "SITUATIONAL_DILEMMA",
    "CONCEPTUAL_KNOWLEDGE",
    "PROCESS_EXECUTION",
    "ETHICS_GOVERNANCE",
)

# Deterministic linguistic cues for Question Structure Diversity (returns UNCLASSIFIED if no cue matches)
_STRUCTURE_CUES: Dict[str, Tuple[str, ...]] = {
    "SCENARIO_BASED": (
        "สมมติว่า",
        "หากเกิดเหตุการณ์",
        "ในสถานการณ์ที่",
        "suppose that",
        "imagine you are",
        "what would you do if",
        "scenario",
    ),
    "EXPERIENCE_BASED": (
        "เล่าประสบการณ์",
        "เหตุการณ์จริง",
        "เคยเผชิญ",
        "ในโครงการล่าสุด",
        "tell me about a time",
        "describe a time",
        "in your previous role",
    ),
    "TECHNICAL_EXPLANATION": (
        "อธิบายหลักการ",
        "ออกแบบสถาปัตยกรรม",
        "ทำงานอย่างไร",
        "แตกต่างกันอย่างไร",
        "explain how",
        "what is the difference between",
        "how does",
        "design a system",
    ),
    "PROBLEM_SOLVING": (
        "แก้ไขปัญหา",
        "วิเคราะห์สาเหตุ",
        "จัดการความเสี่ยง",
        "troubleshoot",
        "root cause",
        "debug",
        "mitigate",
    ),
    "OPEN_ENDED": (
        "อย่างไร",
        "ทำไม",
        "แนวทาง",
        "how do you",
        "why ",
        "describe ",
        "explain ",
    ),
    "SPECIFIC_DIRECT": (
        "คืออะไร",
        "กี่",
        "ข้อใด",
        "what is ",
        "which ",
        "list ",
        "name ",
    ),
}


def compute_distribution_metrics(
    counts: Counter[str],
    total_records: int,
    missing_count: int,
    min_sample_size: int,
    expected_categories: Optional[int] = None,
) -> Dict[str, Any]:
    """Computes explainable diversity & concentration metrics with small-sample protection."""
    classified_total = sum(counts.values())
    missing_rate = round(missing_count / total_records, 4) if total_records > 0 else 0.0
    unique_cats = len(counts)

    freq_dist = dict(sorted(counts.items(), key=lambda kv: (-kv[1], kv[0])))
    pct_dist = (
        {k: round((v / classified_total) * 100.0, 2) for k, v in freq_dist.items()}
        if classified_total > 0
        else {}
    )

    cov_ratio = (
        round(unique_cats / expected_categories, 4)
        if expected_categories and expected_categories > 0
        else None
    )

    if classified_total == 0:
        return {
            "classified_records": 0,
            "missing_coverage_rate": missing_rate,
            "unique_categories": 0,
            "category_coverage_ratio": cov_ratio,
            "frequency_distribution": freq_dist,
            "percentage_distribution": pct_dist,
            "shannon_entropy": None,
            "normalized_shannon_entropy": None,
            "simpson_diversity_index": None,
            "gini_concentration": None,
            "top_1_concentration": None,
            "top_3_concentration": None,
            "sample_adequacy": "UNCLASSIFIED",
            "sample_adequacy_note": "No classified records available for this dimension.",
        }

    sorted_vals = sorted(counts.values(), reverse=True)
    probs = [v / classified_total for v in sorted_vals]

    # Top-k concentration
    top_1 = round(sorted_vals[0] / classified_total, 4)
    top_3 = round(sum(sorted_vals[:3]) / classified_total, 4)

    if classified_total < min_sample_size:
        return {
            "classified_records": classified_total,
            "missing_coverage_rate": missing_rate,
            "unique_categories": unique_cats,
            "category_coverage_ratio": cov_ratio,
            "frequency_distribution": freq_dist,
            "percentage_distribution": pct_dist,
            "shannon_entropy": None,
            "normalized_shannon_entropy": None,
            "simpson_diversity_index": None,
            "gini_concentration": None,
            "top_1_concentration": top_1,
            "top_3_concentration": top_3,
            "sample_adequacy": "INSUFFICIENT_DATA",
            "sample_adequacy_note": (
                f"Classified sample size ({classified_total}) is below minimum threshold ({min_sample_size}); "
                f"entropy/Simpson/Gini omitted to avoid misleading small-sample scores."
            ),
        }

    # Shannon Entropy H = -sum(p_i * ln(p_i))
    shannon = -sum(p * math.log(p) for p in probs if p > 0.0)
    norm_shannon = (shannon / math.log(unique_cats)) if unique_cats > 1 else 0.0

    # Simpson Diversity Index D = 1 - sum(p_i^2)
    simpson = 1.0 - sum(p * p for p in probs)

    # Gini Concentration G = sum_i sum_j |c_i - c_j| / (2 * k * sum(c_i))
    if unique_cats > 1:
        asc_vals = sorted(counts.values())
        gini_num = sum((2 * (idx + 1) - unique_cats - 1) * val for idx, val in enumerate(asc_vals))
        gini = gini_num / (unique_cats * classified_total)
    else:
        gini = 1.0  # Single category = maximum concentration

    return {
        "classified_records": classified_total,
        "missing_coverage_rate": missing_rate,
        "unique_categories": unique_cats,
        "category_coverage_ratio": cov_ratio,
        "frequency_distribution": freq_dist,
        "percentage_distribution": pct_dist,
        "shannon_entropy": round(shannon, 4),
        "normalized_shannon_entropy": round(min(1.0, max(0.0, norm_shannon)), 4),
        "simpson_diversity_index": round(min(1.0, max(0.0, simpson)), 4),
        "gini_concentration": round(min(1.0, max(0.0, gini)), 4),
        "top_1_concentration": top_1,
        "top_3_concentration": top_3,
        "sample_adequacy": "ADEQUATE",
        "sample_adequacy_note": f"Evaluated on {classified_total} classified records (>= {min_sample_size} minimum).",
    }


def _classify_question_structure(text: str) -> Tuple[Optional[str], bool]:
    """Deterministically identifies linguistic structure pattern and multi-part flag.

    Returns (structure_label_or_None, is_multi_part). Never invents labels when cues are absent.
    """
    stripped = (text or "").strip()
    if not stripped:
        return None, False

    low = stripped.casefold()
    q_marks = stripped.count("?") + stripped.count("？")
    is_multi_part = (
        q_marks >= 2
        or ("และอธิบาย" in low and ("?" in stripped or "อย่างไร" in low))
        or (" and also " in low)
        or ("\n2." in stripped or "\n-" in stripped)
    )

    for label, cues in _STRUCTURE_CUES.items():
        if any(cue in low for cue in cues):
            return label, is_multi_part
    return None, is_multi_part


def _compute_connected_clusters(
    record_ids: Sequence[str],
    pairs: Sequence[SimilarityPairInput],
) -> Dict[str, Any]:
    """Union-Find connected components over Stage 3/4 similarity pairs (non-destructive)."""
    parent: Dict[str, str] = {rid: rid for rid in record_ids}

    def find(x: str) -> str:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: str, b: str) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            if ra < rb:
                parent[rb] = ra
            else:
                parent[ra] = rb

    valid_set = set(record_ids)
    signal_counts: Counter[str] = Counter()
    used_pairs = 0
    for p in pairs:
        if p.record_a_id in valid_set and p.record_b_id in valid_set and p.record_a_id != p.record_b_id:
            signal_counts[p.signal_type] += 1
            if p.signal_type in ("EXACT_DUPLICATE", "LEXICAL_SIMILARITY", "SEMANTIC_SIMILARITY"):
                union(p.record_a_id, p.record_b_id)
                used_pairs += 1

    clusters: Dict[str, List[str]] = defaultdict(list)
    for rid in record_ids:
        clusters[find(rid)].append(rid)

    cluster_sizes = sorted((len(members) for members in clusters.values()), reverse=True)
    singleton_clusters = sum(1 for sz in cluster_sizes if sz == 1)
    multi_record_clusters = sum(1 for sz in cluster_sizes if sz >= 2)
    records_in_multi_clusters = sum(sz for sz in cluster_sizes if sz >= 2)
    largest_cluster_size = cluster_sizes[0] if cluster_sizes else 0
    total = len(record_ids)

    return {
        "total_clusters": len(cluster_sizes),
        "singleton_clusters": singleton_clusters,
        "multi_record_clusters": multi_record_clusters,
        "records_in_multi_clusters": records_in_multi_clusters,
        "multi_cluster_record_share": round(records_in_multi_clusters / total, 4) if total > 0 else 0.0,
        "largest_cluster_size": largest_cluster_size,
        "largest_cluster_share": round(largest_cluster_size / total, 4) if total > 0 else 0.0,
        "signal_pair_counts": dict(signal_counts),
        "clustered_pair_edges": used_pairs,
        "cluster_size_histogram": dict(Counter(str(sz) for sz in cluster_sizes)),
    }


def _compute_reproducibility_hash(req: DiversityAnalysisRequest) -> str:
    payload = {
        "algorithm_version": DIVERSITY_ALGORITHM_VERSION,
        "config_version": DIVERSITY_CONFIG_VERSION,
        "track": req.track,
        "dataset_version_id": req.dataset_version_id,
        "config": req.config.model_dump(),
        "record_ids": sorted(r.record_id for r in req.records),
        "pair_keys": sorted(
            f"{min(p.record_a_id, p.record_b_id)}|{max(p.record_a_id, p.record_b_id)}|{p.signal_type}|{p.similarity_score:.4f}"
            for p in req.similarity_pairs
        ),
        "expected_competency_ids": sorted(set(req.expected_competency_ids)),
    }
    raw = json.dumps(payload, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


class DatasetDiversityAnalyzer:
    """Executes deterministic 8-dimension Dataset Diversity Analysis and Coverage Gap Detection."""

    @classmethod
    def analyze(cls, req: DiversityAnalysisRequest) -> DiversityAnalysisResponse:
        t0 = time.perf_counter()
        now_utc = datetime.now(timezone.utc).isoformat()
        cfg: DiversityConfig = req.config
        records = req.records
        n_total = len(records)
        repro_hash = _compute_reproducibility_hash(req)

        if n_total == 0:
            empty_dims = [
                DimensionMetricsResult(
                    dimension=dim,
                    status=DiversityAssessmentStatus.PENDING_AUTHENTIC_DATA_VALIDATION,
                    total_records=0,
                    classified_records=0,
                    missing_or_unclassified_records=0,
                    missing_coverage_rate=0.0,
                    unique_categories=0,
                    sample_adequacy_note="No authentic records available for evaluation.",
                )
                for dim in DiversityDimension
            ]
            return DiversityAnalysisResponse(
                algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                config_version=DIVERSITY_CONFIG_VERSION,
                track=req.track,
                dataset_version_id=req.dataset_version_id,
                assessment_status=DiversityAssessmentStatus.PENDING_AUTHENTIC_DATA_VALIDATION,
                total_records_evaluated=0,
                reproducibility_hash=repro_hash,
                elapsed_ms=round((time.perf_counter() - t0) * 1000.0, 2),
                assessed_at_utc=now_utc,
                dimensions=empty_dims,
                findings=[],
                metadata={
                    "authentic_data_available": False,
                    "synthetic_records_excluded": True,
                    "note": "Zero authentic records provided; real authentic-data validation remains pending.",
                },
            )

        findings: List[DiversityGapFinding] = []
        dimensions: List[DimensionMetricsResult] = []
        any_unverified_stage4 = False

        def build_dim(
            dim: DiversityDimension,
            counts: Counter[str],
            missing: int,
            expected_cats: Optional[int] = None,
            force_review: bool = False,
            details: Optional[Dict[str, Any]] = None,
        ) -> DimensionMetricsResult:
            m = compute_distribution_metrics(
                counts=counts,
                total_records=n_total,
                missing_count=missing,
                min_sample_size=cfg.min_sample_size,
                expected_categories=expected_cats,
            )
            if m["sample_adequacy"] == "UNCLASSIFIED":
                status = DiversityAssessmentStatus.UNCLASSIFIED
            elif m["sample_adequacy"] == "INSUFFICIENT_DATA":
                status = DiversityAssessmentStatus.INSUFFICIENT_DATA
            elif force_review or m["missing_coverage_rate"] >= cfg.missing_rate_warning_threshold:
                status = DiversityAssessmentStatus.REVIEW_REQUIRED
            else:
                status = DiversityAssessmentStatus.VERIFIED

            return DimensionMetricsResult(
                dimension=dim,
                status=status,
                total_records=n_total,
                classified_records=m["classified_records"],
                missing_or_unclassified_records=missing,
                missing_coverage_rate=m["missing_coverage_rate"],
                unique_categories=m["unique_categories"],
                expected_categories=expected_cats,
                category_coverage_ratio=m["category_coverage_ratio"],
                frequency_distribution=m["frequency_distribution"],
                percentage_distribution=m["percentage_distribution"],
                shannon_entropy=m["shannon_entropy"],
                normalized_shannon_entropy=m["normalized_shannon_entropy"],
                simpson_diversity_index=m["simpson_diversity_index"],
                gini_concentration=m["gini_concentration"],
                top_1_concentration=m["top_1_concentration"],
                top_3_concentration=m["top_3_concentration"],
                sample_adequacy_note=m["sample_adequacy_note"],
                details=details or {},
            )

        # ------------------------------------------------------------------
        # 3.1 Language Diversity
        # ------------------------------------------------------------------
        lang_counts: Counter[str] = Counter()
        lang_missing = 0
        for r in records:
            raw_lang = (r.original_language or "").strip().lower()
            if not raw_lang:
                lang_missing += 1
            elif raw_lang.startswith("th"):
                lang_counts["th"] += 1
            elif raw_lang.startswith("en"):
                lang_counts["en"] += 1
            elif raw_lang == "mixed":
                lang_counts["mixed"] += 1
            else:
                lang_counts[raw_lang] += 1

        lang_dim = build_dim(
            DiversityDimension.LANGUAGE_DIVERSITY,
            lang_counts,
            lang_missing,
            expected_cats=max(len(req.expected_languages), 1),
        )
        dimensions.append(lang_dim)

        missing_expected_langs = [l for l in req.expected_languages if lang_counts.get(l, 0) == 0]
        if missing_expected_langs:
            findings.append(
                DiversityGapFinding(
                    finding_code="LANG_MISSING_EXPECTED",
                    dimension=DiversityDimension.LANGUAGE_DIVERSITY,
                    finding_type=DiversityFindingType.MISSING_CATEGORY,
                    severity=DiversityFindingSeverity.HIGH,
                    affected_record_count=0,
                    relevant_taxonomy_ids=missing_expected_langs,
                    evidence_references={"observed_languages": dict(lang_counts)},
                    recommendation_authentic_only=(
                        f"จัดหาชุดข้อมูลแหล่งอ้างอิงจริง (Authentic Source) เพิ่มเติมในภาษาที่ยังขาดหาย: {', '.join(missing_expected_langs)} "
                        f"(ห้ามสร้างข้อมูลสังเคราะห์ทดแทน)"
                    ),
                    algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                )
            )
        if lang_dim.top_1_concentration and lang_dim.top_1_concentration >= cfg.overrepresentation_share_threshold and len(req.expected_languages) > 1:
            dominant_lang = max(lang_counts.items(), key=lambda kv: kv[1])[0]
            findings.append(
                DiversityGapFinding(
                    finding_code="LANG_IMBALANCE",
                    dimension=DiversityDimension.LANGUAGE_DIVERSITY,
                    finding_type=DiversityFindingType.LANGUAGE_IMBALANCE,
                    severity=DiversityFindingSeverity.MEDIUM,
                    affected_record_count=lang_counts[dominant_lang],
                    relevant_taxonomy_ids=[dominant_lang],
                    evidence_references={"top_1_share": lang_dim.top_1_concentration, "distribution": dict(lang_counts)},
                    recommendation_authentic_only=(
                        f"ภาษา '{dominant_lang}' มีสัดส่วนสูงถึง {lang_dim.top_1_concentration * 100:.1f}% "
                        f"ควรนำเข้าแหล่งข้อมูลจริงในภาษาอื่นเพิ่มเติมเพื่อลดความไม่สมดุล"
                    ),
                    algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                )
            )

        # ------------------------------------------------------------------
        # 3.2 Job and Industry Diversity
        # ------------------------------------------------------------------
        occ_counts: Counter[str] = Counter()
        ind_counts: Counter[str] = Counter()
        fam_counts: Counter[str] = Counter()
        job_missing = 0
        for r in records:
            occ_key = (r.occupation_id or r.occupation_name or "").strip()
            ind_key = (r.industry_id or r.industry_name or "").strip()
            fam_key = (r.job_family or "").strip()
            if occ_key:
                occ_counts[occ_key] += 1
            if ind_key:
                ind_counts[ind_key] += 1
            if fam_key:
                fam_counts[fam_key] += 1
            if not occ_key and not ind_key:
                job_missing += 1

        job_dim = build_dim(
            DiversityDimension.JOB_INDUSTRY_DIVERSITY,
            occ_counts,
            n_total - sum(occ_counts.values()),
            details={
                "industry_distribution": dict(ind_counts),
                "job_family_distribution": dict(fam_counts),
                "missing_both_occupation_and_industry": job_missing,
            },
        )
        dimensions.append(job_dim)

        if job_dim.missing_coverage_rate >= cfg.missing_rate_warning_threshold:
            findings.append(
                DiversityGapFinding(
                    finding_code="JOB_UNCLASSIFIED",
                    dimension=DiversityDimension.JOB_INDUSTRY_DIVERSITY,
                    finding_type=DiversityFindingType.UNCLASSIFIED_RECORDS,
                    severity=DiversityFindingSeverity.MEDIUM,
                    affected_record_count=job_dim.missing_or_unclassified_records,
                    evidence_references={"missing_rate": job_dim.missing_coverage_rate},
                    recommendation_authentic_only=(
                        "มีระเบียนที่ยังไม่มีรหัสอาชีพจากแหล่งข้อมูลต้นทาง ควรตรวจสอบ source taxonomy mapping โดยไม่คาดเดาเองด้วย LLM"
                    ),
                    algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                )
            )
        if job_dim.top_1_concentration and job_dim.top_1_concentration >= cfg.overrepresentation_share_threshold and occ_counts:
            top_occ, top_cnt = max(occ_counts.items(), key=lambda kv: kv[1])
            findings.append(
                DiversityGapFinding(
                    finding_code="JOB_OVERREPRESENTED",
                    dimension=DiversityDimension.JOB_INDUSTRY_DIVERSITY,
                    finding_type=DiversityFindingType.OVERREPRESENTED_CATEGORY,
                    severity=DiversityFindingSeverity.MEDIUM,
                    affected_record_count=top_cnt,
                    relevant_taxonomy_ids=[top_occ],
                    evidence_references={"top_1_share": job_dim.top_1_concentration},
                    recommendation_authentic_only=(
                        f"อาชีพ '{top_occ}' กระจุกตัวสูง ({job_dim.top_1_concentration * 100:.1f}%) "
                        f"ควรนำเข้ามาตรฐานอาชีพจริงจากสาขาอื่นเพิ่มเติม"
                    ),
                    algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                )
            )

        # ------------------------------------------------------------------
        # 3.3 Competency Diversity
        # ------------------------------------------------------------------
        comp_counts: Counter[str] = Counter()
        comp_missing = 0
        source_comp_records = 0
        derived_only_comp_records = 0
        for r in records:
            all_comps = list(dict.fromkeys(r.source_competency_ids + r.derived_competency_ids))
            if r.source_competency_ids:
                source_comp_records += 1
            elif r.derived_competency_ids:
                derived_only_comp_records += 1
            if not all_comps:
                comp_missing += 1
            else:
                for cid in all_comps:
                    comp_counts[cid] += 1

        expected_comp_set = set(req.expected_competency_ids)
        missing_comp_ids = sorted(expected_comp_set.difference(comp_counts.keys()))
        comp_dim = build_dim(
            DiversityDimension.COMPETENCY_DIVERSITY,
            comp_counts,
            comp_missing,
            expected_cats=len(expected_comp_set) if expected_comp_set else None,
            force_review=(derived_only_comp_records > 0),
            details={
                "records_with_source_competency_ids": source_comp_records,
                "records_with_derived_only_competencies": derived_only_comp_records,
                "missing_expected_competency_count": len(missing_comp_ids),
            },
        )
        dimensions.append(comp_dim)

        if missing_comp_ids:
            findings.append(
                DiversityGapFinding(
                    finding_code="COMPETENCY_TAXONOMY_GAP",
                    dimension=DiversityDimension.COMPETENCY_DIVERSITY,
                    finding_type=DiversityFindingType.COMPETENCY_GAP,
                    severity=DiversityFindingSeverity.HIGH if len(missing_comp_ids) >= max(1, len(expected_comp_set) // 2) else DiversityFindingSeverity.MEDIUM,
                    affected_record_count=0,
                    relevant_taxonomy_ids=missing_comp_ids[:25],
                    evidence_references={
                        "expected_count": len(expected_comp_set),
                        "covered_count": len(expected_comp_set) - len(missing_comp_ids),
                        "missing_count": len(missing_comp_ids),
                    },
                    recommendation_authentic_only=(
                        f"พบช่องว่างสมรรถนะใน Taxonomy จำนวน {len(missing_comp_ids)} รายการที่ยังไม่มีข้อมูลแหล่งอ้างอิงจริงรองรับ "
                        f"ควรจัดหาแหล่งข้อมูลมาตรฐานอาชีพที่ครอบคลุมสมรรถนะเหล่านี้"
                    ),
                    algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                )
            )

        # ------------------------------------------------------------------
        # 3.4 Question Intent Diversity (Stage 4 Integration)
        # ------------------------------------------------------------------
        intent_counts: Counter[str] = Counter()
        intent_missing_or_uncertain = 0
        unverified_intent_records = 0
        for r in records:
            raw_intent = (r.stage4_primary_intent or "").strip().upper()
            if not raw_intent or raw_intent == "UNCERTAIN_AMBIGUOUS" or r.stage4_intent_uncertain:
                intent_missing_or_uncertain += 1
            else:
                intent_counts[raw_intent] += 1
                if not r.stage4_intent_verified:
                    unverified_intent_records += 1

        if unverified_intent_records > 0:
            any_unverified_stage4 = True

        intent_dim = build_dim(
            DiversityDimension.QUESTION_INTENT_DIVERSITY,
            intent_counts,
            intent_missing_or_uncertain,
            expected_cats=len(_KNOWN_INTENTS),
            force_review=(unverified_intent_records > 0),
            details={
                "unverified_stage4_intent_records": unverified_intent_records,
                "uncertain_or_missing_intent_records": intent_missing_or_uncertain,
            },
        )
        dimensions.append(intent_dim)

        missing_intents = [ic for ic in _KNOWN_INTENTS if intent_counts.get(ic, 0) == 0]
        if missing_intents and sum(intent_counts.values()) > 0:
            findings.append(
                DiversityGapFinding(
                    finding_code="INTENT_COVERAGE_GAP",
                    dimension=DiversityDimension.QUESTION_INTENT_DIVERSITY,
                    finding_type=DiversityFindingType.INTENT_IMBALANCE,
                    severity=DiversityFindingSeverity.MEDIUM,
                    affected_record_count=0,
                    relevant_taxonomy_ids=missing_intents,
                    evidence_references={"observed_intents": dict(intent_counts)},
                    depends_on_unverified_stage4=(unverified_intent_records > 0),
                    recommendation_authentic_only=(
                        f"ยังขาดข้อมูลแหล่งอ้างอิงจริงในกลุ่มเจตนาการประเมิน: {', '.join(missing_intents)}"
                    ),
                    algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                )
            )

        # ------------------------------------------------------------------
        # 3.5 Question Structure Diversity
        # ------------------------------------------------------------------
        struct_counts: Counter[str] = Counter()
        struct_missing = 0
        multi_part_count = 0
        for r in records:
            s_label, is_multi = _classify_question_structure(r.original_text)
            if is_multi:
                multi_part_count += 1
            if s_label is None:
                struct_missing += 1
            else:
                struct_counts[s_label] += 1

        struct_dim = build_dim(
            DiversityDimension.QUESTION_STRUCTURE_DIVERSITY,
            struct_counts,
            struct_missing,
            expected_cats=len(_STRUCTURE_CUES),
            details={
                "multi_part_question_count": multi_part_count,
                "single_part_or_non_question_count": n_total - multi_part_count,
            },
        )
        dimensions.append(struct_dim)

        # ------------------------------------------------------------------
        # 3.6 Difficulty & Seniority Diversity (Explicit vs Derived vs Missing)
        # ------------------------------------------------------------------
        diff_sen_counts: Counter[str] = Counter()
        explicit_count = 0
        derived_count = 0
        diff_sen_missing = 0
        for r in records:
            exp_parts = [p for p in (r.explicit_difficulty, r.explicit_seniority) if p and p.strip()]
            der_parts = [p for p in (r.derived_difficulty, r.derived_seniority) if p and p.strip()]
            if exp_parts:
                explicit_count += 1
                diff_sen_counts[f"EXPLICIT:{'/'.join(exp_parts)}"] += 1
            elif der_parts:
                derived_count += 1
                diff_sen_counts[f"DERIVED:{'/'.join(der_parts)}"] += 1
            else:
                diff_sen_missing += 1

        diff_dim = build_dim(
            DiversityDimension.DIFFICULTY_SENIORITY_DIVERSITY,
            diff_sen_counts,
            diff_sen_missing,
            force_review=(derived_count > 0),
            details={
                "explicit_source_labeled_records": explicit_count,
                "derived_labeled_records": derived_count,
                "missing_classification_records": diff_sen_missing,
            },
        )
        dimensions.append(diff_dim)

        if diff_dim.missing_coverage_rate >= cfg.missing_rate_warning_threshold:
            findings.append(
                DiversityGapFinding(
                    finding_code="DIFFICULTY_SENIORITY_UNCLASSIFIED",
                    dimension=DiversityDimension.DIFFICULTY_SENIORITY_DIVERSITY,
                    finding_type=DiversityFindingType.UNCLASSIFIED_RECORDS,
                    severity=DiversityFindingSeverity.LOW if explicit_count > 0 else DiversityFindingSeverity.MEDIUM,
                    affected_record_count=diff_sen_missing,
                    evidence_references={
                        "explicit_count": explicit_count,
                        "derived_count": derived_count,
                        "missing_count": diff_sen_missing,
                    },
                    recommendation_authentic_only=(
                        "ระเบียนจำนวนมากไม่มีระดับความยาก/อาวุโสจากแหล่งข้อมูลต้นทาง ห้ามอนุมานระดับอาวุโสเองโดยไม่มีหลักฐานอ้างอิง"
                    ),
                    algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                )
            )

        # ------------------------------------------------------------------
        # 3.7 Source Diversity
        # ------------------------------------------------------------------
        source_counts: Counter[str] = Counter()
        source_langs: Dict[str, Counter[str]] = defaultdict(Counter)
        source_comps: Dict[str, Set[str]] = defaultdict(set)
        source_licenses: Dict[str, str] = {}
        for r in records:
            source_counts[r.source_id] += 1
            if r.original_language:
                source_langs[r.source_id][r.original_language.lower()] += 1
            for cid in r.source_competency_ids:
                source_comps[r.source_id].add(cid)
            if r.source_license:
                source_licenses[r.source_id] = r.source_license

        source_dim = build_dim(
            DiversityDimension.SOURCE_DIVERSITY,
            source_counts,
            missing=0,
            details={
                "language_distribution_per_source": {k: dict(v) for k, v in source_langs.items()},
                "unique_source_competencies_per_source": {k: len(v) for k, v in source_comps.items()},
                "source_licenses": source_licenses,
            },
        )
        dimensions.append(source_dim)

        if source_dim.top_1_concentration and source_dim.top_1_concentration >= cfg.source_concentration_threshold:
            top_src, top_src_cnt = max(source_counts.items(), key=lambda kv: kv[1])
            findings.append(
                DiversityGapFinding(
                    finding_code="SOURCE_HIGH_CONCENTRATION",
                    dimension=DiversityDimension.SOURCE_DIVERSITY,
                    finding_type=DiversityFindingType.SOURCE_CONCENTRATION,
                    severity=DiversityFindingSeverity.HIGH if len(source_counts) == 1 else DiversityFindingSeverity.MEDIUM,
                    affected_record_count=top_src_cnt,
                    relevant_taxonomy_ids=[top_src],
                    evidence_references={
                        "unique_sources": len(source_counts),
                        "top_1_source_share": source_dim.top_1_concentration,
                    },
                    recommendation_authentic_only=(
                        f"แหล่งข้อมูล '{top_src}' มีสัดส่วน {source_dim.top_1_concentration * 100:.1f}% ของชุดข้อมูล "
                        f"ควรนำเข้าแหล่งข้อมูลอ้างอิงจริงที่ได้รับอนุญาตเพิ่มเติมเพื่อกระจายความเสี่ยง"
                    ),
                    algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                )
            )

        # ------------------------------------------------------------------
        # 3.8 Semantic Diversity (Reusing Stage 3 & 4 Pairs, Non-Destructive)
        # ------------------------------------------------------------------
        cluster_info = _compute_connected_clusters(
            [r.record_id for r in records], req.similarity_pairs
        )
        cluster_counts = Counter(
            {
                "SINGLETON_UNIQUE_CONTEXT": cluster_info["singleton_clusters"],
                "MULTI_RECORD_SIMILAR_CLUSTER": cluster_info["records_in_multi_clusters"],
            }
        )
        # Remove zero entries so metrics remain clean
        cluster_counts = Counter({k: v for k, v in cluster_counts.items() if v > 0})
        sem_dim = build_dim(
            DiversityDimension.SEMANTIC_DIVERSITY,
            cluster_counts,
            missing=0,
            force_review=(cluster_info["multi_cluster_record_share"] >= cfg.semantic_cluster_concentration_threshold),
            details={
                **cluster_info,
                "note": "High similarity clusters indicate potential redundancy requiring human review, NOT confirmed duplication.",
            },
        )
        dimensions.append(sem_dim)

        if cluster_info["multi_cluster_record_share"] >= cfg.semantic_cluster_concentration_threshold:
            findings.append(
                DiversityGapFinding(
                    finding_code="SEMANTIC_CLUSTER_CONCENTRATION",
                    dimension=DiversityDimension.SEMANTIC_DIVERSITY,
                    finding_type=DiversityFindingType.SEMANTIC_CONCENTRATION,
                    severity=DiversityFindingSeverity.HIGH if cluster_info["multi_cluster_record_share"] >= 0.50 else DiversityFindingSeverity.MEDIUM,
                    affected_record_count=cluster_info["records_in_multi_clusters"],
                    evidence_references={
                        "multi_record_clusters": cluster_info["multi_record_clusters"],
                        "multi_cluster_record_share": cluster_info["multi_cluster_record_share"],
                        "largest_cluster_size": cluster_info["largest_cluster_size"],
                        "signal_pair_counts": cluster_info["signal_pair_counts"],
                    },
                    recommendation_authentic_only=(
                        f"พบระเบียน {cluster_info['records_in_multi_clusters']}/{n_total} รายการกระจุกตัวอยู่ในกลุ่มความคล้ายคลึง "
                        f"ควรให้ผู้ตรวจประเมินทบทวนและจัดหาข้อมูลอ้างอิงจริงที่มีบริบทหลากหลายขึ้น (ห้ามลบหรือรวมข้อมูลอัตโนมัติ)"
                    ),
                    algorithm_version=DIVERSITY_ALGORITHM_VERSION,
                )
            )

        # Overall assessment status (never auto-VERIFIED if small sample, findings exist, or Stage 4 unverified)
        if n_total < cfg.min_sample_size:
            overall_status = DiversityAssessmentStatus.INSUFFICIENT_DATA
        elif any_unverified_stage4 or len(findings) > 0:
            overall_status = DiversityAssessmentStatus.REVIEW_REQUIRED
        else:
            overall_status = DiversityAssessmentStatus.VERIFIED

        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        return DiversityAnalysisResponse(
            algorithm_version=DIVERSITY_ALGORITHM_VERSION,
            config_version=DIVERSITY_CONFIG_VERSION,
            track=req.track,
            dataset_version_id=req.dataset_version_id,
            assessment_status=overall_status,
            total_records_evaluated=n_total,
            reproducibility_hash=repro_hash,
            elapsed_ms=elapsed_ms,
            assessed_at_utc=now_utc,
            dimensions=dimensions,
            findings=findings,
            metadata={
                "authentic_data_available": True,
                "synthetic_records_excluded": True,
                "depends_on_unverified_stage4": any_unverified_stage4,
                "dimension_count": len(dimensions),
                "finding_count": len(findings),
                "single_opaque_score_omitted": True,
            },
        )
