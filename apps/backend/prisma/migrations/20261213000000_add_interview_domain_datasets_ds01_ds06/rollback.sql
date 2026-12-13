-- Safe Rollback for 20261213000000_add_interview_domain_datasets_ds01_ds06
BEGIN;

DROP TRIGGER IF EXISTS trg_ds01_published_immutable ON "interview_role_competencies";
DROP TRIGGER IF EXISTS trg_ds02_published_immutable ON "interview_technical_knowledge";
DROP TRIGGER IF EXISTS trg_ds03_published_immutable ON "interview_question_bank_items";
DROP TRIGGER IF EXISTS trg_ds04_published_immutable ON "interview_rubric_anchors";
DROP TRIGGER IF EXISTS trg_ds05_published_immutable ON "interview_reference_answers";
DROP TRIGGER IF EXISTS trg_ds06_published_immutable ON "interview_evaluation_cases";
DROP FUNCTION IF EXISTS fn_prevent_published_interview_record_mutation();

DROP TABLE IF EXISTS "core_dataset_export_bundles";
DROP TABLE IF EXISTS "interview_evaluation_cases";
DROP TABLE IF EXISTS "interview_reference_answers";
DROP TABLE IF EXISTS "interview_rubric_anchors";
DROP TABLE IF EXISTS "interview_question_bank_items";
DROP TABLE IF EXISTS "interview_technical_knowledge";
DROP TABLE IF EXISTS "interview_role_competencies";

DROP TYPE IF EXISTS "CoreBundleStatus";
DROP TYPE IF EXISTS "CoreRubricDimension";
DROP TYPE IF EXISTS "InterviewDatasetLifecycle";
DROP TYPE IF EXISTS "InterviewDifficulty";
DROP TYPE IF EXISTS "InterviewQuestionType";
DROP TYPE IF EXISTS "KnowledgeScopeType";
DROP TYPE IF EXISTS "InterviewCareerStage";
DROP TYPE IF EXISTS "InterviewDatasetFamily";

COMMIT;
