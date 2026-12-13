"""Deterministic Multi-Signal Language Consistency Validator (Stage 2).

Responsibilities:
- Detect primary script/language on non-destructively normalized text (never mutates original text).
- Mask approved technical terminology, proper nouns, acronyms, URLs, emails, IDs, and code spans
  using equal-length placeholders so offsets match cleanly without causing false rejections.
- Detect unnecessary English phrases and English sentences embedded in Thai-targeted content.
- Validate structured records (questions, answers, rubrics, feedback, profiles, authentic records)
  at both field level and record level.
- Return `PASS`, `WARNING`, `FAIL`, or `NEEDS_HUMAN_REVIEW` with actionable explanations.
"""

from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Set, Tuple

from src.schemas.quality import (
    BatchLanguageValidationRequest,
    BatchLanguageValidationResponse,
    BatchLanguageValidationSummary,
    LanguageMetrics,
    LanguageValidationOutcome,
    LanguageValidationRequest,
    LanguageValidationResult,
    RecordLanguageValidationItem,
    RecordLanguageValidationResult,
    SupportedTargetLanguage,
    SuspiciousLanguageSegment,
)
from src.services.language_config import (
    ALLOWED_TECHNICAL_PHRASES,
    ALLOWED_TECHNICAL_TERMS,
    ENGLISH_PROSE_FUNCTION_WORDS,
    LANGUAGE_POLICY_VERSION,
    LANGUAGE_VALIDATOR_VERSION,
    get_language_config,
    has_corrupt_control_chars,
    normalize_text_for_language_analysis,
)

# Regex patterns for non-prose spans that must NEVER trigger false-positive rejections
_CODE_FENCE_RE = re.compile(r"```[\s\S]*?```|`[^`\n]+`")
_URL_EMAIL_URI_RE = re.compile(
    r"(?:https?|s3)://[^\s<>\"')]+|\bwww\.[^\s<>\"')]+\b|\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"
)
_FILE_OR_ID_CODE_RE = re.compile(
    r"\b10\.\d{4,9}/[-._;()/:A-Za-z0-9]+\b"
    r"|\b[A-Z]{2,8}(?:-[A-Z0-9]{1,12}){1,4}\b"
    r"|\b[\w.-]+\.(?:pdf|docx|xlsx|pptx|json|jsonl|csv|xml|html|py|ts|tsx|js|sql)\b"
    r"|\bv?\d+\.\d+(?:\.\d+)?(?:-[A-Za-z0-9.]+)?\b"
    r"|\bp(?:50|90|95|99)\b"
    r"|\b(?:ISO|IEC|TFRS|IFRS|IAS|BASEL)\s*[-/]?\s*\d+[A-Za-z0-9-]*\b"
    r"|\bCEFR\s*[A-C][12](?:/[A-C][12])?\b"
    r"|\bJLPT\s*N[1-5]\b"
    r"|\bHSK\s*(?:Level\s*)?[1-6]\b"
    r"|\bO\*NET\b",
    re.IGNORECASE,
)
_CAMEL_OR_SNAKE_ID_RE = re.compile(
    r"\b[a-z]+(?:_[a-z0-9]+)+\b"
    r"|\b[a-z]+[A-Z][A-Za-z0-9]*\b"
    r"|\b[A-Z][a-z0-9]+[A-Z][A-Za-z0-9]*\b"
)
_UPPER_ACRONYM_RE = re.compile(r"\b[A-Z][A-Z0-9/&+-]{1,7}s?\b")
# Title-Case proper noun (e.g., "World Health Organization", "Chulalongkorn University", "Agoda Services")
_PROPER_NOUN_SEQ_RE = re.compile(r"\b[A-Z][a-z]{2,}(?:\s+(?:of|for|and|&)?\s*[A-Z][a-z]{2,}){0,3}\b")

_THAI_CHAR_RE = re.compile(r"[\u0E00-\u0E7F]")
_LATIN_CHAR_RE = re.compile(r"[A-Za-z]")
# CJK, Hiragana/Katakana, Hangul, Arabic, Cyrillic, Devanagari, etc.
_OTHER_SCRIPT_CHAR_RE = re.compile(
    r"[\u0400-\u04FF\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]"
)

# Contiguous unmasked English word run (allowing internal spaces and light clause connectors , ; : - ' /)
_ENGLISH_RUN_RE = re.compile(
    r"[A-Za-z]+(?:['’-][A-Za-z]+)*(?:(?:\s*[,;:/-]\s*|\s+)[A-Za-z]+(?:['’-][A-Za-z]+)*)*"
)
_SINGLE_LATIN_WORD_RE = re.compile(r"[A-Za-z]+(?:['’-][A-Za-z]+)*")

# Pre-compile multi-word technical phrases sorted longest-first
_COMPILED_TECH_PHRASES: List[Tuple[str, re.Pattern[str]]] = [
    (phrase, re.compile(rf"\b{re.escape(phrase)}\b", re.IGNORECASE))
    for phrase in sorted(ALLOWED_TECHNICAL_PHRASES, key=len, reverse=True)
]

# Natural-language fields inspected on structured records (metadata/IDs/keys/URLs are intentionally excluded)
_NATURAL_LANGUAGE_RECORD_FIELDS: Tuple[str, ...] = (
    "original_text",
    "original_title",
    "question",
    "intent_and_objective",
    "competencies_evaluated",
    "key_points_to_look_for",
    "red_flags",
    "sample_follow_ups",
    "answer_text",
    "key_strengths",
    "weaknesses_or_gaps",
    "interviewer_sentiment",
    "question_context",
    "candidate_response_sample",
    "evaluation_dimensions",
    "hiring_or_admission_recommendation",
    "overall_summary",
    "strengths",
    "areas_for_improvement",
    "actionable_coaching_tips",
    "scenario_title",
    "scenario_context",
    "problem_statement",
    "conflicting_constraints",
    "ethical_or_professional_dilemma",
    "expected_candidate_actions",
    "rubric_scoring_guide",
    "sample_solutions",
    "professional_summary",
    "career_objectives",
    "context_intent_statement",
    "profile_summary",
    "academic_profile",
    "overview",
    "background",
    "objectives",
    "responsibilities",
    "challenges",
    "solutions",
    "results_and_impact",
    "lessons_learned",
    "related_interview_questions",
    "narrative_body",
)

# Nested dict keys inside arrays/dicts that hold natural-language prose
_NESTED_PROSE_KEYS: Set[str] = {
    "rationale",
    "evidence_quote",
    "dimension",
    "description",
    "bullet_points",
    "responsibilities",
    "milestone",
    "focus",
    "activity",
}


def _mask_span(chars: List[str], start: int, end: int) -> None:
    for idx in range(start, end):
        if chars[idx] != "\n":
            chars[idx] = " "


class LanguageConsistencyValidator:
    """Deterministic validator enforcing InterviewX target-language consistency policies."""

    @classmethod
    def _mask_allowed_spans(
        cls,
        text: str,
        extra_allowed_terms: Optional[List[str]] = None,
        allow_embedded_proper_nouns: bool = False,
    ) -> Tuple[str, List[str]]:
        chars = list(text)
        found_terms: List[str] = []
        seen_lower: Set[str] = set()

        def record_term(raw_val: str) -> None:
            cleaned = raw_val.strip()
            low = cleaned.lower()
            if cleaned and low not in seen_lower:
                seen_lower.add(low)
                found_terms.append(cleaned)

        # 1. Code blocks, URLs, emails, S3 URIs, file names, standard IDs & version strings
        for pattern in (_CODE_FENCE_RE, _URL_EMAIL_URI_RE, _FILE_OR_ID_CODE_RE, _CAMEL_OR_SNAKE_ID_RE):
            for m in pattern.finditer(text):
                record_term(m.group(0))
                _mask_span(chars, m.start(), m.end())

        # 2. Caller-provided custom allowed terms (longest first)
        if extra_allowed_terms:
            for custom in sorted({t.strip() for t in extra_allowed_terms if t and t.strip()}, key=len, reverse=True):
                pat = re.compile(rf"\b{re.escape(custom)}\b", re.IGNORECASE)
                current = "".join(chars)
                for m in pat.finditer(current):
                    record_term(m.group(0))
                    _mask_span(chars, m.start(), m.end())

        # 3. Multi-word technical phrases
        current = "".join(chars)
        for _, pat in _COMPILED_TECH_PHRASES:
            for m in pat.finditer(current):
                record_term(m.group(0))
                _mask_span(chars, m.start(), m.end())

        # 4. Uppercase technical acronyms (excluding uppercase English prose words like THE, AND, HOW)
        current = "".join(chars)
        for m in _UPPER_ACRONYM_RE.finditer(current):
            tok = m.group(0)
            base_low = tok.rstrip("s").lower()
            if base_low not in ENGLISH_PROSE_FUNCTION_WORDS:
                record_term(tok)
                _mask_span(chars, m.start(), m.end())

        # 5. Single-word curated technical terms
        current = "".join(chars)
        for m in _SINGLE_LATIN_WORD_RE.finditer(current):
            tok = m.group(0)
            low = tok.lower().rstrip(".")
            if low in ALLOWED_TECHNICAL_TERMS or (low.endswith("s") and low[:-1] in ALLOWED_TECHNICAL_TERMS):
                record_term(tok)
                _mask_span(chars, m.start(), m.end())

        # 6. Embedded Title-Case proper nouns (e.g., "World Health Organization", "Oxford University")
        #    ONLY when Thai text is actually present around them AND none of the capitalized words
        #    are English prose sentence starters/verbs (prevents masking "Results-oriented..." or "Describe...")
        if allow_embedded_proper_nouns:
            current = "".join(chars)
            for m in _PROPER_NOUN_SEQ_RE.finditer(current):
                seq = m.group(0)
                words = [w.lower() for w in re.findall(r"[A-Za-z]+", seq)]
                non_connector_words = [w for w in words if w not in {"of", "for", "and"}]
                # Ensure none of the content words are common prose starters/verbs
                if non_connector_words and all(w not in ENGLISH_PROSE_FUNCTION_WORDS for w in non_connector_words):
                    # Must NOT be followed immediately by lowercase English prose words (which indicates a normal English sentence start!)
                    trailing = current[m.end() : m.end() + 25]
                    if not re.match(r"^\s+[a-z]{2,}", trailing):
                        record_term(seq)
                        _mask_span(chars, m.start(), m.end())

        return "".join(chars), found_terms

    @classmethod
    def validate_text(cls, req: LanguageValidationRequest) -> LanguageValidationResult:
        now_utc = datetime.now(timezone.utc).isoformat()
        cfg = get_language_config(req.target_language.value)

        if req.text is None or has_corrupt_control_chars(req.text):
            empty_metrics = LanguageMetrics(
                total_char_count=len(req.text or ""),
                thai_char_count=0,
                latin_raw_char_count=0,
                latin_unmasked_char_count=0,
                other_script_char_count=0,
                thai_proportion=0.0,
                english_unmasked_proportion=0.0,
                other_script_proportion=0.0,
                unmasked_english_word_count=0,
                max_contiguous_english_words=0,
                technical_term_count=0,
                unicode_normalized_differs=False,
            )
            return LanguageValidationResult(
                record_id=req.record_id,
                field_name=req.field_name,
                target_language=req.target_language,
                detected_primary_language="unknown",
                outcome=LanguageValidationOutcome.FAIL,
                reason_code="MALFORMED_CONTROL_CHARACTERS",
                explanation="ตรวจพบอักขระควบคุมที่เสียหายหรือไม่ถูกต้องในข้อความ (Malformed control characters).",
                policy_version=LANGUAGE_POLICY_VERSION,
                validator_version=LANGUAGE_VALIDATOR_VERSION,
                metrics=empty_metrics,
                validated_at_utc=now_utc,
            )

        norm_text, norm_differs = normalize_text_for_language_analysis(req.text)
        stripped = norm_text.strip()
        if not stripped:
            empty_metrics = LanguageMetrics(
                total_char_count=0,
                thai_char_count=0,
                latin_raw_char_count=0,
                latin_unmasked_char_count=0,
                other_script_char_count=0,
                thai_proportion=0.0,
                english_unmasked_proportion=0.0,
                other_script_proportion=0.0,
                unmasked_english_word_count=0,
                max_contiguous_english_words=0,
                technical_term_count=0,
                unicode_normalized_differs=norm_differs,
            )
            return LanguageValidationResult(
                record_id=req.record_id,
                field_name=req.field_name,
                target_language=req.target_language,
                detected_primary_language="empty",
                outcome=LanguageValidationOutcome.FAIL,
                reason_code="EMPTY_CONTENT",
                explanation="ข้อความว่างเปล่า ไม่มีเนื้อหาภาษาธรรมชาติสำหรับตรวจสอบ (Empty content).",
                policy_version=LANGUAGE_POLICY_VERSION,
                validator_version=LANGUAGE_VALIDATOR_VERSION,
                metrics=empty_metrics,
                validated_at_utc=now_utc,
            )

        thai_chars = len(_THAI_CHAR_RE.findall(norm_text))
        latin_raw_chars = len(_LATIN_CHAR_RE.findall(norm_text))
        other_script_chars = len(_OTHER_SCRIPT_CHAR_RE.findall(norm_text))

        masked_text, allowed_terms = cls._mask_allowed_spans(
            norm_text,
            extra_allowed_terms=req.extra_allowed_terms,
            allow_embedded_proper_nouns=(req.target_language == SupportedTargetLanguage.TH and thai_chars > 0),
        )

        latin_unmasked_chars = len(_LATIN_CHAR_RE.findall(masked_text))
        natural_denom = max(thai_chars + latin_unmasked_chars + other_script_chars, 1)

        thai_prop = round(thai_chars / natural_denom, 4)
        eng_unmasked_prop = round(latin_unmasked_chars / natural_denom, 4)
        other_prop = round(other_script_chars / natural_denom, 4)

        # Analyze contiguous unmasked English word runs
        unmasked_words_all = _SINGLE_LATIN_WORD_RE.findall(masked_text)
        total_unmasked_en_words = len(unmasked_words_all)
        max_run_words = 0
        suspicious_segments: List[SuspiciousLanguageSegment] = []

        if req.target_language == SupportedTargetLanguage.TH:
            for m in _ENGLISH_RUN_RE.finditer(masked_text):
                seg_masked = m.group(0).strip()
                words = _SINGLE_LATIN_WORD_RE.findall(seg_masked)
                w_count = len(words)
                if w_count > max_run_words:
                    max_run_words = w_count

                lower_words = [w.lower() for w in words]
                has_prose_fn = any(w in ENGLISH_PROSE_FUNCTION_WORDS for w in lower_words)

                if w_count >= cfg.fail_contiguous_secondary_words or (w_count >= 4 and has_prose_fn):
                    orig_slice = norm_text[m.start() : m.end()].strip()
                    suspicious_segments.append(
                        SuspiciousLanguageSegment(
                            text=orig_slice[:240],
                            start_offset=m.start(),
                            end_offset=m.end(),
                            word_count=w_count,
                            reason="ตรวจพบประโยคหรืออนุประโยคภาษาอังกฤษที่ไม่ใช่คำศัพท์เทคนิคในเนื้อหาเป้าหมายภาษาไทย",
                            severity=LanguageValidationOutcome.FAIL,
                        )
                    )
                elif w_count >= cfg.warning_contiguous_secondary_words or (w_count >= 2 and has_prose_fn):
                    orig_slice = norm_text[m.start() : m.end()].strip()
                    suspicious_segments.append(
                        SuspiciousLanguageSegment(
                            text=orig_slice[:240],
                            start_offset=m.start(),
                            end_offset=m.end(),
                            word_count=w_count,
                            reason="ตรวจพบวลีภาษาอังกฤษที่ไม่จำเป็นปะปนในเนื้อหาภาษาไทย",
                            severity=LanguageValidationOutcome.WARNING,
                        )
                    )

        # Determine primary detected language
        if other_script_chars > max(thai_chars, latin_raw_chars) and other_script_chars >= 4:
            detected_lang = "other"
        elif thai_chars == 0 and latin_raw_chars == 0 and other_script_chars == 0:
            detected_lang = "symbolic"
        elif thai_chars > 0 and latin_unmasked_chars > 0 and 0.25 <= thai_prop <= 0.75:
            detected_lang = "mixed"
        elif thai_chars >= latin_unmasked_chars and thai_chars > 0:
            detected_lang = "th"
        elif latin_raw_chars > 0:
            detected_lang = "en"
        else:
            detected_lang = "unknown"

        metrics = LanguageMetrics(
            total_char_count=len(norm_text),
            thai_char_count=thai_chars,
            latin_raw_char_count=latin_raw_chars,
            latin_unmasked_char_count=latin_unmasked_chars,
            other_script_char_count=other_script_chars,
            thai_proportion=thai_prop,
            english_unmasked_proportion=eng_unmasked_prop,
            other_script_proportion=other_prop,
            unmasked_english_word_count=total_unmasked_en_words,
            max_contiguous_english_words=max_run_words,
            technical_term_count=len(allowed_terms),
            unicode_normalized_differs=norm_differs,
        )

        total_natural_chars = thai_chars + latin_unmasked_chars + other_script_chars

        # Third-script check (e.g., CJK / Cyrillic / Arabic unexpected content)
        if other_script_chars >= 4 and other_prop >= 0.20:
            return LanguageValidationResult(
                record_id=req.record_id,
                field_name=req.field_name,
                target_language=req.target_language,
                detected_primary_language=detected_lang,
                outcome=LanguageValidationOutcome.NEEDS_HUMAN_REVIEW,
                reason_code="AMBIGUOUS_THIRD_SCRIPT_CONTENT",
                explanation="ตรวจพบอักษรภาษาอื่นนอกเหนือจากไทยและอังกฤษในสัดส่วนที่มีนัยสำคัญ ต้องให้ผู้ตรวจสอบพิจารณา",
                policy_version=LANGUAGE_POLICY_VERSION,
                validator_version=LANGUAGE_VALIDATOR_VERSION,
                metrics=metrics,
                allowed_terms_found=allowed_terms,
                suspicious_segments=suspicious_segments,
                validated_at_utc=now_utc,
            )

        # Evaluate by target_language
        if req.target_language == SupportedTargetLanguage.TH:
            if thai_chars == 0:
                if total_unmasked_en_words >= 3 or any(
                    w.lower() in ENGLISH_PROSE_FUNCTION_WORDS for w in unmasked_words_all
                ):
                    return LanguageValidationResult(
                        record_id=req.record_id,
                        field_name=req.field_name,
                        target_language=req.target_language,
                        detected_primary_language="en",
                        outcome=LanguageValidationOutcome.FAIL,
                        reason_code="ENGLISH_ONLY_WHEN_THAI_EXPECTED",
                        explanation="กำหนดเป้าหมายเป็นภาษาไทย แต่เนื้อหาเป็นประโยคภาษาอังกฤษทั้งหมดโดยไม่มีภาษาไทย",
                        policy_version=LANGUAGE_POLICY_VERSION,
                        validator_version=LANGUAGE_VALIDATOR_VERSION,
                        metrics=metrics,
                        allowed_terms_found=allowed_terms,
                        suspicious_segments=suspicious_segments,
                        validated_at_utc=now_utc,
                    )
                return LanguageValidationResult(
                    record_id=req.record_id,
                    field_name=req.field_name,
                    target_language=req.target_language,
                    detected_primary_language=detected_lang,
                    outcome=LanguageValidationOutcome.NEEDS_HUMAN_REVIEW,
                    reason_code="TECHNICAL_OR_SHORT_TOKEN_WITHOUT_THAI",
                    explanation="ข้อความมีเฉพาะคำศัพท์เทคนิค ตัวเลข หรือสั้นเกินไปจนไม่พบเนื้อหาภาษาไทย ต้องให้ผู้ตรวจสอบยืนยันบริบท",
                    policy_version=LANGUAGE_POLICY_VERSION,
                    validator_version=LANGUAGE_VALIDATOR_VERSION,
                    metrics=metrics,
                    allowed_terms_found=allowed_terms,
                    suspicious_segments=suspicious_segments,
                    validated_at_utc=now_utc,
                )

            fail_segs = [s for s in suspicious_segments if s.severity == LanguageValidationOutcome.FAIL]
            warn_segs = [s for s in suspicious_segments if s.severity == LanguageValidationOutcome.WARNING]
            suspicious_word_sum = sum(s.word_count for s in suspicious_segments)

            if (
                len(fail_segs) > 0
                or suspicious_word_sum >= cfg.fail_total_secondary_prose_words
                or (eng_unmasked_prop > 0.35 and total_unmasked_en_words >= 5)
            ):
                sample_txt = fail_segs[0].text if fail_segs else (warn_segs[0].text if warn_segs else "")
                return LanguageValidationResult(
                    record_id=req.record_id,
                    field_name=req.field_name,
                    target_language=req.target_language,
                    detected_primary_language=detected_lang,
                    outcome=LanguageValidationOutcome.FAIL,
                    reason_code="UNNECESSARY_ENGLISH_SENTENCE_IN_THAI",
                    explanation=(
                        f"ตรวจพบประโยคหรือข้อความภาษาอังกฤษที่ไม่จำเป็นปะปนในเนื้อหาภาษาไทย "
                        f"({len(suspicious_segments)} จุด, รวม {suspicious_word_sum} คำ เช่น '{sample_txt[:80]}')"
                    ),
                    policy_version=LANGUAGE_POLICY_VERSION,
                    validator_version=LANGUAGE_VALIDATOR_VERSION,
                    metrics=metrics,
                    allowed_terms_found=allowed_terms,
                    suspicious_segments=suspicious_segments,
                    validated_at_utc=now_utc,
                )

            if total_natural_chars < cfg.min_natural_chars_for_confident_result and total_unmasked_en_words > 0:
                return LanguageValidationResult(
                    record_id=req.record_id,
                    field_name=req.field_name,
                    target_language=req.target_language,
                    detected_primary_language=detected_lang,
                    outcome=LanguageValidationOutcome.NEEDS_HUMAN_REVIEW,
                    reason_code="AMBIGUOUS_SHORT_MIXED_TEXT",
                    explanation="ข้อความสั้นและมีหลายภาษาปะปนกัน ไม่สามารถจำแนกเจตนาได้อย่างมั่นใจ",
                    policy_version=LANGUAGE_POLICY_VERSION,
                    validator_version=LANGUAGE_VALIDATOR_VERSION,
                    metrics=metrics,
                    allowed_terms_found=allowed_terms,
                    suspicious_segments=suspicious_segments,
                    validated_at_utc=now_utc,
                )

            if len(warn_segs) > 0 or eng_unmasked_prop > cfg.max_unmasked_secondary_ratio_pass:
                if 0.40 <= thai_prop < cfg.min_primary_ratio_pass and len(warn_segs) == 0:
                    return LanguageValidationResult(
                        record_id=req.record_id,
                        field_name=req.field_name,
                        target_language=req.target_language,
                        detected_primary_language="mixed",
                        outcome=LanguageValidationOutcome.NEEDS_HUMAN_REVIEW,
                        reason_code="AMBIGUOUS_MULTILINGUAL_RATIO",
                        explanation="สัดส่วนคำภาษาอังกฤษที่ไม่อยู่ในคลังคำเทคนิคสูงผิดปกติ แต่ไม่พบโครงสร้างประโยคชัดเจน ควรให้ผู้ตรวจสอบพิจารณา",
                        policy_version=LANGUAGE_POLICY_VERSION,
                        validator_version=LANGUAGE_VALIDATOR_VERSION,
                        metrics=metrics,
                        allowed_terms_found=allowed_terms,
                        suspicious_segments=suspicious_segments,
                        validated_at_utc=now_utc,
                    )
                return LanguageValidationResult(
                    record_id=req.record_id,
                    field_name=req.field_name,
                    target_language=req.target_language,
                    detected_primary_language=detected_lang,
                    outcome=LanguageValidationOutcome.WARNING,
                    reason_code="MINOR_ENGLISH_PHRASE_MIXING",
                    explanation=f"เนื้อหาส่วนใหญ่เป็นภาษาไทย แต่พบวลีภาษาอังกฤษที่ไม่จำเป็นปะปน ({len(warn_segs)} จุด)",
                    policy_version=LANGUAGE_POLICY_VERSION,
                    validator_version=LANGUAGE_VALIDATOR_VERSION,
                    metrics=metrics,
                    allowed_terms_found=allowed_terms,
                    suspicious_segments=suspicious_segments,
                    validated_at_utc=now_utc,
                )

            return LanguageValidationResult(
                record_id=req.record_id,
                field_name=req.field_name,
                target_language=req.target_language,
                detected_primary_language="th",
                outcome=LanguageValidationOutcome.PASS,
                reason_code="THAI_CONSISTENT",
                explanation="เนื้อหาเป็นภาษาไทยสอดคล้องตามเกณฑ์ (อนุญาตคำศัพท์เทคนิคและชื่อเฉพาะตามมาตรฐาน)",
                policy_version=LANGUAGE_POLICY_VERSION,
                validator_version=LANGUAGE_VALIDATOR_VERSION,
                metrics=metrics,
                allowed_terms_found=allowed_terms,
                suspicious_segments=[],
                validated_at_utc=now_utc,
            )

        if req.target_language == SupportedTargetLanguage.EN:
            if thai_chars > 0:
                thai_runs = list(re.finditer(r"[\u0E00-\u0E7F]+(?:\s+[\u0E00-\u0E7F]+)*", norm_text))
                segs = [
                    SuspiciousLanguageSegment(
                        text=m.group(0)[:240],
                        start_offset=m.start(),
                        end_offset=m.end(),
                        word_count=max(1, len(m.group(0).split())),
                        reason="Unexpected Thai script in English-targeted content.",
                        severity=(
                            LanguageValidationOutcome.FAIL
                            if thai_chars >= 15 or thai_prop > 0.15
                            else LanguageValidationOutcome.WARNING
                        ),
                    )
                    for m in thai_runs
                ]
                if thai_chars >= 15 or thai_prop > 0.15:
                    return LanguageValidationResult(
                        record_id=req.record_id,
                        field_name=req.field_name,
                        target_language=req.target_language,
                        detected_primary_language=detected_lang,
                        outcome=LanguageValidationOutcome.FAIL,
                        reason_code="UNEXPECTED_THAI_IN_ENGLISH_TARGET",
                        explanation="English target language selected, but substantial Thai text was detected.",
                        policy_version=LANGUAGE_POLICY_VERSION,
                        validator_version=LANGUAGE_VALIDATOR_VERSION,
                        metrics=metrics,
                        allowed_terms_found=allowed_terms,
                        suspicious_segments=segs,
                        validated_at_utc=now_utc,
                    )
                return LanguageValidationResult(
                    record_id=req.record_id,
                    field_name=req.field_name,
                    target_language=req.target_language,
                    detected_primary_language=detected_lang,
                    outcome=LanguageValidationOutcome.WARNING,
                    reason_code="MINOR_THAI_IN_ENGLISH_TARGET",
                    explanation="English target language selected, with minor Thai characters present.",
                    policy_version=LANGUAGE_POLICY_VERSION,
                    validator_version=LANGUAGE_VALIDATOR_VERSION,
                    metrics=metrics,
                    allowed_terms_found=allowed_terms,
                    suspicious_segments=segs,
                    validated_at_utc=now_utc,
                )

            if latin_raw_chars < 3 and len(allowed_terms) == 0:
                return LanguageValidationResult(
                    record_id=req.record_id,
                    field_name=req.field_name,
                    target_language=req.target_language,
                    detected_primary_language=detected_lang,
                    outcome=LanguageValidationOutcome.NEEDS_HUMAN_REVIEW,
                    reason_code="INSUFFICIENT_LATIN_CONTENT",
                    explanation="Content contains insufficient alphabetic English text to classify reliably.",
                    policy_version=LANGUAGE_POLICY_VERSION,
                    validator_version=LANGUAGE_VALIDATOR_VERSION,
                    metrics=metrics,
                    allowed_terms_found=allowed_terms,
                    suspicious_segments=[],
                    validated_at_utc=now_utc,
                )

            return LanguageValidationResult(
                record_id=req.record_id,
                field_name=req.field_name,
                target_language=req.target_language,
                detected_primary_language="en",
                outcome=LanguageValidationOutcome.PASS,
                reason_code="ENGLISH_CONSISTENT",
                explanation="English content is consistent with target language policy.",
                policy_version=LANGUAGE_POLICY_VERSION,
                validator_version=LANGUAGE_VALIDATOR_VERSION,
                metrics=metrics,
                allowed_terms_found=allowed_terms,
                suspicious_segments=[],
                validated_at_utc=now_utc,
            )

        # MIXED bilingual target mode
        if thai_chars == 0 and latin_raw_chars == 0:
            return LanguageValidationResult(
                record_id=req.record_id,
                field_name=req.field_name,
                target_language=req.target_language,
                detected_primary_language=detected_lang,
                outcome=LanguageValidationOutcome.NEEDS_HUMAN_REVIEW,
                reason_code="SYMBOLIC_ONLY_CONTENT",
                explanation="ไม่พบตัวอักษรภาษาไทยหรือภาษาอังกฤษที่มีความหมายชัดเจน",
                policy_version=LANGUAGE_POLICY_VERSION,
                validator_version=LANGUAGE_VALIDATOR_VERSION,
                metrics=metrics,
                allowed_terms_found=allowed_terms,
                suspicious_segments=[],
                validated_at_utc=now_utc,
            )

        return LanguageValidationResult(
            record_id=req.record_id,
            field_name=req.field_name,
            target_language=req.target_language,
            detected_primary_language=detected_lang,
            outcome=LanguageValidationOutcome.PASS,
            reason_code="MIXED_BILINGUAL_ALLOWED",
            explanation="Bilingual Thai-English content meets mixed target policy.",
            policy_version=LANGUAGE_POLICY_VERSION,
            validator_version=LANGUAGE_VALIDATOR_VERSION,
            metrics=metrics,
            allowed_terms_found=allowed_terms,
            suspicious_segments=[],
            validated_at_utc=now_utc,
        )

    @classmethod
    def _extract_prose_fields(cls, item: RecordLanguageValidationItem) -> List[Tuple[str, str]]:
        extracted: List[Tuple[str, str]] = []
        if item.original_text is not None:
            extracted.append(("original_text", item.original_text))

        payload = item.structured_payload or {}
        for key in _NATURAL_LANGUAGE_RECORD_FIELDS:
            if key == "original_text" and item.original_text is not None:
                continue
            val = payload.get(key)
            if val is None:
                continue
            if isinstance(val, str) and val.strip():
                extracted.append((key, val))
            elif isinstance(val, list):
                for idx, elem in enumerate(val):
                    if isinstance(elem, str) and elem.strip():
                        extracted.append((f"{key}[{idx}]", elem))
                    elif isinstance(elem, dict):
                        for nk, nv in elem.items():
                            if nk in _NESTED_PROSE_KEYS:
                                if isinstance(nv, str) and nv.strip():
                                    extracted.append((f"{key}[{idx}].{nk}", nv))
                                elif isinstance(nv, list):
                                    for b_idx, b_val in enumerate(nv):
                                        if isinstance(b_val, str) and b_val.strip():
                                            extracted.append((f"{key}[{idx}].{nk}[{b_idx}]", b_val))
            elif isinstance(val, dict):
                for dk, dv in val.items():
                    if isinstance(dv, str) and dv.strip():
                        extracted.append((f"{key}.{dk}", dv))

        # Also inspect work_experience / work_history / education_history nested bullets if present
        for hist_key in ("work_experience", "work_history"):
            hist_val = payload.get(hist_key)
            if isinstance(hist_val, list):
                for idx, entry in enumerate(hist_val):
                    if isinstance(entry, dict):
                        for nk in ("responsibilities", "bullet_points"):
                            bullets = entry.get(nk)
                            if isinstance(bullets, list):
                                for b_idx, b_txt in enumerate(bullets):
                                    if isinstance(b_txt, str) and b_txt.strip():
                                        extracted.append((f"{hist_key}[{idx}].{nk}[{b_idx}]", b_txt))

        return extracted

    @classmethod
    def validate_record(cls, item: RecordLanguageValidationItem) -> RecordLanguageValidationResult:
        now_utc = datetime.now(timezone.utc).isoformat()
        fields = cls._extract_prose_fields(item)

        if not fields:
            return RecordLanguageValidationResult(
                record_id=item.record_id,
                record_type=item.record_type,
                target_language=item.target_language,
                detected_primary_language="empty",
                outcome=LanguageValidationOutcome.FAIL,
                reason_code="NO_VALIDATABLE_TEXT_FIELDS",
                explanation="ไม่พบฟิลด์ข้อความสำหรับตรวจสอบความสอดคล้องของภาษาในระเบียนนี้",
                policy_version=LANGUAGE_POLICY_VERSION,
                validator_version=LANGUAGE_VALIDATOR_VERSION,
                thai_proportion=0.0,
                english_unmasked_proportion=0.0,
                validated_at_utc=now_utc,
            )

        field_results: List[LanguageValidationResult] = []
        failed_fields: List[str] = []
        warning_fields: List[str] = []
        review_fields: List[str] = []
        all_allowed: List[str] = []
        seen_allowed: Set[str] = set()
        all_suspicious: List[SuspiciousLanguageSegment] = []

        total_thai = 0
        total_en_unmasked = 0
        total_other = 0

        for fname, ftext in fields:
            res = cls.validate_text(
                LanguageValidationRequest(
                    text=ftext,
                    target_language=item.target_language,
                    field_name=fname,
                    record_id=item.record_id,
                    extra_allowed_terms=item.extra_allowed_terms,
                )
            )
            field_results.append(res)
            total_thai += res.metrics.thai_char_count
            total_en_unmasked += res.metrics.latin_unmasked_char_count
            total_other += res.metrics.other_script_char_count

            for t in res.allowed_terms_found:
                if t.lower() not in seen_allowed:
                    seen_allowed.add(t.lower())
                    all_allowed.append(t)
            for seg in res.suspicious_segments:
                all_suspicious.append(
                    SuspiciousLanguageSegment(
                        text=f"[{fname}] {seg.text}" if len(fields) > 1 else seg.text,
                        start_offset=seg.start_offset,
                        end_offset=seg.end_offset,
                        word_count=seg.word_count,
                        reason=seg.reason,
                        severity=seg.severity,
                    )
                )

            if res.outcome == LanguageValidationOutcome.FAIL:
                failed_fields.append(fname)
            elif res.outcome == LanguageValidationOutcome.WARNING:
                warning_fields.append(fname)
            elif res.outcome == LanguageValidationOutcome.NEEDS_HUMAN_REVIEW:
                review_fields.append(fname)

        denom = max(total_thai + total_en_unmasked + total_other, 1)
        agg_thai_prop = round(total_thai / denom, 4)
        agg_en_prop = round(total_en_unmasked / denom, 4)

        if total_thai > 0 and total_en_unmasked > 0 and 0.25 <= agg_thai_prop <= 0.75:
            agg_lang = "mixed"
        elif total_thai >= total_en_unmasked and total_thai > 0:
            agg_lang = "th"
        elif total_en_unmasked > 0 or len(all_allowed) > 0:
            agg_lang = "en"
        else:
            agg_lang = "unknown"

        if failed_fields:
            outcome = LanguageValidationOutcome.FAIL
            reason_code = field_results[0].reason_code if len(field_results) == 1 else "RECORD_FIELDS_LANGUAGE_FAIL"
            explanation = (
                field_results[0].explanation
                if len(field_results) == 1
                else f"ไม่ผ่านเกณฑ์ความสอดคล้องของภาษาใน {len(failed_fields)} ฟิลด์: {', '.join(failed_fields[:5])}"
            )
        elif review_fields:
            outcome = LanguageValidationOutcome.NEEDS_HUMAN_REVIEW
            reason_code = field_results[0].reason_code if len(field_results) == 1 else "RECORD_NEEDS_LANGUAGE_REVIEW"
            explanation = (
                field_results[0].explanation
                if len(field_results) == 1
                else f"พบเนื้อหาที่ต้องให้มนุษย์ตรวจสอบความกำกวมทางภาษาในฟิลด์: {', '.join(review_fields[:5])}"
            )
        elif warning_fields:
            outcome = LanguageValidationOutcome.WARNING
            reason_code = field_results[0].reason_code if len(field_results) == 1 else "RECORD_MINOR_LANGUAGE_MIXING"
            explanation = (
                field_results[0].explanation
                if len(field_results) == 1
                else f"พบวลีภาษาอื่นปะปนเล็กน้อยใน {len(warning_fields)} ฟิลด์: {', '.join(warning_fields[:5])}"
            )
        else:
            outcome = LanguageValidationOutcome.PASS
            reason_code = "RECORD_LANGUAGE_CONSISTENT"
            explanation = f"ทุกฟิลด์ ({len(field_results)} ฟิลด์) มีความสอดคล้องกับภาษาเป้าหมาย ({item.target_language.value})"

        return RecordLanguageValidationResult(
            record_id=item.record_id,
            record_type=item.record_type,
            target_language=item.target_language,
            detected_primary_language=agg_lang,
            outcome=outcome,
            reason_code=reason_code,
            explanation=explanation,
            policy_version=LANGUAGE_POLICY_VERSION,
            validator_version=LANGUAGE_VALIDATOR_VERSION,
            thai_proportion=agg_thai_prop,
            english_unmasked_proportion=agg_en_prop,
            allowed_terms_found=all_allowed,
            suspicious_segments=all_suspicious,
            field_results=field_results,
            failed_fields=failed_fields,
            warning_fields=warning_fields,
            validated_at_utc=now_utc,
        )

    @classmethod
    def validate_batch(cls, req: BatchLanguageValidationRequest) -> BatchLanguageValidationResponse:
        results: List[RecordLanguageValidationResult] = []
        pass_c = 0
        warn_c = 0
        fail_c = 0
        review_c = 0
        en_leak_c = 0
        mixed_c = 0

        for item in req.items:
            effective_lang = req.target_language or item.target_language
            merged_terms = list({*(item.extra_allowed_terms or []), *(req.extra_allowed_terms or [])})
            effective_item = RecordLanguageValidationItem(
                record_id=item.record_id,
                target_language=effective_lang,
                record_type=item.record_type,
                original_text=item.original_text,
                structured_payload=item.structured_payload,
                extra_allowed_terms=merged_terms,
            )
            res = cls.validate_record(effective_item)
            results.append(res)

            if res.outcome == LanguageValidationOutcome.PASS:
                pass_c += 1
            elif res.outcome == LanguageValidationOutcome.WARNING:
                warn_c += 1
            elif res.outcome == LanguageValidationOutcome.FAIL:
                fail_c += 1
            elif res.outcome == LanguageValidationOutcome.NEEDS_HUMAN_REVIEW:
                review_c += 1

            if effective_lang == SupportedTargetLanguage.TH and len(res.suspicious_segments) > 0:
                en_leak_c += 1
            if res.detected_primary_language == "mixed":
                mixed_c += 1

        total = len(results)
        rate = round((pass_c / total) * 100.0, 2) if total > 0 else 0.0

        return BatchLanguageValidationResponse(
            summary=BatchLanguageValidationSummary(
                total_records=total,
                pass_count=pass_c,
                warning_count=warn_c,
                fail_count=fail_c,
                needs_human_review_count=review_c,
                consistency_rate=rate,
                english_sentence_leakage_count=en_leak_c,
                mixed_language_count=mixed_c,
                policy_version=LANGUAGE_POLICY_VERSION,
                validator_version=LANGUAGE_VALIDATOR_VERSION,
            ),
            results=results,
        )
