"""Stage 4: Semantic Similarity Calculation & Separate Intent/Competency Analysis Engine.

Strictly separates:
- Semantic Similarity (cosine similarity over validated EmbeddingProvider vectors)
- Intent Analysis (purpose of question/record, explicitly supporting UNCERTAIN_AMBIGUOUS)
- Competency Analysis (grounded strictly in supplied taxonomy + preserved source_competency_ids)

NEVER merges semantic scores with Stage 3 lexical scores.
NEVER invents competency mappings or represents derived classifications as authentic source data.
"""

from __future__ import annotations

import math
import time
from collections import Counter
from datetime import datetime, timezone
from typing import Dict, List, Optional, Sequence, Set, Tuple

from src.schemas.semantic import (
    DetectedIntentPair,
    DetectedSemanticPair,
    IntentCategory,
    IntentCompetencyAnalysisRequest,
    IntentCompetencyAnalysisResponse,
    MatchedCompetencyEvidence,
    NormalizationMethod,
    RecordIntentCompetencyResult,
    SemanticRecordVector,
    SemanticSignalType,
    SemanticSimilarityRequest,
    SemanticSimilarityResponse,
    TaxonomyCompetencyRef,
)
from src.services.embedding_provider import normalize_embedding_vector
from src.services.language_config import (
    has_corrupt_control_chars,
    normalize_text_for_language_analysis,
)

SEMANTIC_ALGORITHM_VERSION = "sem-cos-1.0.0"
INTENT_COMPETENCY_ALGORITHM_VERSION = "intent-comp-1.0.0"
INTENT_PREPROCESSING_VERSION = "intent-prep-1.0.0"

# Bilingual (Thai + English) intent cue patterns — transparent, deterministic, auditable
_INTENT_CUES: Dict[IntentCategory, Tuple[str, ...]] = {
    IntentCategory.BEHAVIORAL_PAST_EXPERIENCE: (
        "เล่าประสบการณ์",
        "เหตุการณ์จริง",
        "เคยเผชิญ",
        "เคยรับมือ",
        "เคยแก้ไข",
        "ครั้งหนึ่ง",
        "ในโครงการล่าสุด",
        "star",
        "tell me about a time",
        "describe a time",
        "give an example of when",
        "in your previous role",
        "past experience",
        "walk me through a situation",
    ),
    IntentCategory.TECHNICAL_ARCHITECTURE: (
        "ออกแบบสถาปัตยกรรม",
        "สถาปัตยกรรมระบบ",
        "ฐานข้อมูล",
        "ไมโครเซอร์วิส",
        "โครงสร้างดัชนี",
        "ขยายระบบ",
        "ค่าความหน่วง",
        "ความพร้อมใช้งาน",
        "architecture",
        "microservices",
        "distributed system",
        "scalability",
        "database indexing",
        "query optimization",
        "fault-tolerant",
        "p99",
        "rest api",
        "kubernetes",
    ),
    IntentCategory.SITUATIONAL_DILEMMA: (
        "สมมติว่า",
        "หากเกิดเหตุการณ์",
        "หากคุณต้องตัดสินใจ",
        "ภาวะวิกฤต",
        "ข้อจำกัดขัดแย้ง",
        "ทางเลือกที่ขัดแย้ง",
        "what would you do if",
        "suppose that",
        "imagine you are",
        "hypothetically",
        "conflicting constraints",
        "competing priorities",
        "trade-off under pressure",
    ),
    IntentCategory.CONCEPTUAL_KNOWLEDGE: (
        "คืออะไร",
        "แตกต่างกันอย่างไร",
        "อธิบายหลักการ",
        "นิยามของ",
        "ความหมายของ",
        "ทฤษฎี",
        "what is the difference between",
        "explain the concept",
        "define ",
        "how does ",
        "theoretical",
        "fundamentals of",
    ),
    IntentCategory.PROCESS_EXECUTION: (
        "ขั้นตอนการ",
        "กระบวนการทำงาน",
        "แนวปฏิบัติมาตรฐาน",
        "วางแผนการดำเนินงาน",
        "วิธีตรวจสอบ",
        "คู่มือปฏิบัติงาน",
        "step-by-step",
        "standard operating procedure",
        "workflow",
        "checklist",
        "execution plan",
        "deployment pipeline",
        "audit procedure",
    ),
    IntentCategory.ETHICS_GOVERNANCE: (
        "จริยธรรม",
        "ธรรมาภิบาล",
        "ความโปร่งใส",
        "ข้อมูลส่วนบุคคล",
        "pdpa",
        "gdpr",
        "ผลประโยชน์ทับซ้อน",
        "ข้อบังคับ",
        "กฎหมาย",
        "ethical dilemma",
        "compliance",
        "governance",
        "data privacy",
        "conflict of interest",
        "regulatory",
        "whistleblow",
    ),
}


def _cosine_similarity(vec_a: Sequence[float], vec_b: Sequence[float]) -> float:
    dot = 0.0
    na = 0.0
    nb = 0.0
    for a, b in zip(vec_a, vec_b):
        dot += a * b
        na += a * a
        nb += b * b
    if na <= 0.0 or nb <= 0.0:
        return 0.0
    raw = dot / (math.sqrt(na) * math.sqrt(nb))
    return round(min(1.0, max(0.0, raw)), 4)


def _has_context_divergence(a: SemanticRecordVector, b: SemanticRecordVector) -> bool:
    for attr in ("domain_scope", "record_type", "competency"):
        va = (getattr(a, attr) or "").strip().lower()
        vb = (getattr(b, attr) or "").strip().lower()
        if va and vb and va != vb:
            return True
    return False


def _has_intent_divergence(a: SemanticRecordVector, b: SemanticRecordVector) -> bool:
    ia = (a.intent_category or "").strip().upper()
    ib = (b.intent_category or "").strip().upper()
    return bool(ia and ib and ia != ib)


class SemanticSimilarityService:
    """Computes cosine semantic similarity independently from embedding generation & lexical matching."""

    @classmethod
    def compute(cls, req: SemanticSimilarityRequest) -> SemanticSimilarityResponse:
        t0 = time.perf_counter()
        now_utc = datetime.now(timezone.utc).isoformat()
        records = req.records

        if not records:
            return SemanticSimilarityResponse(
                algorithm_version=SEMANTIC_ALGORITHM_VERSION,
                preprocessing_version=req.preprocessing_version,
                provider=req.provider,
                model_name=req.model_name,
                model_version=req.model_version,
                embedding_dimension=0,
                distance_metric=req.distance_metric,
                total_records=0,
                evaluated_pairs=0,
                semantic_similarity_count=0,
                review_required_count=0,
                elapsed_ms=0.0,
                detected_at_utc=now_utc,
                pairs=[],
            )

        dim = len(records[0].vector)
        norm_vectors: List[List[float]] = []
        for r in records:
            if len(r.vector) != dim:
                raise ValueError(
                    f"Incompatible embedding dimension for record '{r.record_id}': "
                    f"expected {dim}, got {len(r.vector)}. Mixing incompatible embedding models is forbidden."
                )
            norm_vectors.append(normalize_embedding_vector(r.vector, req.normalization_method))

        pairs: List[DetectedSemanticPair] = []
        evaluated = 0
        n = len(records)
        sem_thresh = req.thresholds.semantic_similarity_threshold
        rev_thresh = req.thresholds.review_required_threshold

        for i in range(n):
            for j in range(i + 1, n):
                evaluated += 1
                score = _cosine_similarity(norm_vectors[i], norm_vectors[j])
                if score < rev_thresh:
                    continue

                ra, rb = records[i], records[j]
                if ra.record_id <= rb.record_id:
                    first, second = ra, rb
                else:
                    first, second = rb, ra

                ctx_div = _has_context_divergence(first, second)
                intent_div = _has_intent_divergence(first, second)

                if score >= sem_thresh and not ctx_div and not intent_div:
                    signal = SemanticSignalType.SEMANTIC_SIMILARITY
                    explanation = (
                        f"ความคล้ายคลึงเชิงความหมายสูงผ่านเวกเตอร์จาก {req.provider}/{req.model_name} "
                        f"(cosine={score:.4f}); แยกจากคะแนน Lexical Similarity และไม่ลบ/รวมข้อมูลอัตโนมัติ"
                    )
                else:
                    signal = SemanticSignalType.REVIEW_REQUIRED
                    reasons = []
                    if intent_div:
                        reasons.append("เจตนาการประเมิน (intent) ต่างกัน")
                    if ctx_div:
                        reasons.append("บริบท/สมรรถนะ/ประเภทข้อมูลต่างกัน")
                    if score < sem_thresh:
                        reasons.append("คะแนนอยู่ในช่วงก้ำกึ่ง")
                    explanation = (
                        f"พบความคล้ายคลึงเชิงความหมาย (cosine={score:.4f}) แต่{' และ '.join(reasons)} "
                        f"จึงจัดเข้าสู่ REVIEW_REQUIRED ให้ผู้ตรวจประเมินพิจารณา"
                    )

                pairs.append(
                    DetectedSemanticPair(
                        record_a_id=first.record_id,
                        record_b_id=second.record_id,
                        signal_type=signal,
                        comparison_method="EMBEDDING_COSINE_SIMILARITY",
                        algorithm_version=SEMANTIC_ALGORITHM_VERSION,
                        preprocessing_version=req.preprocessing_version,
                        provider=req.provider,
                        model_name=req.model_name,
                        model_version=req.model_version,
                        distance_metric=req.distance_metric,
                        semantic_score=score,
                        context_divergence_detected=ctx_div,
                        intent_divergence_detected=intent_div,
                        cache_key_a=first.cache_key,
                        cache_key_b=second.cache_key,
                        explanation=explanation,
                    )
                )

        pairs.sort(
            key=lambda p: (
                0 if p.signal_type == SemanticSignalType.SEMANTIC_SIMILARITY else 1,
                -p.semantic_score,
                p.record_a_id,
                p.record_b_id,
            )
        )

        sem_count = sum(1 for p in pairs if p.signal_type == SemanticSignalType.SEMANTIC_SIMILARITY)
        rev_count = sum(1 for p in pairs if p.signal_type == SemanticSignalType.REVIEW_REQUIRED)
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        return SemanticSimilarityResponse(
            algorithm_version=SEMANTIC_ALGORITHM_VERSION,
            preprocessing_version=req.preprocessing_version,
            provider=req.provider,
            model_name=req.model_name,
            model_version=req.model_version,
            embedding_dimension=dim,
            distance_metric=req.distance_metric,
            total_records=n,
            evaluated_pairs=evaluated,
            semantic_similarity_count=sem_count,
            review_required_count=rev_count,
            elapsed_ms=elapsed_ms,
            detected_at_utc=now_utc,
            pairs=pairs,
        )


class IntentAndCompetencyAnalyzer:
    """Separately analyzes evaluation intent & taxonomy-grounded competencies (always derived, never authentic)."""

    @classmethod
    def _classify_intent(cls, norm_lower: str) -> Tuple[IntentCategory, List[IntentCategory], float, bool, List[str]]:
        matched_by_intent: Dict[IntentCategory, List[str]] = {}
        for intent_cat, cues in _INTENT_CUES.items():
            hits = [cue for cue in cues if cue in norm_lower]
            if hits:
                matched_by_intent[intent_cat] = hits

        if not matched_by_intent:
            return (
                IntentCategory.UNCERTAIN_AMBIGUOUS,
                [],
                0.0,
                True,
                [],
            )

        ranked = sorted(
            matched_by_intent.items(),
            key=lambda kv: (-len(kv[1]), kv[0].value),
        )
        top_intent, top_cues = ranked[0]
        total_hits = sum(len(v) for v in matched_by_intent.values())
        confidence = round(min(0.98, (len(top_cues) / max(total_hits, 1)) * 0.75 + min(0.23, len(top_cues) * 0.08)), 4)

        secondary = [cat for cat, _ in ranked[1:3]]
        is_ambiguous = False
        if len(ranked) >= 2:
            second_hits = len(ranked[1][1])
            if second_hits == len(top_cues):
                is_ambiguous = True
            elif (len(top_cues) - second_hits) / max(total_hits, 1) < 0.15:
                is_ambiguous = True

        if confidence < 0.50:
            is_ambiguous = True

        return top_intent, secondary, confidence, is_ambiguous, top_cues[:8]

    @classmethod
    def _match_taxonomy_competencies(
        cls,
        norm_lower: str,
        taxonomy: Sequence[TaxonomyCompetencyRef],
    ) -> List[MatchedCompetencyEvidence]:
        matches: List[MatchedCompetencyEvidence] = []
        for comp in taxonomy:
            candidate_terms: List[str] = [comp.name.strip().lower()]
            if comp.name_th and comp.name_th.strip():
                candidate_terms.append(comp.name_th.strip().lower())
            for kw in comp.keywords:
                if kw and kw.strip():
                    candidate_terms.append(kw.strip().lower())

            # Deduplicate while preserving order; require >= 2 chars to avoid spurious single-char hits
            unique_terms = [t for t in dict.fromkeys(candidate_terms) if len(t) >= 2]
            hits = [t for t in unique_terms if t in norm_lower]
            if not hits:
                continue

            # Weight exact name/name_th match higher than keyword-only match
            exact_name_hit = comp.name.strip().lower() in hits or (
                bool(comp.name_th) and comp.name_th.strip().lower() in hits
            )
            conf = round(
                min(0.95, (0.70 if exact_name_hit else 0.45) + min(0.25, 0.10 * len(hits))),
                4,
            )
            matches.append(
                MatchedCompetencyEvidence(
                    competency_id=comp.competency_id,
                    competency_name=comp.name,
                    match_confidence=conf,
                    matched_cues=hits[:6],
                    is_derived_mapping=True,
                )
            )

        matches.sort(key=lambda m: (-m.match_confidence, m.competency_id))
        return matches[:10]

    @classmethod
    def analyze(cls, req: IntentCompetencyAnalysisRequest) -> IntentCompetencyAnalysisResponse:
        t0 = time.perf_counter()
        now_utc = datetime.now(timezone.utc).isoformat()

        record_results: List[RecordIntentCompetencyResult] = []
        intent_dist: Counter[str] = Counter()
        uncertain_count = 0
        skipped_count = 0

        valid_entries: List[Tuple[RecordIntentCompetencyResult, Set[str]]] = []

        for rec in req.records:
            preserved_source_ids = list(dict.fromkeys([s.strip() for s in rec.source_competency_ids if s and s.strip()]))

            if rec.text is None or has_corrupt_control_chars(rec.text):
                skipped_count += 1
                uncertain_count += 1
                intent_dist[IntentCategory.UNCERTAIN_AMBIGUOUS.value] += 1
                record_results.append(
                    RecordIntentCompetencyResult(
                        record_id=rec.record_id,
                        is_authentic_source=False,
                        primary_intent=IntentCategory.UNCERTAIN_AMBIGUOUS,
                        intent_confidence=0.0,
                        is_uncertain_or_ambiguous=True,
                        source_competency_ids=preserved_source_ids,
                        matched_competencies=[],
                        is_empty_or_malformed=True,
                        malformed_reason="MALFORMED_CONTROL_CHARACTERS",
                        explanation="ตรวจพบอักขระควบคุมเสียหาย ไม่สามารถวิเคราะห์เจตนาหรือสมรรถนะได้",
                    )
                )
                continue

            norm, _ = normalize_text_for_language_analysis(rec.text)
            stripped = norm.strip()
            if not stripped:
                skipped_count += 1
                uncertain_count += 1
                intent_dist[IntentCategory.UNCERTAIN_AMBIGUOUS.value] += 1
                record_results.append(
                    RecordIntentCompetencyResult(
                        record_id=rec.record_id,
                        is_authentic_source=False,
                        primary_intent=IntentCategory.UNCERTAIN_AMBIGUOUS,
                        intent_confidence=0.0,
                        is_uncertain_or_ambiguous=True,
                        source_competency_ids=preserved_source_ids,
                        matched_competencies=[],
                        is_empty_or_malformed=True,
                        malformed_reason="EMPTY_CONTENT",
                        explanation="ข้อความว่างเปล่า ไม่สามารถวิเคราะห์เจตนาหรือสมรรถนะได้",
                    )
                )
                continue

            norm_lower = stripped.casefold()
            primary_intent, secondary_intents, conf, is_ambig, cues = cls._classify_intent(norm_lower)
            comp_matches = cls._match_taxonomy_competencies(norm_lower, req.taxonomy_competencies)

            if is_ambig:
                uncertain_count += 1
            intent_dist[primary_intent.value] += 1

            explanation = (
                f"จำแนกเจตนาเชิงอนุพันธ์เป็น {primary_intent.value} (confidence={conf:.2f}, ambiguous={is_ambig}) "
                f"พบสมรรถนะที่เชื่อมโยงกับ Taxonomy {len(comp_matches)} รายการ และคงรหัสต้นทาง {len(preserved_source_ids)} รายการ"
            )
            res_obj = RecordIntentCompetencyResult(
                record_id=rec.record_id,
                is_authentic_source=False,
                primary_intent=primary_intent,
                secondary_intents=secondary_intents,
                intent_confidence=conf,
                is_uncertain_or_ambiguous=is_ambig,
                intent_evidence_cues=cues,
                source_competency_ids=preserved_source_ids,
                matched_competencies=comp_matches,
                is_empty_or_malformed=False,
                malformed_reason=None,
                explanation=explanation,
            )
            record_results.append(res_obj)

            matched_id_set = {m.competency_id for m in comp_matches}
            comp_id_set = matched_id_set if matched_id_set else set(preserved_source_ids)
            valid_entries.append((res_obj, comp_id_set))

        # Pairwise intent vs competency comparison (strictly separate from semantic & lexical similarity)
        intent_pairs: List[DetectedIntentPair] = []
        if req.compute_pairwise_intent_similarity and len(valid_entries) >= 2:
            for i in range(len(valid_entries)):
                ra, comps_a = valid_entries[i]
                if ra.primary_intent == IntentCategory.UNCERTAIN_AMBIGUOUS:
                    continue
                for j in range(i + 1, len(valid_entries)):
                    rb, comps_b = valid_entries[j]
                    if rb.primary_intent == IntentCategory.UNCERTAIN_AMBIGUOUS:
                        continue

                    same_intent = ra.primary_intent == rb.primary_intent
                    # Intent similarity score: primary match + secondary overlap
                    set_ia = {ra.primary_intent, *ra.secondary_intents}
                    set_ib = {rb.primary_intent, *rb.secondary_intents}
                    intent_jac = len(set_ia & set_ib) / max(len(set_ia | set_ib), 1)
                    intent_score = round(
                        min(1.0, (0.75 if same_intent else 0.0) + 0.25 * intent_jac),
                        4,
                    )

                    if comps_a and comps_b:
                        comp_overlap = round(len(comps_a & comps_b) / len(comps_a | comps_b), 4)
                    else:
                        comp_overlap = 0.0
                    same_comp = comp_overlap >= 0.50

                    if intent_score < req.min_intent_pair_score:
                        continue

                    if same_intent and same_comp:
                        rel_label = "SAME_INTENT_SAME_COMPETENCY"
                    elif same_intent and not same_comp:
                        rel_label = "SAME_INTENT_DIFFERENT_COMPETENCY"
                    elif not same_intent and same_comp:
                        rel_label = "DIFFERENT_INTENT_SAME_COMPETENCY"
                    else:
                        rel_label = "DIFFERENT_INTENT_DIFFERENT_COMPETENCY"

                    first_id, second_id = (
                        (ra.record_id, rb.record_id)
                        if ra.record_id <= rb.record_id
                        else (rb.record_id, ra.record_id)
                    )
                    intent_pairs.append(
                        DetectedIntentPair(
                            record_a_id=first_id,
                            record_b_id=second_id,
                            primary_intent_a=ra.primary_intent,
                            primary_intent_b=rb.primary_intent,
                            intent_similarity_score=intent_score,
                            competency_overlap_score=comp_overlap,
                            same_intent=same_intent,
                            same_competency=same_comp,
                            relationship_label=rel_label,
                            explanation=(
                                f"ความสัมพันธ์เชิงเจตนาและสมรรถนะ: {rel_label} "
                                f"(intent_score={intent_score:.2f}, competency_overlap={comp_overlap:.2f}); "
                                f"แยกออกจากการประเมิน Semantic และ Lexical Similarity"
                            ),
                        )
                    )

        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        return IntentCompetencyAnalysisResponse(
            algorithm_version=INTENT_COMPETENCY_ALGORITHM_VERSION,
            preprocessing_version=INTENT_PREPROCESSING_VERSION,
            total_records=len(req.records),
            uncertain_or_ambiguous_count=uncertain_count,
            skipped_empty_or_malformed=skipped_count,
            intent_distribution=dict(intent_dist),
            elapsed_ms=elapsed_ms,
            analyzed_at_utc=now_utc,
            records=record_results,
            intent_pairs=intent_pairs,
            metadata={
                "is_derived_classification": True,
                "is_authentic_source": False,
                "invents_unsupported_competencies": False,
            },
        )
