-- Rollback Script for 20261206210000_add_stage3_similarity_pairs
-- Safely drops Stage 3 additive table, trigger, function, and enum
-- without modifying any pre-existing DataHub or InterviewX tables.

DROP TRIGGER IF EXISTS trg_authentic_similarity_pairs_invariants ON "authentic_similarity_pairs";
DROP FUNCTION IF EXISTS fn_enforce_similarity_pair_invariants();

DROP TABLE IF EXISTS "authentic_similarity_pairs";

DROP TYPE IF EXISTS "SimilaritySignalType";
