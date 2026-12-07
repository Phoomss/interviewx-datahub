"""Stage 3: Deterministic Exact Duplicate, Thai/English Lexical Similarity & MinHash LSH Engine.

Strictly separates:
- EXACT_DUPLICATE (canonical Unicode + whitespace + punctuation + casefold SHA-256)
- LEXICAL_SIMILARITY (Thai TCC character n-grams + English word/bigram shingles + IDF cosine)
- REVIEW_REQUIRED (borderline lexical band or divergent competency/context metadata)

NEVER claims SEMANTIC_SIMILARITY (reserved for Stage 4 validated embedding providers).
NEVER mutates or overwrites original source text.
"""

from __future__ import annotations

import hashlib
import math
import random
import re
import time
import unicodedata
from collections import Counter, defaultdict
from datetime import datetime, timezone
from typing import Dict, List, Optional, Sequence, Set, Tuple

from src.schemas.similarity import (
    CandidateBlockingStats,
    DetectedSimilarityPair,
    ExactFingerprintResult,
    MinHashLshConfig,
    RecallEvaluationMetrics,
    SimilarityDetectionRequest,
    SimilarityDetectionResponse,
    SimilarityInputRecord,
    SimilaritySignalType,
    SkippedMalformedRecord,
)
from src.services.language_config import (
    has_corrupt_control_chars,
    normalize_text_for_language_analysis,
)

FINGERPRINT_VERSION = "dup-fp-1.0.0"
PREPROCESSING_VERSION = "lex-prep-1.0.0"
ALGORITHM_VERSION = "dup-lex-1.0.0"

# 61-bit Mersenne prime for deterministic universal hashing in MinHash
_MERSENNE_PRIME = (1 << 61) - 1
_MAX_HASH = _MERSENNE_PRIME - 1

_WHITESPACE_RE = re.compile(r"\s+")
_THAI_RUN_RE = re.compile(r"[\u0E00-\u0E7F]+")
_LATIN_TOKEN_RE = re.compile(r"[a-z0-9][a-z0-9._+-]*")

# Thai combining/attached marks (above/below vowels, Sara Am, tone marks, thanthakhat)
_THAI_COMBINING_MARKS = frozenset(
    [
        "\u0E31",
        "\u0E33",
        "\u0E34",
        "\u0E35",
        "\u0E36",
        "\u0E37",
        "\u0E38",
        "\u0E39",
        "\u0E3A",
        "\u0E47",
        "\u0E48",
        "\u0E49",
        "\u0E4A",
        "\u0E4B",
        "\u0E4C",
        "\u0E4D",
        "\u0E4E",
    ]
)

# High-frequency English stopwords excluded from unigram IDF features (preserved in bigrams)
_EN_STOPWORDS = frozenset(
    {
        "a",
        "an",
        "and",
        "are",
        "as",
        "at",
        "be",
        "by",
        "for",
        "from",
        "has",
        "have",
        "how",
        "in",
        "is",
        "it",
        "of",
        "on",
        "or",
        "that",
        "the",
        "their",
        "this",
        "to",
        "was",
        "were",
        "what",
        "when",
        "where",
        "which",
        "who",
        "will",
        "with",
        "would",
        "you",
        "your",
    }
)


def canonicalize_text_for_exact_fingerprint(text: str) -> str:
    """Non-destructively produces canonical text for exact duplicate SHA-256 fingerprinting.

    Steps:
    1. Unicode NFC + decomposed Thai Sara Am (\u0e4d\u0e32 -> \u0e33) + zero-width stripping
    2. Strip Unicode punctuation & symbol characters (categories P* and S*) to space
    3. Casefold Latin/English characters (Thai unaffected)
    4. Collapse consecutive whitespace to a single ASCII space and strip ends
    """
    norm_text, _ = normalize_text_for_language_analysis(text)
    cleaned_chars: List[str] = []
    for ch in norm_text:
        cat = unicodedata.category(ch)
        if cat[0] in ("P", "S"):
            cleaned_chars.append(" ")
        else:
            cleaned_chars.append(ch)
    joined = "".join(cleaned_chars).casefold()
    return _WHITESPACE_RE.sub(" ", joined).strip()


def compute_exact_fingerprint(
    record_id: str, text: str, min_canonical_chars: int = 8
) -> ExactFingerprintResult:
    raw_bytes = (text or "").encode("utf-8", errors="replace")
    raw_sha256 = hashlib.sha256(raw_bytes).hexdigest()

    if text is None or has_corrupt_control_chars(text):
        return ExactFingerprintResult(
            record_id=record_id,
            raw_text_sha256=raw_sha256,
            canonical_text_sha256="",
            canonical_char_length=0,
            is_empty_or_malformed=True,
            malformed_reason="MALFORMED_CONTROL_CHARACTERS",
            fingerprint_version=FINGERPRINT_VERSION,
        )

    canonical = canonicalize_text_for_exact_fingerprint(text)
    if not canonical:
        return ExactFingerprintResult(
            record_id=record_id,
            raw_text_sha256=raw_sha256,
            canonical_text_sha256="",
            canonical_char_length=0,
            is_empty_or_malformed=True,
            malformed_reason="EMPTY_CONTENT",
            fingerprint_version=FINGERPRINT_VERSION,
        )

    if len(canonical) < min_canonical_chars:
        return ExactFingerprintResult(
            record_id=record_id,
            raw_text_sha256=raw_sha256,
            canonical_text_sha256=hashlib.sha256(canonical.encode("utf-8")).hexdigest(),
            canonical_char_length=len(canonical),
            is_empty_or_malformed=True,
            malformed_reason="TOO_SHORT_CANONICAL_TEXT",
            fingerprint_version=FINGERPRINT_VERSION,
        )

    canonical_sha256 = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
    return ExactFingerprintResult(
        record_id=record_id,
        raw_text_sha256=raw_sha256,
        canonical_text_sha256=canonical_sha256,
        canonical_char_length=len(canonical),
        is_empty_or_malformed=False,
        malformed_reason=None,
        fingerprint_version=FINGERPRINT_VERSION,
    )


def segment_thai_character_clusters(thai_text: str) -> List[str]:
    """Deterministic Thai Character Cluster (TCC-inspired) grouping.

    Keeps Thai base consonants attached to their combining vowels, tone marks, and
    thanthakhat so character n-grams never split diacritics across shingles.
    """
    clusters: List[str] = []
    for ch in thai_text:
        if ch in _THAI_COMBINING_MARKS and clusters:
            clusters[-1] += ch
        else:
            clusters.append(ch)
    return clusters


def extract_lexical_features(canonical_text: str) -> Counter[str]:
    """Extracts reproducible Thai TCC n-grams + English word/bigram/subword features."""
    counts: Counter[str] = Counter()

    # 1. Thai script processing: join contiguous Thai runs (robust to Thai spacing differences)
    thai_runs = _THAI_RUN_RE.findall(canonical_text)
    if thai_runs:
        compact_thai = "".join(thai_runs)
        clusters = segment_thai_character_clusters(compact_thai)
        n_clusters = len(clusters)
        if n_clusters >= 3:
            for i in range(n_clusters - 2):
                counts["th3:" + "".join(clusters[i : i + 3])] += 1
        if n_clusters >= 4:
            for i in range(n_clusters - 3):
                counts["th4:" + "".join(clusters[i : i + 4])] += 1
        elif n_clusters > 0 and n_clusters < 3:
            counts["th_short:" + compact_thai] += 1

    # 2. English / Latin / technical token processing
    en_tokens = _LATIN_TOKEN_RE.findall(canonical_text)
    if en_tokens:
        for tok in en_tokens:
            if tok not in _EN_STOPWORDS and len(tok) >= 2:
                counts[f"en1:{tok}"] += 1
                # Character 4-grams on longer content words capture inflectional near-duplicates
                if len(tok) >= 6:
                    for i in range(len(tok) - 3):
                        counts[f"enc4:{tok[i : i + 4]}"] += 1
        for i in range(len(en_tokens) - 1):
            w1, w2 = en_tokens[i], en_tokens[i + 1]
            if not (w1 in _EN_STOPWORDS and w2 in _EN_STOPWORDS):
                counts[f"en2:{w1}_{w2}"] += 1

    return counts


def _hash_feature_64(feature: str) -> int:
    digest = hashlib.blake2b(feature.encode("utf-8"), digest_size=8).digest()
    return int.from_bytes(digest, "big") % _MERSENNE_PRIME


class DeterministicMinHashLsh:
    """Reproducible MinHash LSH candidate blocker with configurable seed & band geometry."""

    def __init__(self, config: MinHashLshConfig) -> None:
        self.config = config
        rng = random.Random(config.seed)
        self._a: List[int] = [rng.randint(1, _MAX_HASH) for _ in range(config.num_perm)]
        self._b: List[int] = [rng.randint(0, _MAX_HASH) for _ in range(config.num_perm)]

    def compute_signature(self, feature_set: Set[str]) -> Tuple[int, ...]:
        if not feature_set:
            return tuple([_MAX_HASH] * self.config.num_perm)

        hashed_features = [_hash_feature_64(f) for f in feature_set]
        sig: List[int] = []
        p = _MERSENNE_PRIME
        for a_i, b_i in zip(self._a, self._b):
            min_v = _MAX_HASH
            for h in hashed_features:
                val = (a_i * h + b_i) % p
                if val < min_v:
                    min_v = val
            sig.append(min_v)
        return tuple(sig)

    def generate_candidates(
        self, signatures: Sequence[Tuple[int, ...]]
    ) -> Set[Tuple[int, int]]:
        buckets: Dict[Tuple[int, Tuple[int, ...]], List[int]] = defaultdict(list)
        r = self.config.rows_per_band
        for idx, sig in enumerate(signatures):
            for band_idx in range(self.config.bands):
                start = band_idx * r
                band_slice = sig[start : start + r]
                buckets[(band_idx, band_slice)].append(idx)

        candidates: Set[Tuple[int, int]] = set()
        for members in buckets.values():
            if len(members) < 2:
                continue
            for i in range(len(members)):
                idx_a = members[i]
                for j in range(i + 1, len(members)):
                    idx_b = members[j]
                    if idx_a < idx_b:
                        candidates.add((idx_a, idx_b))
                    else:
                        candidates.add((idx_b, idx_a))
        return candidates


def _jaccard_similarity(set_a: Set[str], set_b: Set[str]) -> float:
    if not set_a or not set_b:
        return 0.0
    inter = len(set_a.intersection(set_b))
    union = len(set_a) + len(set_b) - inter
    return round(inter / union, 4) if union > 0 else 0.0


def _tfidf_cosine_similarity(
    vec_a: Dict[str, float],
    norm_a: float,
    vec_b: Dict[str, float],
    norm_b: float,
) -> float:
    if norm_a <= 0.0 or norm_b <= 0.0:
        return 0.0
    if len(vec_a) > len(vec_b):
        vec_a, vec_b = vec_b, vec_a
    dot = 0.0
    for k, va in vec_a.items():
        vb = vec_b.get(k)
        if vb is not None:
            dot += va * vb
    return round(min(1.0, max(0.0, dot / (norm_a * norm_b))), 4)


def _has_context_divergence(
    rec_a: SimilarityInputRecord, rec_b: SimilarityInputRecord
) -> bool:
    for attr in ("domain_scope", "record_type", "competency"):
        va = (getattr(rec_a, attr) or "").strip().lower()
        vb = (getattr(rec_b, attr) or "").strip().lower()
        if va and vb and va != vb:
            return True
    return False


class ExactAndLexicalSimilarityService:
    """Orchestrates Stage 3 exact duplicate and lexical similarity detection."""

    @classmethod
    def detect(cls, req: SimilarityDetectionRequest) -> SimilarityDetectionResponse:
        t0 = time.perf_counter()
        now_utc = datetime.now(timezone.utc).isoformat()
        thresholds = req.thresholds

        fingerprints: List[ExactFingerprintResult] = []
        skipped: List[SkippedMalformedRecord] = []
        valid_records: List[SimilarityInputRecord] = []
        valid_canonicals: List[str] = []
        valid_fp_by_idx: List[ExactFingerprintResult] = []

        for rec in req.records:
            fp = compute_exact_fingerprint(
                record_id=rec.record_id,
                text=rec.text,
                min_canonical_chars=thresholds.min_canonical_chars,
            )
            fingerprints.append(fp)
            if fp.is_empty_or_malformed:
                skipped.append(
                    SkippedMalformedRecord(
                        record_id=rec.record_id,
                        reason_code=fp.malformed_reason or "MALFORMED_RECORD",
                    )
                )
            else:
                valid_records.append(rec)
                valid_canonicals.append(canonicalize_text_for_exact_fingerprint(rec.text))
                valid_fp_by_idx.append(fp)

        n_valid = len(valid_records)
        naive_pairs = (n_valid * (n_valid - 1)) // 2

        # 1. Exact duplicate grouping by canonical_text_sha256 (O(N))
        fp_groups: Dict[str, List[int]] = defaultdict(list)
        for idx, fp in enumerate(valid_fp_by_idx):
            fp_groups[fp.canonical_text_sha256].append(idx)

        exact_pair_keys: Set[Tuple[int, int]] = set()
        detected_pairs: List[DetectedSimilarityPair] = []

        for canonical_hash, idxs in fp_groups.items():
            if len(idxs) < 2:
                continue
            for i in range(len(idxs)):
                for j in range(i + 1, len(idxs)):
                    ia, ib = idxs[i], idxs[j]
                    pair_key = (ia, ib) if ia < ib else (ib, ia)
                    exact_pair_keys.add(pair_key)
                    ra, rb = valid_records[pair_key[0]], valid_records[pair_key[1]]
                    rec_a_id, rec_b_id = (
                        (ra.record_id, rb.record_id)
                        if ra.record_id < rb.record_id
                        else (rb.record_id, ra.record_id)
                    )
                    context_div = _has_context_divergence(ra, rb)
                    detected_pairs.append(
                        DetectedSimilarityPair(
                            record_a_id=rec_a_id,
                            record_b_id=rec_b_id,
                            signal_type=SimilaritySignalType.EXACT_DUPLICATE,
                            comparison_method="EXACT_CANONICAL_SHA256",
                            algorithm_version=ALGORITHM_VERSION,
                            preprocessing_version=PREPROCESSING_VERSION,
                            fingerprint_version=FINGERPRINT_VERSION,
                            similarity_score=1.0,
                            jaccard_score=1.0,
                            tfidf_cosine_score=1.0,
                            context_divergence_detected=context_div,
                            shared_feature_samples=[f"sha256:{canonical_hash[:16]}"],
                            explanation=(
                                "ข้อความหลังการปรับมาตรฐาน Unicode/ช่องว่าง/เครื่องหมายวรรคตอนเหมือนกันทุกประการ "
                                "(Exact canonical SHA-256 match); ต้นฉบับไม่ได้ถูกแก้ไข"
                            ),
                        )
                    )

        # 2. Lexical feature extraction (Thai TCC 3/4-grams + English tokens/bigrams/subwords)
        feature_counters: List[Counter[str]] = [
            extract_lexical_features(c_txt) for c_txt in valid_canonicals
        ]
        feature_sets: List[Set[str]] = [set(c.keys()) for c in feature_counters]

        # Compute corpus IDF weights for TF-IDF cosine similarity
        doc_freq: Counter[str] = Counter()
        for fset in feature_sets:
            for feat in fset:
                doc_freq[feat] += 1

        tfidf_vecs: List[Dict[str, float]] = []
        tfidf_norms: List[float] = []
        for counter in feature_counters:
            vec: Dict[str, float] = {}
            sq_sum = 0.0
            for feat, tf in counter.items():
                idf = math.log((n_valid + 1.0) / (doc_freq[feat] + 1.0)) + 1.0
                w = (1.0 + math.log(tf)) * idf
                vec[feat] = w
                sq_sum += w * w
            tfidf_vecs.append(vec)
            tfidf_norms.append(math.sqrt(sq_sum))

        # 3. MinHash LSH candidate blocking (avoids O(N^2) pairwise evaluation)
        lsh = DeterministicMinHashLsh(req.lsh_config)
        signatures = [lsh.compute_signature(fset) for fset in feature_sets]
        raw_candidates = lsh.generate_candidates(signatures)
        lsh_candidates = raw_candidates.difference(exact_pair_keys)

        def score_lexical_pair(ia: int, ib: int) -> Tuple[float, float, float]:
            jac = _jaccard_similarity(feature_sets[ia], feature_sets[ib])
            cos = _tfidf_cosine_similarity(
                tfidf_vecs[ia], tfidf_norms[ia], tfidf_vecs[ib], tfidf_norms[ib]
            )
            blended = round(0.50 * jac + 0.50 * cos, 4)
            return blended, jac, cos

        lsh_recovered_lexical_keys: Set[Tuple[int, int]] = set()
        for ia, ib in sorted(lsh_candidates):
            blended, jac, cos = score_lexical_pair(ia, ib)
            if blended < thresholds.review_required_threshold:
                continue

            lsh_recovered_lexical_keys.add((ia, ib))
            ra, rb = valid_records[ia], valid_records[ib]
            rec_a_id, rec_b_id = (
                (ra.record_id, rb.record_id)
                if ra.record_id < rb.record_id
                else (rb.record_id, ra.record_id)
            )
            context_div = _has_context_divergence(ra, rb)

            if blended >= thresholds.lexical_similarity_threshold and not context_div:
                signal = SimilaritySignalType.LEXICAL_SIMILARITY
                explanation = (
                    f"พบความคล้ายคลึงเชิงคำศัพท์สูง (score={blended:.2f}, jaccard={jac:.2f}, tfidf_cosine={cos:.2f}) "
                    f"ผ่าน MinHash LSH; ต้องให้ผู้ตรวจประเมินตรวจสอบก่อนดำเนินการใดๆ"
                )
            else:
                signal = SimilaritySignalType.REVIEW_REQUIRED
                if context_div:
                    explanation = (
                        f"พบความคล้ายคลึงเชิงคำศัพท์ (score={blended:.2f}) แต่บริบท/สมรรถนะ/ประเภทข้อมูลต่างกัน "
                        f"จึงจัดอยู่ในกลุ่ม REVIEW_REQUIRED เพื่อป้องกัน False Positive"
                    )
                else:
                    explanation = (
                        f"พบความคล้ายคลึงเชิงคำศัพท์ระดับก้ำกึ่ง (score={blended:.2f}, jaccard={jac:.2f}, tfidf_cosine={cos:.2f}) "
                        f"ต้องให้มนุษย์ตรวจสอบเพิ่มเติม"
                    )

            shared_feats = sorted(feature_sets[ia].intersection(feature_sets[ib]))[:8]
            detected_pairs.append(
                DetectedSimilarityPair(
                    record_a_id=rec_a_id,
                    record_b_id=rec_b_id,
                    signal_type=signal,
                    comparison_method="MINHASH_LSH_LEXICAL_HYBRID",
                    algorithm_version=ALGORITHM_VERSION,
                    preprocessing_version=PREPROCESSING_VERSION,
                    fingerprint_version=FINGERPRINT_VERSION,
                    similarity_score=blended,
                    jaccard_score=jac,
                    tfidf_cosine_score=cos,
                    context_divergence_detected=context_div,
                    shared_feature_samples=shared_feats,
                    explanation=explanation,
                )
            )

        # Optional brute-force recall measurement for small evaluation fixtures (<= 300 records)
        recall_eval: Optional[RecallEvaluationMetrics] = None
        if req.compute_exact_lsh_recall:
            if n_valid <= 300:
                gt_pairs: Set[Tuple[int, int]] = set()
                for ia in range(n_valid):
                    for ib in range(ia + 1, n_valid):
                        if (ia, ib) in exact_pair_keys:
                            continue
                        blended, _, _ = score_lexical_pair(ia, ib)
                        if blended >= thresholds.lexical_similarity_threshold:
                            gt_pairs.add((ia, ib))
                recovered = len(gt_pairs.intersection(lsh_recovered_lexical_keys))
                recall_val = round(recovered / len(gt_pairs), 4) if gt_pairs else 1.0
                recall_eval = RecallEvaluationMetrics(
                    evaluated=True,
                    ground_truth_lexical_pairs=len(gt_pairs),
                    lsh_recovered_pairs=recovered,
                    recall=recall_val,
                    note="Brute-force lexical recall evaluated against MinHash LSH candidates.",
                )
            else:
                recall_eval = RecallEvaluationMetrics(
                    evaluated=False,
                    note="Skipped brute-force recall evaluation because valid_records > 300.",
                )

        # Sort deterministically by (signal priority, descending score, record IDs)
        priority = {
            SimilaritySignalType.EXACT_DUPLICATE: 0,
            SimilaritySignalType.LEXICAL_SIMILARITY: 1,
            SimilaritySignalType.REVIEW_REQUIRED: 2,
        }
        detected_pairs.sort(
            key=lambda p: (
                priority[p.signal_type],
                -p.similarity_score,
                p.record_a_id,
                p.record_b_id,
            )
        )

        exact_count = sum(1 for p in detected_pairs if p.signal_type == SimilaritySignalType.EXACT_DUPLICATE)
        lex_count = sum(1 for p in detected_pairs if p.signal_type == SimilaritySignalType.LEXICAL_SIMILARITY)
        rev_count = sum(1 for p in detected_pairs if p.signal_type == SimilaritySignalType.REVIEW_REQUIRED)

        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        pruning_pct = (
            round((1.0 - (len(lsh_candidates) / naive_pairs)) * 100.0, 2)
            if naive_pairs > 0
            else 100.0
        )

        return SimilarityDetectionResponse(
            algorithm_version=ALGORITHM_VERSION,
            preprocessing_version=PREPROCESSING_VERSION,
            fingerprint_version=FINGERPRINT_VERSION,
            exact_duplicate_count=exact_count,
            lexical_similarity_count=lex_count,
            review_required_count=rev_count,
            blocking_stats=CandidateBlockingStats(
                total_records=len(req.records),
                valid_records=n_valid,
                skipped_empty_or_malformed=len(skipped),
                naive_pairwise_comparisons=naive_pairs,
                lsh_candidate_pairs=len(lsh_candidates),
                evaluated_pairs=len(exact_pair_keys) + len(lsh_candidates),
                pruning_ratio_pct=max(0.0, pruning_pct),
                elapsed_ms=elapsed_ms,
                lsh_config=req.lsh_config,
            ),
            recall_evaluation=recall_eval,
            skipped_records=skipped,
            fingerprints=fingerprints if req.include_fingerprints else [],
            pairs=detected_pairs,
            detected_at_utc=now_utc,
            metadata={
                "semantic_similarity_available": False,
                "scope_note": (
                    "Stage 3 exact & lexical detection only (Thai TCC 3/4-grams + English tokens/bigrams + MinHash LSH). "
                    "Semantic similarity is NOT claimed in this stage."
                ),
            },
        )
