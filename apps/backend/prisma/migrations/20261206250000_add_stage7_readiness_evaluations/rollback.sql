-- Rollback Script for 20261206250000_add_stage7_readiness_evaluations
-- Safely drops Stage 7 additive table, trigger, function, and enums
-- without modifying any pre-existing DataHub or InterviewX tables.

DROP TRIGGER IF EXISTS trg_authentic_readiness_evaluations_invariants ON "authentic_readiness_evaluations";
DROP FUNCTION IF EXISTS fn_enforce_readiness_evaluation_invariants();
DROP TABLE IF EXISTS "authentic_readiness_evaluations";

DROP TYPE IF EXISTS "ReadinessDecisionStatus";
DROP TYPE IF EXISTS "IntendedUseReadinessType";
