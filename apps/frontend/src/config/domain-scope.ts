export const ACTIVE_DOMAIN_NAME = "Software & IT Internship / Entry-level Interview";

export const WAVE_1_ROLE_KEYS = ["frontend_developer", "backend_developer"] as const;
export const WAVE_1_5_ROLE_KEYS = ["qa_software_tester"] as const;
export const FUTURE_ROLE_KEYS = ["fullstack_developer", "data_analyst", "it_support"] as const;

export const INTERVIEW_12_QUALITY_DIMENSIONS = [
  "SOURCE_VALIDITY",
  "SOURCE_TRACEABILITY",
  "DATA_COMPLETENESS",
  "TECHNICAL_ACCURACY",
  "QUESTION_QUALITY",
  "QUESTION_DUPLICATION",
  "COMPETENCY_ALIGNMENT",
  "RUBRIC_CONSISTENCY",
  "REFERENCE_ANSWER_QUALITY",
  "EVALUATION_DATASET_QUALITY",
  "VERSION_INTEGRITY",
  "LICENSE_USAGE_COMPLIANCE",
] as const;

export const EXPERT_REVIEW_7_CRITERIA = [
  { key: "technicalAccuracyChecked", label: "Technical Accuracy (ความถูกต้องทางเทคนิค)" },
  { key: "questionClarityChecked", label: "Question Clarity (ความชัดเจนและระดับความยาก)" },
  { key: "competencyAlignmentChecked", label: "Competency Alignment (ตรงกับ Role/Competency)" },
  { key: "expectedConceptsChecked", label: "Expected Concepts (แนวคิดหลักครบถ้วน)" },
  { key: "rubricDimensionsChecked", label: "Rubric Dimensions (ตรง 4 มิติ 0–100)" },
  { key: "scoreAnchorsChecked", label: "Score Anchors (เกณฑ์คะแนนแต่ละช่วงชัดเจน)" },
  { key: "referenceAnswerChecked", label: "Reference Answer & STAR (มีทางเลือกที่ยอมรับได้)" },
] as const;

export type RoleScopeStatus =
  | "ACTIVE_MVP_WAVE_1"
  | "WAVE_1_5_PLANNED"
  | "FUTURE_DOMAIN"
  | "DEFERRED_NON_IT";

export function classifyRoleScope(roleKey: string): RoleScopeStatus {
  const key = (roleKey || "").trim().toLowerCase();
  if ((WAVE_1_ROLE_KEYS as readonly string[]).includes(key)) return "ACTIVE_MVP_WAVE_1";
  if ((WAVE_1_5_ROLE_KEYS as readonly string[]).includes(key)) return "WAVE_1_5_PLANNED";
  if ((FUTURE_ROLE_KEYS as readonly string[]).includes(key)) return "FUTURE_DOMAIN";
  return "DEFERRED_NON_IT";
}

export function passesNfr02Gate(pearsonR: number | null, mae: number | null): boolean {
  if (pearsonR === null || mae === null) return false;
  return pearsonR >= 0.7 && mae <= 15;
}
