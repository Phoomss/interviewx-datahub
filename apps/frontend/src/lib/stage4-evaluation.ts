export type Stage4Provider = 'mock' | 'ollama' | 'gpu_worker' | 'openai' | 'gemini';
export type Stage4ModelVariant = 'base' | 'fine_tuned' | 'local' | 'cloud';

export const STAGE4_TASKS = [
  { id: 'interview_answer_evaluation', label: 'Interview Answer Evaluation (Rubric + Evidence)' },
  { id: 'interview_question_generation', label: 'Interview Question Generation' },
  { id: 'rubric_scoring', label: 'Rubric Scoring' },
  { id: 'explainable_feedback', label: 'Explainable Feedback & Coaching' },
  { id: 'follow_up_question_generation', label: 'Follow-up Question Generation' },
  { id: 'job_relevance', label: 'Job Relevance Assessment' },
  { id: 'structured_output_generation', label: 'Structured JSON Output Compliance' },
] as const;

export const PLAYGROUND_PROMPT_TEMPLATES = [
  {
    id: 'answer_eval_backend',
    label: 'Backend Answer Evaluation (JSON)',
    taskType: 'interview_answer_evaluation',
    expectJson: true,
    systemPrompt:
      'You are InterviewX, an objective evidence-based interview evaluator. Return strict JSON with overall_score, max_score, summary, evidence_quotes, and criterion_scores.',
    prompt:
      'Question: Explain REST API idempotency and how to implement it safely.\nCandidate Answer: I require an Idempotency-Key header and persist the request key and response payload in PostgreSQL with a unique constraint so retries return the original outcome without duplicate side effects.',
  },
  {
    id: 'question_gen_th',
    label: 'Thai Interview Question Generation',
    taskType: 'interview_question_generation',
    expectJson: true,
    systemPrompt:
      'คุณคือ InterviewX ผู้เชี่ยวชาญการออกแบบคำถามสัมภาษณ์งาน ตอบกลับเป็น JSON ที่มี question, expected_evidence และ red_flags',
    prompt:
      'สร้างคำถามสัมภาษณ์ตำแหน่ง Backend Developer ระดับเริ่มต้น เรื่องการออกแบบ Database Index ใน PostgreSQL',
  },
  {
    id: 'feedback_coaching',
    label: 'Explainable Coaching Feedback',
    taskType: 'explainable_feedback',
    expectJson: true,
    systemPrompt:
      'Provide concise, evidence-grounded interview coaching feedback strictly based on the candidate answer.',
    prompt:
      'Question: How do you handle error states in React?\nCandidate Answer: I wrap components in try-catch and log errors to console.',
  },
] as const;

export function formatMetricValue(
  value: number | null | undefined,
  unit = '',
  decimals = 2,
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'UNAVAILABLE';
  }
  const formatted = value.toFixed(decimals);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatRatePercent(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'UNAVAILABLE';
  }
  return `${(value * 100).toFixed(1)}%`;
}

export function formatImprovementDelta(delta: {
  status?: string;
  improvement?: number | null;
  percentage_change?: number | null;
  percentage_point_change?: number | null;
  unit?: string;
  reason?: string | null;
}): string {
  if (delta.status !== 'COMPUTED' || delta.improvement === null || delta.improvement === undefined) {
    return delta.reason ? `UNAVAILABLE (${delta.reason})` : 'UNAVAILABLE';
  }
  const sign = delta.improvement > 0 ? '+' : '';
  if (delta.percentage_point_change !== null && delta.percentage_point_change !== undefined) {
    const ppSign = delta.percentage_point_change > 0 ? '+' : '';
    const pctPart =
      delta.percentage_change !== null && delta.percentage_change !== undefined
        ? ` (${delta.percentage_change > 0 ? '+' : ''}${delta.percentage_change.toFixed(1)}%)`
        : ' (pct N/A: base=0)';
    return `${ppSign}${delta.percentage_point_change.toFixed(1)} pp${pctPart}`;
  }
  const pctPart =
    delta.percentage_change !== null && delta.percentage_change !== undefined
      ? ` (${delta.percentage_change > 0 ? '+' : ''}${delta.percentage_change.toFixed(1)}%)`
      : '';
  return `${sign}${delta.improvement.toFixed(2)} ${delta.unit || ''}${pctPart}`.trim();
}
