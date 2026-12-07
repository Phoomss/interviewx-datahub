-- Rollback Script for 20261206200000_add_stage2_language_governance
-- Safely drops Stage 2 additive tables, triggers, functions, and enums
-- without modifying any pre-existing DataHub or InterviewX tables.

DROP TRIGGER IF EXISTS trg_authentic_derived_records_invariants ON "authentic_derived_records";
DROP FUNCTION IF EXISTS fn_enforce_derived_record_invariants();

DROP TABLE IF EXISTS "authentic_derived_records";
DROP TABLE IF EXISTS "authentic_record_quality_flags";

DROP TYPE IF EXISTS "DerivedTransformationType";
DROP TYPE IF EXISTS "QualityReviewStatus";
DROP TYPE IF EXISTS "QualityValidationOutcome";
