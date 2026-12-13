-- Rollback Script for 20261206230000_add_stage5_diversity_assessments
-- Safely drops Stage 5 additive tables, triggers, functions, and enums
-- without modifying any pre-existing DataHub or InterviewX tables.

DROP TRIGGER IF EXISTS trg_authentic_diversity_findings_invariants ON "authentic_diversity_findings";
DROP FUNCTION IF EXISTS fn_enforce_diversity_finding_invariants();
DROP TABLE IF EXISTS "authentic_diversity_findings";

DROP TRIGGER IF EXISTS trg_authentic_diversity_assessments_invariants ON "authentic_diversity_assessments";
DROP FUNCTION IF EXISTS fn_enforce_diversity_assessment_invariants();
DROP TABLE IF EXISTS "authentic_diversity_assessments";

DROP TYPE IF EXISTS "DiversityAssessmentStatus";
DROP TYPE IF EXISTS "DiversityFindingSeverity";
DROP TYPE IF EXISTS "DiversityFindingType";
DROP TYPE IF EXISTS "DiversityDimension";
