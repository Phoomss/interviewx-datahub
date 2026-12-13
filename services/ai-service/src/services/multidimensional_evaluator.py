"""Multi-Dimensional Interview Evidence Analyzer & Role-Aware Deduplication (Option A — No LangChain/LangGraph)."""

from __future__ import annotations

import hashlib
import math
import re
import unicodedata
from typing import Any, Dict, List, Literal, Optional, Sequence
from pydantic import BaseModel, Field

EvidenceSignalType = Literal[
    "POSITIVE",
    "NEGATIVE",
    "MISSING",
    "WEAK",
    "STRONG",
    "UNSUPPORTED_CLAIM",
]

FrameworkType = Literal[
    "STAR_BEHAVIORAL",
    "COMPETENCY_BASED",
    "TECHNICAL",
    "PROBLEM_SOLVING",
    "SITUATIONAL_JUDGMENT",
    "CASE_BASED",
    "KNOWLEDGE_BASED",
    "COMMUNICATION",
    "CUSTOM",
]

DedupClass = Literal[
    "EXACT_DUPLICATE",
    "NEAR_DUPLICATE",
    "DUPLICATE_TEMPLATE",
    "SEMANTIC_SIMILARITY",
    "DOMAIN_INSUFFICIENT",
    "UNIQUE",
    "REQUIRES_HUMAN_REVIEW",
]

GENERIC_TEMPLATE_PATTERNS = [
    re.compile(r"what challenges have you faced in your (job|work|role|career)", re.I),
    re.compile(r"tell me about a (challenge|difficult situation|conflict) (at work|in your job)", re.I),
    re.compile(r"what (are|is) your (greatest )?(strength|weakness)", re.I),
    re.compile(r"คุณเคยเจอ(ปัญหา|อุปสรรค|ความท้าทาย)อะไรในการทำงานบ้าง"),
]

TECHNICAL_TERMS = {
    "http", "https", "rest", "api", "sql", "postgresql", "mysql", "redis", "index", "indexing",
    "btree", "jwt", "oauth", "cors", "csrf", "xss", "react", "nextjs", "typescript", "javascript",
    "async", "await", "promise", "git", "docker", "unit", "integration", "regression", "latency",
    "throughput", "cache", "pagination", "normalization", "migration", "idempotent", "rbac",
    "encryption", "sha256", "debug", "algorithm", "complexity", "ฐานข้อมูล", "ดัชนี", "เอพีไอ", "แคช",
}

UNSUPPORTED_CLAIM_PATTERNS = [
    re.compile(r"\b(always|never|100%|best in class|everything perfectly)\b", re.I),
    re.compile(r"(เก่งทุกอย่าง|ทำได้หมดทุกเรื่อง|ไม่มีข้อเสีย)"),
]


class ExpectedSignalSpec(BaseModel):
    signal_type: EvidenceSignalType
    keyword_or_concept: str = Field(..., min_length=2)
    description: str = ""


class ObservedEvidenceItem(BaseModel):
    concept: str
    classification: EvidenceSignalType
    matched_excerpt: Optional[str] = None
    rationale: str


class EvaluateEvidenceRequest(BaseModel):
    framework_type: FrameworkType = "TECHNICAL"
    question_text: str = Field(..., min_length=8)
    candidate_answer: str = Field(..., min_length=1)
    expected_concepts: List[str] = Field(default_factory=list)
    expected_signals: List[ExpectedSignalSpec] = Field(default_factory=list)


class EvaluateEvidenceResponse(BaseModel):
    framework_type: FrameworkType
    star_mandatory: bool = False
    inferred_absent_evidence: bool = False
    observed_evidence: List[ObservedEvidenceItem]
    signal_summary: Dict[str, int]
    coverage_ratio: float


class DedupQuestionInput(BaseModel):
    question_id: str
    role_id: str
    competency_id: str = ""
    question_type: str = "ROLE_SPECIFIC_TECHNICAL"
    question_text: str


class DedupFindingOutput(BaseModel):
    question_id: str
    matched_question_id: Optional[str] = None
    classification: DedupClass
    exact_hash_match: bool = False
    lexical_score: float = 0.0
    tfidf_score: float = 0.0
    role_specificity_score: float = 1.0
    is_generic_template: bool = False
    rationale: str


def normalize_text(text: str) -> str:
    cleaned = text.lstrip("\ufeff")
    cleaned = re.sub(r"[\u200b-\u200d\ufeff]", "", cleaned)
    cleaned = unicodedata.normalize("NFC", cleaned)
    cleaned = cleaned.replace("\u2018", "'").replace("\u2019", "'")
    cleaned = cleaned.replace("\u201c", '"').replace("\u201d", '"')
    return re.sub(r"\s+", " ", cleaned).strip()


def content_sha256(text: str) -> str:
    canonical = re.sub(r"[^\w\s]", "", normalize_text(text).lower())
    canonical = re.sub(r"\s+", " ", canonical).strip()
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def tokenize(text: str) -> List[str]:
    norm = normalize_text(text).lower()
    return re.findall(r"[a-z0-9_#+-]{2,}|[\u0e00-\u0e7f]{2,}", norm)


def jaccard(a: Sequence[str], b: Sequence[str]) -> float:
    sa, sb = set(a), set(b)
    if not sa and not sb:
        return 1.0
    if not sa or not sb:
        return 0.0
    return round(len(sa & sb) / len(sa | sb), 4)


def tfidf_cosine(a: Sequence[str], b: Sequence[str], corpus: Sequence[Sequence[str]]) -> float:
    if not a or not b:
        return 0.0
    docs = corpus if len(corpus) >= 2 else [a, b]
    n_docs = len(docs)
    df: Dict[str, int] = {}
    for doc in docs:
        for term in set(doc):
            df[term] = df.get(term, 0) + 1

    def vec(tokens: Sequence[str]) -> Dict[str, float]:
        counts: Dict[str, int] = {}
        for t in tokens:
            counts[t] = counts.get(t, 0) + 1
        out: Dict[str, float] = {}
        for term, cnt in counts.items():
            idf = math.log((n_docs + 1) / (df.get(term, 0) + 1)) + 1.0
            out[term] = (cnt / len(tokens)) * idf
        return out

    va, vb = vec(a), vec(b)
    dot = sum(val * vb.get(term, 0.0) for term, val in va.items())
    na = math.sqrt(sum(v * v for v in va.values()))
    nb = math.sqrt(sum(v * v for v in vb.values()))
    if na == 0.0 or nb == 0.0:
        return 0.0
    return round(dot / (na * nb), 4)


def evaluate_evidence_signals(req: EvaluateEvidenceRequest) -> EvaluateEvidenceResponse:
    """Strictly evidence-based signal evaluator (never infers absent evidence; supports STAR + Non-STAR)."""
    answer_norm = normalize_text(req.candidate_answer)
    answer_lower = answer_norm.lower()
    observed: List[ObservedEvidenceItem] = []

    concepts_to_check: List[tuple[str, EvidenceSignalType]] = [
        (c, "POSITIVE") for c in req.expected_concepts if c.strip()
    ]
    for sig in req.expected_signals:
        concepts_to_check.append((sig.keyword_or_concept, sig.signal_type))

    matched_positive = 0
    total_expected = 0

    for concept, expected_type in concepts_to_check:
        c_norm = normalize_text(concept).lower()
        if not c_norm:
            continue
        if expected_type in ("POSITIVE", "STRONG"):
            total_expected += 1

        idx = answer_lower.find(c_norm)
        if idx >= 0:
            excerpt = answer_norm[max(0, idx - 20): min(len(answer_norm), idx + len(c_norm) + 40)]
            if expected_type == "NEGATIVE":
                observed.append(
                    ObservedEvidenceItem(
                        concept=concept,
                        classification="NEGATIVE",
                        matched_excerpt=excerpt,
                        rationale=f"Observed negative/misconception indicator '{concept}' explicitly in candidate response.",
                    )
                )
            else:
                matched_positive += 1
                classification: EvidenceSignalType = "STRONG" if len(answer_norm) >= 120 else "POSITIVE"
                observed.append(
                    ObservedEvidenceItem(
                        concept=concept,
                        classification=classification,
                        matched_excerpt=excerpt,
                        rationale=f"Explicitly evidenced concept '{concept}' found in candidate response.",
                    )
                )
        elif expected_type in ("POSITIVE", "STRONG"):
            observed.append(
                ObservedEvidenceItem(
                    concept=concept,
                    classification="MISSING",
                    matched_excerpt=None,
                    rationale=f"Expected concept '{concept}' absent from response; not inferred.",
                )
            )

    for rx in UNSUPPORTED_CLAIM_PATTERNS:
        m = rx.search(answer_norm)
        if m:
            observed.append(
                ObservedEvidenceItem(
                    concept=m.group(0),
                    classification="UNSUPPORTED_CLAIM",
                    matched_excerpt=m.group(0),
                    rationale="Broad unqualified claim detected without concrete verifiable detail.",
                )
            )

    if len(answer_norm) < 35 and matched_positive == 0:
        observed.append(
            ObservedEvidenceItem(
                concept="response_depth",
                classification="WEAK",
                matched_excerpt=answer_norm,
                rationale="Very short response lacking concrete technical or behavioral evidence.",
            )
        )

    summary: Dict[str, int] = {
        "POSITIVE": 0,
        "NEGATIVE": 0,
        "MISSING": 0,
        "WEAK": 0,
        "STRONG": 0,
        "UNSUPPORTED_CLAIM": 0,
    }
    for item in observed:
        summary[item.classification] = summary.get(item.classification, 0) + 1

    coverage = round(matched_positive / total_expected, 4) if total_expected > 0 else 0.0
    return EvaluateEvidenceResponse(
        framework_type=req.framework_type,
        star_mandatory=False,
        inferred_absent_evidence=False,
        observed_evidence=observed,
        signal_summary=summary,
        coverage_ratio=coverage,
    )


def analyze_question_batch_dedup(items: List[DedupQuestionInput]) -> List[DedupFindingOutput]:
    tokenized = [
        (item, content_sha256(item.question_text), tokenize(item.question_text))
        for item in items
    ]
    corpus = [toks for _, _, toks in tokenized]
    results: List[DedupFindingOutput] = []

    for i, (curr, curr_hash, curr_toks) in enumerate(tokenized):
        norm = normalize_text(curr.question_text)
        tech_hits = [t for t in set(curr_toks) if t in TECHNICAL_TERMS]
        is_generic_pattern = any(rx.search(norm) for rx in GENERIC_TEMPLATE_PATTERNS)
        is_tech_type = curr.question_type in (
            "ROLE_SPECIFIC_TECHNICAL",
            "FUNDAMENTAL_TECHNICAL",
            "PROBLEM_SOLVING",
        )

        classification: DedupClass = "UNIQUE"
        matched_id: Optional[str] = None
        exact = False
        lex = 0.0
        tfidf = 0.0
        is_generic = False
        spec_score = min(1.0, round(0.5 + len(tech_hits) * 0.15, 2))
        rationale = "Unique question with adequate domain context."

        if is_generic_pattern and not tech_hits:
            classification = "DUPLICATE_TEMPLATE"
            is_generic = True
            spec_score = 0.15
            rationale = "Generic interview template masked as role-specific question."
        elif is_tech_type and not tech_hits:
            classification = "DOMAIN_INSUFFICIENT"
            spec_score = 0.35
            rationale = "Technical question contains no recognized domain terms."

        for j in range(i):
            prev, prev_hash, prev_toks = tokenized[j]
            if curr_hash == prev_hash:
                classification = "EXACT_DUPLICATE"
                matched_id = prev.question_id
                exact = True
                lex = 1.0
                tfidf = 1.0
                rationale = f"Exact normalized SHA-256 hash match with {prev.question_id}."
                break

            l_score = jaccard(curr_toks, prev_toks)
            t_score = tfidf_cosine(curr_toks, prev_toks, corpus)
            best = max(l_score, t_score)
            same_role = curr.role_id == prev.role_id
            same_comp = bool(curr.competency_id and curr.competency_id == prev.competency_id)

            if best >= 0.8 and same_role:
                classification = "NEAR_DUPLICATE"
                matched_id = prev.question_id
                lex = l_score
                tfidf = t_score
                rationale = f"High lexical ({l_score}) / TF-IDF ({t_score}) overlap in same role with {prev.question_id}."
            elif best >= 0.65 and (same_role or same_comp) and classification == "UNIQUE":
                classification = "REQUIRES_HUMAN_REVIEW" if same_role else "SEMANTIC_SIMILARITY"
                matched_id = prev.question_id
                lex = l_score
                tfidf = t_score
                rationale = f"Similarity signal ({best:.2f}) against {prev.question_id}; routed to human review."

        results.append(
            DedupFindingOutput(
                question_id=curr.question_id,
                matched_question_id=matched_id,
                classification=classification,
                exact_hash_match=exact,
                lexical_score=lex,
                tfidf_score=tfidf,
                role_specificity_score=spec_score,
                is_generic_template=is_generic,
                rationale=rationale,
            )
        )
    return results
