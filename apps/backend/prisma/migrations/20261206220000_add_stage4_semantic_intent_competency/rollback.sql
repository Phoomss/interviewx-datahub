-- Rollback Script for 20261206220000_add_stage4_semantic_intent_competency
-- Safely drops Stage 4 additive tables, triggers, functions, and any Stage 4 similarity pair rows
-- without affecting Stage 1-3 tables or frozen dataset versions.
-- Note: PostgreSQL does not support dropping individual values from an existing ENUM type
-- without recreating the type; SEMANTIC_SIMILARITY / INTENT_SIMILARITY enum labels are harmless
-- if unused and preserve zero-downtime compatibility with Stage 3 rows.

DELETE FROM "authentic_similarity_pairs"
 WHERE "signal_type" IN ('SEMANTIC_SIMILARITY', 'INTENT_SIMILARITY');

DROP TRIGGER IF EXISTS trg_authentic_intent_competency_invariants ON "authentic_record_intent_competencies";
DROP FUNCTION IF EXISTS fn_enforce_intent_competency_invariants();
DROP TABLE IF EXISTS "authentic_record_intent_competencies";

DROP TRIGGER IF EXISTS trg_authentic_embedding_cache_invariants ON "authentic_embedding_cache";
DROP FUNCTION IF EXISTS fn_enforce_embedding_cache_invariants();
DROP TABLE IF EXISTS "authentic_embedding_cache";
