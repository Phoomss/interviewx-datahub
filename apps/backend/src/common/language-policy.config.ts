/**
 * Centralized Language Policy & Formatting Templates for NestJS Backend.
 * Mirrors FastAPI `language_config.py` (`lang-policy-1.0.0`) so controllers and
 * export services never hardcode divergent Thai/English prompts or labels.
 */

export const LANGUAGE_POLICY_VERSION = 'lang-policy-1.0.0';
export const LANGUAGE_VALIDATOR_VERSION = 'lang-validator-1.0.0';

export type SupportedLanguageCode = 'th' | 'en' | 'mixed';

export interface BackendLanguageTemplate {
  code: SupportedLanguageCode;
  displayName: string;
  displayNameTh: string;
  systemRolePrompt: string;
  qaInstruction: string;
  profileInstruction: string;
  labels: {
    question: string;
    intent: string;
    criteria: string;
    summary: string;
    skills: string;
    experience: string;
    answerAnalysisPrefix: string;
    profileOutputBuilder: (skillsList: string, experiencesSummary: string) => string;
  };
}

export const BACKEND_LANGUAGE_TEMPLATES: Record<SupportedLanguageCode, BackendLanguageTemplate> = {
  th: {
    code: 'th',
    displayName: 'Thai',
    displayNameTh: 'ภาษาไทย',
    systemRolePrompt:
      'คุณคือผู้เชี่ยวชาญด้านการสัมภาษณ์งานและประเมินสมรรถนะของระบบ InterviewX ตอบเป็นภาษาไทยที่เป็นธรรมชาติ (คงคำศัพท์เทคนิคมาตรฐานได้ตามความเหมาะสม)',
    qaInstruction: 'วิเคราะห์คำถามสัมภาษณ์ วัตถุประสงค์การวัดผล และประเมินแนวคำตอบของผู้สมัคร',
    profileInstruction: 'วิเคราะห์ทักษะและประวัติการทำงานของผู้สมัครเพื่อประเมินความเหมาะสมกับตำแหน่งงาน',
    labels: {
      question: 'คำถาม',
      intent: 'วัตถุประสงค์การประเมิน',
      criteria: 'เกณฑ์พิจารณาสำคัญ',
      summary: 'สรุปประวัติ',
      skills: 'ทักษะหลัก',
      experience: 'ประสบการณ์ทำงาน',
      answerAnalysisPrefix: 'แนวคำตอบและการวิเคราะห์',
      profileOutputBuilder: (skillsList: string, experiencesSummary: string) =>
        `ผู้สมัครมีทักษะสำคัญด้าน ${skillsList || 'ตามสายวิชาชีพ'} และมีประวัติประสบการณ์ที่สอดคล้องกับเกณฑ์ของ InterviewX:\n${experiencesSummary}`,
    },
  },
  en: {
    code: 'en',
    displayName: 'English',
    displayNameTh: 'ภาษาอังกฤษ',
    systemRolePrompt:
      'You are an expert InterviewX technical interviewer and competency evaluator. Respond strictly in clear, professional English.',
    qaInstruction: 'Analyze the interview question, evaluation objective, and candidate response.',
    profileInstruction: 'Analyze the candidate skills and work history to assess role suitability.',
    labels: {
      question: 'Question',
      intent: 'Evaluation Intent',
      criteria: 'Evaluation Criteria',
      summary: 'Summary',
      skills: 'Key Skills',
      experience: 'Experience History',
      answerAnalysisPrefix: 'Candidate Response / Analysis',
      profileOutputBuilder: (skillsList: string, experiencesSummary: string) =>
        `The candidate demonstrates verified proficiency in ${skillsList || 'domain competencies'} with relevant professional experience:\n${experiencesSummary}`,
    },
  },
  mixed: {
    code: 'mixed',
    displayName: 'Bilingual Thai-English',
    displayNameTh: 'สองภาษา (ไทย-อังกฤษ)',
    systemRolePrompt:
      'คุณคือผู้เชี่ยวชาญการสัมภาษณ์งานสองภาษา (Thai-English) ของระบบ InterviewX',
    qaInstruction: 'วิเคราะห์คำถามและการตอบสัมภาษณ์ของผู้สมัคร',
    profileInstruction: 'วิเคราะห์ทักษะและประวัติการทำงานของผู้สมัคร',
    labels: {
      question: 'คำถาม (Question)',
      intent: 'วัตถุประสงค์ (Intent)',
      criteria: 'เกณฑ์ประเมิน (Criteria)',
      summary: 'สรุปประวัติ (Summary)',
      skills: 'ทักษะ (Skills)',
      experience: 'ประสบการณ์ (Experience)',
      answerAnalysisPrefix: 'ผลการวิเคราะห์ (Analysis)',
      profileOutputBuilder: (skillsList: string, experiencesSummary: string) =>
        `ผู้สมัครมีทักษะด้าน ${skillsList} และประสบการณ์ดังนี้:\n${experiencesSummary}`,
    },
  },
};

export function resolveLanguageTemplate(lang?: string | null): BackendLanguageTemplate {
  const normalized = (lang || 'en').trim().toLowerCase();
  if (normalized === 'th' || normalized.startsWith('th-')) {
    return BACKEND_LANGUAGE_TEMPLATES.th;
  }
  if (normalized === 'mixed') {
    return BACKEND_LANGUAGE_TEMPLATES.mixed;
  }
  return BACKEND_LANGUAGE_TEMPLATES.en;
}
