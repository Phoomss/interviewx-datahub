-- Rollback Script for 20261206240000_add_stage6_central_quality_assessment
-- Safely drops Stage 6 additive tables, triggers, functions, and enums
-- without modifying any pre-existing DataHub or InterviewX tables.

DROP TRIGGER IF EXISTS trg_authentic_quality_review_history_immutable ON "authentic_quality_review_history";
DROP FUNCTION IF EXISTS fn_enforce_quality_review_history_immutable();
DROP TABLE IF EXISTS "authentic_quality_review_history";

DROP TRIGGER IF EXISTS trg_authentic_quality_assessments_invariants ON "authentic_quality_assessments";
DROP FUNCTION IF EXISTS fn_enforce_quality_assessment_invariants();
DROP TABLE IF EXISTS "authentic_quality_assessments";

DROP TYPE IF EXISTS "HumanReviewWorkflowState";
DROP TYPE IF EXISTS "DatasetQualityAssessmentStatus";
