"""Versioned Prompt Registry for Option A AI Workflow (DEC-04).

Provides deterministic SHA-256 prompt hashes compatible with InterviewX Core's
`content.ai_config_versions.prompt_hash` without requiring LangChain.
"""

from __future__ import annotations

import hashlib
from dataclasses import dataclass
from typing import Dict, List


@dataclass(frozen=True)
class PromptTemplateSpec:
    prompt_key: str
    version: str
    description: str
    template: str
    prompt_hash: str


def compute_prompt_hash(template: str, version: str) -> str:
    """Computes a deterministic SHA-256 fingerprint over prompt version + template."""
    payload = f"{version}::{template}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def _spec(prompt_key: str, version: str, description: str, template: str) -> PromptTemplateSpec:
    return PromptTemplateSpec(
        prompt_key=prompt_key,
        version=version,
        description=description,
        template=template,
        prompt_hash=compute_prompt_hash(template, version),
    )


_REGISTRY: Dict[str, PromptTemplateSpec] = {
    "ds03_question_draft": _spec(
        prompt_key="ds03_question_draft",
        version="1.0.0",
        description="Drafts an internship/entry-level Software & IT interview question (DS03) strictly marked PENDING_REVIEW.",
        template=(
            "You are a Senior Software Engineering Interview Designer for InterviewX.\n"
            "Draft ONE structured interview question in JSON for role='{role_id}', "
            "career_stage='{career_stage}', question_type='{question_type}', "
            "competency='{competency_id}', difficulty='{difficulty}', locale='{locale}'.\n"
            "Ground the question in topic='{topic_summary}'.\n"
            "Return JSON with keys: question_text, expected_concepts (string[3..6]), follow_up_questions (string[1..3]).\n"
            "Language rule: match locale strictly without mixing unnecessary English into Thai sentences."
        ),
    ),
    "ds05_reference_answer_draft": _spec(
        prompt_key="ds05_reference_answer_draft",
        version="1.0.0",
        description="Drafts a multi-path reference answer (DS05) with acceptable_alternatives and optional STAR components.",
        template=(
            "You are a Senior Software Engineering Mentor for InterviewX.\n"
            "For question='{question_text}' (expected_concepts={expected_concepts}, locale='{locale}', structure='{answer_structure}'),\n"
            "draft a high-quality reference answer JSON.\n"
            "Return JSON with keys: reference_answer, key_points (string[]), "
            "acceptable_alternatives (string[1..3]), common_mistakes (string[1..3]), "
            "and star_components (object with situation, task, action, result or null if technical).\n"
            "Never claim there is only one valid answer."
        ),
    ),
    "resume_deep_extraction": _spec(
        prompt_key="resume_deep_extraction",
        version="1.0.0",
        description="Structured CV/Resume extraction prompt used by LlmExtractorService.",
        template="EXTRACTION_SYSTEM_PROMPT_V1",
    ),
    "synthetic_universal_enhancement": _spec(
        prompt_key="synthetic_universal_enhancement",
        version="1.0.0",
        description="Language-governed synthetic record enhancement prompt.",
        template="SYNTHETIC_ENHANCER_V1",
    ),
}


def get_prompt(prompt_key: str) -> PromptTemplateSpec:
    if prompt_key not in _REGISTRY:
        raise KeyError(f"Prompt '{prompt_key}' is not registered in PromptRegistry.")
    return _REGISTRY[prompt_key]


def list_prompts() -> List[PromptTemplateSpec]:
    return list(_REGISTRY.values())
