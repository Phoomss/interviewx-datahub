# Critical Fix Report — Interview Question Repetition & Diversity Pipeline

**Status:** IMPLEMENTED & VERIFIED  
**Scope:** FastAPI AI Service (`question_diversity_engine.py`, `universal_generator.py`, `llm_synthetic_enhancer.py`, `synthetic.py`) + NestJS Backend (`synthetic.service.ts`) + Next.js Frontend (`/synthetic`)

---

## 1. Exact Root Causes Identified (From Source Inspection)

1. **Single Static Bank Template Per Role (`software_it_banks.py` & `interview_banks.py`):** Only 1 static template existed per role (`frontend`, `backend`, `qa`), and `full` / `software` / `developer` all routed to the same single `"backend"` question.
2. **Stateless Batch Loop Without Blueprints (`universal_generator.py`):** `generate_batch()` looped `range(req.batch_size)` calling `generate_interview_question(req)` identically on each iteration, producing verbatim copies for `batch_size > 1`.
3. **Identical LLM Prompt (`llm_synthetic_enhancer.py`):** When an LLM key was present, `_build_prompt()` sent the exact same base question and prompt instructions with zero subskill/focus differentiation or avoidance list, relying only on `temperature=0.7`.
4. **Ignored `skills` & Missing Validation Loop:** `req.skills` was ignored in `generate_interview_question()`; no intra-batch or cross-batch semantic/intent deduplication or targeted regeneration existed.
5. **Missing Diagnostic Surface:** Backend and `/synthetic` UI did not return/display `requestedCount` vs `generatedCount`, per-question `assessment_focus`, `applicable_evaluation_framework`, or `qualityWarnings`.

---

## 2. Implemented Solution Architecture

```text
Request (Job Role + Skills + Requested Count + Existing Questions)
  │
  ▼
1. Context-Aware Skill Decomposition (decompose_role_and_skills)
   - Adapts subskill sequence per role (Full Stack, Frontend, Backend, QA, Data Analyst, etc.) + selected skill keywords
  │
  ▼
2. Distinct Question Blueprint Planning (generate_question_blueprints)
   - Assigns unique subskill, assessment_focus, question_intent, question_type, scenario,
     question-specific expected_signals, framework (Non-STAR or STAR by intent), and rubric
  │
  ▼
3. Blueprint-Driven Generation + Constrained LLM Enhancement (enhance_with_blueprint)
   - Passes individual blueprint + already-covered focuses & forbidden questions into prompt
  │
  ▼
4. 6-Signal Duplicate & Intent Detection (evaluate_duplicate_signals)
   - Exact hash + lexical Jaccard/cosine + bilingual concept/semantic overlap + intent similarity
     + subskill overlap + scenario similarity -> UNIQUE | EXACT_DUPLICATE | NEAR_DUPLICATE |
     SEMANTIC_DUPLICATE | SAME_INTENT | REQUIRES_REVIEW
  │
  ▼
5. Targeted Single-Slot Regeneration Loop (max_regeneration_retries=3)
   - Preserves already-valid questions untouched; replaces ONLY the duplicate slot with an
     uncovered subskill blueprint; emits explicit quality_warnings if diversity cannot be satisfied
  │
  ▼
6. Quality Metrics & Response Delivery
   - Exact/semantic duplicate rates, intent diversity, subskill/competency coverage,
     relevance, blueprint compliance, regeneration rate, and quality_warnings
```

---

## 3. Verified Test Coverage (Cases A–J)

- **AI Service (`services/ai-service/tests/test_question_diversity_engine.py` + regression suites):** `40/40 passed` (Cases A–J + strict Thai `LanguageConsistencyValidator` on all 10 synthetic generators + Option A & DS01–DS06 tests).
- **Backend (`apps/backend`):** `173/173 passed`, `tsc --noEmit` clean.
- **Frontend (`apps/frontend`):** `3/3 passed`, `tsc --noEmit` clean, `next lint` `0` errors.
