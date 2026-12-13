import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  EvaluationDimensionCategory,
  EvaluationFrameworkType,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateCompetencyDto,
  CreateEvaluationDimensionDto,
  CreateEvaluationFrameworkDto,
  CreateFlexibleRubricDto,
  LinkQuestionEvaluationDto,
} from './dto/multidimensional.dto';

export const DEFAULT_EVALUATION_DIMENSIONS: Array<{
  code: string;
  name: string;
  nameTh: string;
  category: EvaluationDimensionCategory;
  description: string;
}> = [
  { code: 'BEHAVIORAL_COMPETENCY', name: 'Behavioral Competency', nameTh: 'สมรรถนะเชิงพฤติกรรม', category: 'BEHAVIORAL', description: 'Past behavior indicators, actions taken, and reflective outcomes in workplace scenarios.' },
  { code: 'TECHNICAL_COMPETENCY', name: 'Technical Competency', nameTh: 'สมรรถนะทางเทคนิค', category: 'TECHNICAL', description: 'Role-specific technical correctness, tools, architecture, and engineering fundamentals.' },
  { code: 'PROBLEM_SOLVING', name: 'Problem-solving', nameTh: 'การแก้ปัญหา', category: 'COGNITIVE', description: 'Structured decomposition, root-cause isolation, trade-offs, and practical resolution.' },
  { code: 'CRITICAL_THINKING', name: 'Critical Thinking', nameTh: 'การคิดเชิงวิพากษ์', category: 'COGNITIVE', description: 'Objective evaluation of assumptions, constraints, risks, and counter-arguments.' },
  { code: 'COMMUNICATION', name: 'Communication', nameTh: 'การสื่อสาร', category: 'COMMUNICATION', description: 'Clarity, logical flow, audience alignment, and concise technical or non-technical explanation.' },
  { code: 'DECISION_MAKING', name: 'Decision-making', nameTh: 'การตัดสินใจ', category: 'COGNITIVE', description: 'Evidence-backed judgment under uncertainty and prioritization of trade-offs.' },
  { code: 'ADAPTABILITY', name: 'Adaptability', nameTh: 'ความยืดหยุ่นและการปรับตัว', category: 'BEHAVIORAL', description: 'Constructive response to changing requirements, ambiguity, or unexpected blockers.' },
  { code: 'LEARNING_AGILITY', name: 'Learning Agility', nameTh: 'ความสามารถในการเรียนรู้เร็ว', category: 'COGNITIVE', description: 'Ability to acquire new tools, apply feedback, and transfer knowledge to novel problems.' },
  { code: 'LEADERSHIP', name: 'Leadership', nameTh: 'ภาวะผู้นำ', category: 'LEADERSHIP', description: 'Guiding direction, mentoring peers, and taking initiative beyond immediate scope.' },
  { code: 'COLLABORATION', name: 'Collaboration', nameTh: 'การทำงานร่วมกับผู้อื่น', category: 'BEHAVIORAL', description: 'Cross-functional teamwork, code review etiquette, and shared goal alignment.' },
  { code: 'ETHICS_PROFESSIONALISM', name: 'Ethics & Professionalism', nameTh: 'จริยธรรมและความเป็นมืออาชีพ', category: 'PROFESSIONALISM', description: 'Data privacy awareness, integrity, honesty about limitations, and professional conduct.' },
  { code: 'ROLE_SPECIFIC_KNOWLEDGE', name: 'Role-specific Knowledge', nameTh: 'ความรู้เฉพาะตำแหน่งงาน', category: 'DOMAIN_SPECIFIC', description: 'Depth in domain-specific protocols, frameworks, standards, and operational practices.' },
  { code: 'ANALYTICAL_THINKING', name: 'Analytical Thinking', nameTh: 'การคิดวิเคราะห์', category: 'COGNITIVE', description: 'Quantitative reasoning, debugging trace analysis, and systematic comparison.' },
  { code: 'CREATIVITY_INNOVATION', name: 'Creativity & Innovation', nameTh: 'ความคิดสร้างสรรค์และนวัตกรรม', category: 'COGNITIVE', description: 'Original yet pragmatic approaches to improve UX, efficiency, or engineering design.' },
  { code: 'CONFLICT_RESOLUTION', name: 'Conflict Resolution', nameTh: 'การจัดการความขัดแย้ง', category: 'LEADERSHIP', description: 'Constructive negotiation and de-escalation when technical or team disagreements arise.' },
  { code: 'TIME_MANAGEMENT', name: 'Time Management', nameTh: 'การบริหารเวลา', category: 'PROFESSIONALISM', description: 'Estimation, scope prioritization, and meeting deadlines without sacrificing quality.' },
  { code: 'OWNERSHIP_ACCOUNTABILITY', name: 'Ownership & Accountability', nameTh: 'ความรับผิดชอบและเป็นเจ้าของงาน', category: 'PROFESSIONALISM', description: 'Following through from diagnosis to post-release verification and owning mistakes.' },
];

export const DEFAULT_EVALUATION_FRAMEWORKS: Array<{
  frameworkCode: string;
  name: string;
  nameTh: string;
  frameworkType: EvaluationFrameworkType;
  description: string;
  configurationJson: Record<string, unknown>;
}> = [
  {
    frameworkCode: 'FW-STAR-BEHAVIORAL',
    name: 'STAR-based Behavioral Assessment',
    nameTh: 'การประเมินพฤติกรรมแบบ STAR',
    frameworkType: 'STAR_BEHAVIORAL',
    description: 'Optional behavioral framework evaluating Situation, Task, Action, and Result with observable evidence.',
    configurationJson: { components: ['Situation', 'Task', 'Action', 'Result'], mandatoryForAllQuestions: false, evidencePolicy: 'strict_no_inference' },
  },
  {
    frameworkCode: 'FW-COMPETENCY',
    name: 'Competency-based Assessment',
    nameTh: 'การประเมินตามสมรรถนะ',
    frameworkType: 'COMPETENCY_BASED',
    description: 'Evaluates demonstrated proficiency levels against role competencies and observable behavioral indicators.',
    configurationJson: { proficiencyLevels: ['NOVICE', 'FOUNDATIONAL', 'INTERMEDIATE', 'PROFICIENT', 'EXPERT'], evidencePolicy: 'strict_no_inference' },
  },
  {
    frameworkCode: 'FW-TECHNICAL',
    name: 'Technical Assessment',
    nameTh: 'การประเมินทักษะทางเทคนิค',
    frameworkType: 'TECHNICAL',
    description: 'Assesses technical accuracy, engineering trade-offs, code/design quality, and performance/security considerations.',
    configurationJson: { criteria: ['Technical Correctness', 'Problem-Solving Approach', 'Code & Design Quality', 'Performance & Security'], starRequired: false },
  },
  {
    frameworkCode: 'FW-PROBLEM-SOLVING',
    name: 'Problem-solving Assessment',
    nameTh: 'การประเมินการแก้ปัญหาเชิงระบบ',
    frameworkType: 'PROBLEM_SOLVING',
    description: 'Evaluates root-cause decomposition, hypothesis testing, edge-case coverage, and verification.',
    configurationJson: { criteria: ['Decomposition', 'Root Cause Reasoning', 'Edge Cases', 'Verification Strategy'], starRequired: false },
  },
  {
    frameworkCode: 'FW-SJT',
    name: 'Situational Judgment Assessment',
    nameTh: 'การประเมินการตัดสินใจตามสถานการณ์ (SJT)',
    frameworkType: 'SITUATIONAL_JUDGMENT',
    description: 'Measures prioritization, stakeholder communication, and risk mitigation in hypothetical workplace scenarios.',
    configurationJson: { criteria: ['Risk Identification', 'Prioritization Logic', 'Stakeholder Alignment', 'Actionability'], starRequired: false },
  },
  {
    frameworkCode: 'FW-CASE-BASED',
    name: 'Case-based Assessment',
    nameTh: 'การประเมินจากกรณีศึกษา',
    frameworkType: 'CASE_BASED',
    description: 'Evaluates end-to-end system or feature design given realistic constraints and requirements.',
    configurationJson: { criteria: ['Requirement Clarification', 'Architecture Trade-offs', 'Scalability & Reliability', 'Practicality'], starRequired: false },
  },
  {
    frameworkCode: 'FW-KNOWLEDGE',
    name: 'Knowledge-based Assessment',
    nameTh: 'การประเมินความรู้พื้นฐานและแนวคิด',
    frameworkType: 'KNOWLEDGE_BASED',
    description: 'Verifies conceptual accuracy, mental models, and ability to contrast related technical concepts.',
    configurationJson: { criteria: ['Conceptual Accuracy', 'Terminology Precision', 'Real-world Application', 'Misconception Avoidance'], starRequired: false },
  },
  {
    frameworkCode: 'FW-COMMUNICATION',
    name: 'Communication Assessment',
    nameTh: 'การประเมินทักษะการสื่อสาร',
    frameworkType: 'COMMUNICATION',
    description: 'Evaluates clarity, logical structure, relevance to the prompt, and explanation quality.',
    configurationJson: { criteria: ['Clarity', 'Structure', 'Relevance', 'Explanation Quality'], starRequired: false },
  },
  {
    frameworkCode: 'FW-CUSTOM-TEMPLATE',
    name: 'Custom Configurable Framework',
    nameTh: 'กรอบการประเมินแบบกำหนดเอง',
    frameworkType: 'CUSTOM',
    description: 'Extensible framework template allowing teams to configure custom dimensions and scoring scales without DB schema edits.',
    configurationJson: { extensible: true, customCriteriaAllowed: true },
  },
];

@Injectable()
export class EvaluationFrameworkService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Idempotently ensures the 17 standard evaluation dimensions, 9 non-STAR + STAR
   * frameworks, default flexible rubrics with distinct scoring scales, and starter
   * competencies exist without mutating any existing curated records.
   */
  async seedBaselineLibrary(actorId?: string) {
    const dimMap = new Map<string, string>();
    for (const dim of DEFAULT_EVALUATION_DIMENSIONS) {
      const upserted = await this.prisma.interviewEvaluationDimension.upsert({
        where: { code: dim.code },
        update: {},
        create: {
          code: dim.code,
          name: dim.name,
          nameTh: dim.nameTh,
          category: dim.category,
          description: dim.description,
          version: '1.0.0',
        },
      });
      dimMap.set(dim.code, upserted.id);
    }

    const fwMap = new Map<string, string>();
    for (const fw of DEFAULT_EVALUATION_FRAMEWORKS) {
      const upserted = await this.prisma.interviewEvaluationFramework.upsert({
        where: { frameworkCode: fw.frameworkCode },
        update: {},
        create: {
          frameworkCode: fw.frameworkCode,
          name: fw.name,
          nameTh: fw.nameTh,
          frameworkType: fw.frameworkType,
          description: fw.description,
          configurationJson: fw.configurationJson as Prisma.InputJsonValue,
          status: 'VALIDATED',
          version: '1.0.0',
        },
      });
      fwMap.set(fw.frameworkCode, upserted.id);
    }

    // Seed heterogeneous flexible rubrics proving non-identical scoring structures
    const defaultRubrics: Array<{
      rubricCode: string;
      frameworkCode: string;
      name: string;
      description: string;
      scoringScaleJson: Record<string, unknown>;
      criteriaJson: Array<Record<string, unknown>>;
      performanceLevelsJson: Array<Record<string, unknown>>;
      weightsJson: Record<string, number>;
      passingThreshold: number;
      applicabilityJson: Record<string, unknown>;
    }> = [
      {
        rubricCode: 'RUBRIC-TECH-100',
        frameworkCode: 'FW-TECHNICAL',
        name: 'Technical Interview Rubric (0–100 Scale)',
        description: 'Multi-criteria technical evaluation for Frontend, Backend, and QA roles (Non-STAR).',
        scoringScaleJson: { type: 'numeric', min: 0, max: 100, step: 5 },
        criteriaJson: [
          { key: 'technical_correctness', label: 'Technical Correctness', expectedEvidence: ['Accurate protocol/API semantics', 'No critical factual errors'] },
          { key: 'problem_solving_approach', label: 'Problem-solving Approach', expectedEvidence: ['Clear step-by-step diagnosis', 'Identifies edge cases'] },
          { key: 'code_quality', label: 'Code & Design Quality', expectedEvidence: ['Maintainable structure', 'Clean separation of concerns'] },
          { key: 'performance_considerations', label: 'Performance & Security', expectedEvidence: ['Mentions latency/indexing/validation trade-offs'] },
        ],
        performanceLevelsJson: [
          { level: 'EXCELLENT', range: '85-100', description: 'Deeply accurate with concrete trade-offs and edge-case awareness.' },
          { level: 'PROFICIENT', range: '70-84', description: 'Accurate and structured with minor omissions.' },
          { level: 'DEVELOPING', range: '50-69', description: 'Partially accurate; misses key concepts or trade-offs.' },
          { level: 'INSUFFICIENT', range: '0-49', description: 'Inaccurate, vague, or unsupported claims.' },
        ],
        weightsJson: { technical_correctness: 0.35, problem_solving_approach: 0.25, code_quality: 0.2, performance_considerations: 0.2 },
        passingThreshold: 70,
        applicabilityJson: { roles: ['frontend_developer', 'backend_developer', 'qa_software_tester'], experienceLevels: ['INTERNSHIP', 'ENTRY_LEVEL', 'FRESH_GRAD', 'JUNIOR'] },
      },
      {
        rubricCode: 'RUBRIC-STAR-5PT',
        frameworkCode: 'FW-STAR-BEHAVIORAL',
        name: 'STAR Behavioral Rubric (1–5 Likert Scale)',
        description: 'Behavioral evaluation anchored on Situation, Task, Action, and Result evidence.',
        scoringScaleJson: { type: 'likert', min: 1, max: 5, step: 1 },
        criteriaJson: [
          { key: 'situation', label: 'Situation', expectedEvidence: ['Concrete context and stakes'] },
          { key: 'task', label: 'Task', expectedEvidence: ['Clear personal responsibility'] },
          { key: 'action', label: 'Action', expectedEvidence: ['Specific steps personally executed'] },
          { key: 'result', label: 'Result', expectedEvidence: ['Measurable outcome or concrete learning'] },
        ],
        performanceLevelsJson: [
          { level: '5', range: '5', description: 'Complete STAR with quantified impact and deep reflection.' },
          { level: '4', range: '4', description: 'Clear STAR with strong personal action evidence.' },
          { level: '3', range: '3', description: 'Adequate context and action; result partially articulated.' },
          { level: '2', range: '2', description: 'High-level generalities; weak personal action.' },
          { level: '1', range: '1', description: 'Missing concrete example or unsupported claims.' },
        ],
        weightsJson: { situation: 0.15, task: 0.2, action: 0.4, result: 0.25 },
        passingThreshold: 3.5,
        applicabilityJson: { questionTypes: ['BEHAVIORAL'], experienceLevels: ['INTERNSHIP', 'ENTRY_LEVEL', 'FRESH_GRAD', 'JUNIOR', 'MID_LEVEL'] },
      },
      {
        rubricCode: 'RUBRIC-COMM-4PT',
        frameworkCode: 'FW-COMMUNICATION',
        name: 'Communication & Explanation Rubric (1–4 Scale)',
        description: 'Evaluates clarity, structure, relevance, and explanation quality independent of STAR.',
        scoringScaleJson: { type: 'band', min: 1, max: 4, labels: ['Needs Work', 'Developing', 'Clear', 'Exemplary'] },
        criteriaJson: [
          { key: 'clarity', label: 'Clarity', expectedEvidence: ['Unambiguous phrasing', 'Defined technical terms'] },
          { key: 'structure', label: 'Structure', expectedEvidence: ['Logical sequence from summary to details'] },
          { key: 'relevance', label: 'Relevance', expectedEvidence: ['Directly answers the question asked'] },
          { key: 'explanation_quality', label: 'Explanation Quality', expectedEvidence: ['Uses concrete examples or analogies'] },
        ],
        performanceLevelsJson: [
          { level: '4', range: '4', description: 'Crystal-clear, well-structured, concise and audience-adapted.' },
          { level: '3', range: '3', description: 'Clear and relevant with minor verbosity.' },
          { level: '2', range: '2', description: 'Understandable but disorganized or partially off-topic.' },
          { level: '1', range: '1', description: 'Confusing, circular, or fails to answer the prompt.' },
        ],
        weightsJson: { clarity: 0.25, structure: 0.25, relevance: 0.25, explanation_quality: 0.25 },
        passingThreshold: 3.0,
        applicabilityJson: { questionTypes: ['FUNDAMENTAL_TECHNICAL', 'ROLE_SPECIFIC_TECHNICAL', 'SITUATIONAL', 'PROBLEM_SOLVING'] },
      },
    ];

    for (const r of defaultRubrics) {
      const frameworkId = fwMap.get(r.frameworkCode);
      if (!frameworkId) continue;
      await this.prisma.interviewFlexibleRubric.upsert({
        where: { rubricCode_version: { rubricCode: r.rubricCode, version: '1.0.0' } },
        update: {},
        create: {
          rubricCode: r.rubricCode,
          frameworkId,
          name: r.name,
          description: r.description,
          scoringScaleJson: r.scoringScaleJson as Prisma.InputJsonValue,
          criteriaJson: r.criteriaJson as Prisma.InputJsonValue,
          performanceLevelsJson: r.performanceLevelsJson as Prisma.InputJsonValue,
          weightsJson: r.weightsJson as Prisma.InputJsonValue,
          passingThreshold: r.passingThreshold,
          applicabilityJson: r.applicabilityJson as Prisma.InputJsonValue,
          status: 'VALIDATED',
          version: '1.0.0',
        },
      });
    }

    // Seed core Software & IT Competencies linked to configurable dimensions
    const starterCompetencies = [
      { code: 'COMP-API-FUNDAMENTALS', name: 'REST API & HTTP Fundamentals', nameTh: 'พื้นฐาน REST API และ HTTP', dim: 'TECHNICAL_COMPETENCY', cat: 'TECHNICAL' as EvaluationDimensionCategory, indicators: ['Distinguishes idempotent vs non-idempotent HTTP methods', 'Uses proper status codes (2xx/4xx/5xx)', 'Designs clean resource URIs'] },
      { code: 'COMP-WEB-FRONTEND', name: 'Modern Frontend & State Management', nameTh: 'การพัฒนาเว็บส่วนหน้าและการจัดการ State', dim: 'ROLE_SPECIFIC_KNOWLEDGE', cat: 'DOMAIN_SPECIFIC' as EvaluationDimensionCategory, indicators: ['Explains semantic HTML & accessibility', 'Manages component state and rendering lifecycle', 'Handles async data and error states'] },
      { code: 'COMP-DB-SQL', name: 'Relational Database & SQL Indexing', nameTh: 'ฐานข้อมูลเชิงสัมพันธ์และดัชนี SQL', dim: 'TECHNICAL_COMPETENCY', cat: 'TECHNICAL' as EvaluationDimensionCategory, indicators: ['Normalizes relational schemas', 'Explains B-Tree indexes and query plans', 'Prevents SQL injection with parameterized queries'] },
      { code: 'COMP-DEBUG-QA', name: 'Systematic Debugging & Testing', nameTh: 'การดีบักและทดสอบซอฟต์แวร์อย่างเป็นระบบ', dim: 'PROBLEM_SOLVING', cat: 'COGNITIVE' as EvaluationDimensionCategory, indicators: ['Reproduces defects deterministically', 'Designs boundary & negative test cases', 'Writes actionable bug reports'] },
      { code: 'COMP-COLLAB-COMM', name: 'Engineering Collaboration & Communication', nameTh: 'การทำงานร่วมกันและการสื่อสารในทีมพัฒนา', dim: 'COMMUNICATION', cat: 'COMMUNICATION' as EvaluationDimensionCategory, indicators: ['Explains technical trade-offs clearly', 'Gives and receives constructive code review feedback', 'Escalates blockers early'] },
      { code: 'COMP-OWNERSHIP-ETHICS', name: 'Ownership & Data Privacy Awareness', nameTh: 'ความรับผิดชอบและความตระหนักด้านความปลอดภัยข้อมูล', dim: 'ETHICS_PROFESSIONALISM', cat: 'PROFESSIONALISM' as EvaluationDimensionCategory, indicators: ['Protects PII and credentials', 'Acknowledges knowledge gaps honestly', 'Verifies fixes in staging/tests before release'] },
    ];

    for (const c of starterCompetencies) {
      await this.prisma.interviewCompetency.upsert({
        where: { competencyCode: c.code },
        update: {},
        create: {
          competencyCode: c.code,
          name: c.name,
          nameTh: c.nameTh,
          description: `${c.name} — configurable interview competency linked to ${c.dim}.`,
          category: c.cat,
          dimensionId: dimMap.get(c.dim) ?? null,
          indicatorsJson: c.indicators as Prisma.InputJsonValue,
          status: 'VALIDATED',
          version: '1.0.0',
        },
      });
    }

    if (actorId) {
      await this.prisma.auditLog.create({
        data: {
          userId: actorId,
          action: 'MULTIDIM_LIBRARY_SEEDED',
          entityName: 'InterviewEvaluationFramework',
          entityId: 'baseline-v1',
          payloadDiff: {
            dimensionsCount: DEFAULT_EVALUATION_DIMENSIONS.length,
            frameworksCount: DEFAULT_EVALUATION_FRAMEWORKS.length,
            rubricsCount: defaultRubrics.length,
            competenciesCount: starterCompetencies.length,
          } as Prisma.InputJsonValue,
        },
      });
    }

    return this.getFullLibrarySummary();
  }

  async getFullLibrarySummary() {
    const [dimensions, competencies, frameworks, rubrics] = await Promise.all([
      this.prisma.interviewEvaluationDimension.findMany({ orderBy: [{ category: 'asc' }, { name: 'asc' }] }),
      this.prisma.interviewCompetency.findMany({
        include: { dimension: true, _count: { select: { questionLinks: true } } },
        orderBy: { competencyCode: 'asc' },
      }),
      this.prisma.interviewEvaluationFramework.findMany({
        include: { _count: { select: { rubrics: true, questionLinks: true } } },
        orderBy: { frameworkCode: 'asc' },
      }),
      this.prisma.interviewFlexibleRubric.findMany({
        include: { framework: true, _count: { select: { questionLinks: true } } },
        orderBy: [{ rubricCode: 'asc' }, { version: 'desc' }],
      }),
    ]);

    return {
      nonStarSupported: true,
      starMandatory: false,
      counts: {
        dimensions: dimensions.length,
        competencies: competencies.length,
        frameworks: frameworks.length,
        rubrics: rubrics.length,
      },
      dimensions,
      competencies,
      frameworks,
      rubrics,
    };
  }

  async createDimension(dto: CreateEvaluationDimensionDto, actorId: string) {
    const existing = await this.prisma.interviewEvaluationDimension.findUnique({ where: { code: dto.code } });
    if (existing) throw new ConflictException(`Dimension code '${dto.code}' already exists.`);
    const created = await this.prisma.interviewEvaluationDimension.create({
      data: {
        code: dto.code.trim().toUpperCase(),
        name: dto.name.trim(),
        nameTh: dto.nameTh?.trim() ?? null,
        description: dto.description.trim(),
        category: dto.category ?? 'CUSTOM',
        version: dto.version ?? '1.0.0',
      },
    });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'EVAL_DIMENSION_CREATED', entityName: 'InterviewEvaluationDimension', entityId: created.id, payloadDiff: { code: created.code } as Prisma.InputJsonValue },
    });
    return created;
  }

  async createCompetency(dto: CreateCompetencyDto, actorId: string) {
    const existing = await this.prisma.interviewCompetency.findUnique({ where: { competencyCode: dto.competencyCode } });
    if (existing) throw new ConflictException(`Competency '${dto.competencyCode}' already exists.`);
    const created = await this.prisma.interviewCompetency.create({
      data: {
        competencyCode: dto.competencyCode.trim().toUpperCase(),
        name: dto.name.trim(),
        nameTh: dto.nameTh?.trim() ?? null,
        description: dto.description.trim(),
        category: dto.category ?? 'TECHNICAL',
        dimensionId: dto.dimensionId ?? null,
        indicatorsJson: (dto.indicators ?? []) as Prisma.InputJsonValue,
        status: 'NORMALIZED',
        version: dto.version ?? '1.0.0',
      },
    });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'COMPETENCY_CREATED', entityName: 'InterviewCompetency', entityId: created.id, payloadDiff: { code: created.competencyCode } as Prisma.InputJsonValue },
    });
    return created;
  }

  async createFramework(dto: CreateEvaluationFrameworkDto, actorId: string) {
    const existing = await this.prisma.interviewEvaluationFramework.findUnique({ where: { frameworkCode: dto.frameworkCode } });
    if (existing) throw new ConflictException(`Framework '${dto.frameworkCode}' already exists.`);
    const created = await this.prisma.interviewEvaluationFramework.create({
      data: {
        frameworkCode: dto.frameworkCode.trim().toUpperCase(),
        name: dto.name.trim(),
        nameTh: dto.nameTh?.trim() ?? null,
        description: dto.description.trim(),
        frameworkType: dto.frameworkType,
        configurationJson: (dto.configuration ?? {}) as Prisma.InputJsonValue,
        status: 'NORMALIZED',
        version: dto.version ?? '1.0.0',
      },
    });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'EVAL_FRAMEWORK_CREATED', entityName: 'InterviewEvaluationFramework', entityId: created.id, payloadDiff: { code: created.frameworkCode, type: created.frameworkType } as Prisma.InputJsonValue },
    });
    return created;
  }

  async createFlexibleRubric(dto: CreateFlexibleRubricDto, actorId: string) {
    const fw = await this.prisma.interviewEvaluationFramework.findUnique({ where: { id: dto.frameworkId } });
    if (!fw) throw new NotFoundException(`EvaluationFramework '${dto.frameworkId}' not found.`);

    if (dto.weights && Object.keys(dto.weights).length > 0) {
      const sum = Object.values(dto.weights).reduce((acc, v) => acc + Number(v || 0), 0);
      if (sum <= 0 || sum > 100.01) {
        throw new BadRequestException(`Rubric weights sum (${sum}) must be positive and <= 100 (or normalized 1.0).`);
      }
    }

    const created = await this.prisma.interviewFlexibleRubric.create({
      data: {
        rubricCode: dto.rubricCode.trim().toUpperCase(),
        frameworkId: dto.frameworkId,
        name: dto.name.trim(),
        description: dto.description?.trim() ?? null,
        scoringScaleJson: dto.scoringScale as Prisma.InputJsonValue,
        criteriaJson: dto.criteria as Prisma.InputJsonValue,
        performanceLevelsJson: dto.performanceLevels as Prisma.InputJsonValue,
        weightsJson: (dto.weights ?? {}) as Prisma.InputJsonValue,
        passingThreshold: dto.passingThreshold ?? null,
        applicabilityJson: (dto.applicability ?? {}) as Prisma.InputJsonValue,
        status: 'NORMALIZED',
        version: dto.version ?? '1.0.0',
      },
    });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'FLEXIBLE_RUBRIC_CREATED', entityName: 'InterviewFlexibleRubric', entityId: created.id, payloadDiff: { rubricCode: created.rubricCode, frameworkId: created.frameworkId } as Prisma.InputJsonValue },
    });
    return created;
  }

  /**
   * Associates a question with multiple competencies, multiple frameworks (STAR or Non-STAR),
   * flexible rubrics, and structured expected evidence signals.
   */
  async linkQuestionEvaluation(
    questionRecordId: string,
    dto: LinkQuestionEvaluationDto,
    actorId: string,
  ) {
    const question = await this.prisma.interviewQuestionBankItem.findUnique({
      where: { id: questionRecordId },
    });
    if (!question) throw new NotFoundException(`Question '${questionRecordId}' not found.`);
    if (question.lifecycleStatus === 'PUBLISHED') {
      throw new ConflictException('Cannot modify evaluation links on a PUBLISHED immutable question.');
    }

    if (dto.competencyIds?.length) {
      for (const competencyId of dto.competencyIds) {
        await this.prisma.interviewQuestionCompetency.upsert({
          where: { questionId_competencyId: { questionId: questionRecordId, competencyId } },
          update: {},
          create: { questionId: questionRecordId, competencyId },
        });
      }
    }

    if (dto.frameworkIds?.length) {
      for (const frameworkId of dto.frameworkIds) {
        await this.prisma.interviewQuestionFramework.upsert({
          where: { questionId_frameworkId: { questionId: questionRecordId, frameworkId } },
          update: { isPrimary: dto.primaryFrameworkId === frameworkId },
          create: {
            questionId: questionRecordId,
            frameworkId,
            isPrimary: dto.primaryFrameworkId === frameworkId,
          },
        });
      }
    }

    if (dto.rubricIds?.length) {
      for (const rubricId of dto.rubricIds) {
        const rubric = await this.prisma.interviewFlexibleRubric.findUnique({ where: { id: rubricId } });
        if (!rubric) throw new NotFoundException(`Rubric '${rubricId}' not found.`);
        await this.prisma.interviewQuestionRubric.upsert({
          where: { questionId_rubricId: { questionId: questionRecordId, rubricId } },
          update: { rubricVersion: rubric.version },
          create: { questionId: questionRecordId, rubricId, rubricVersion: rubric.version },
        });
      }
    }

    if (dto.expectedSignals) {
      await this.prisma.interviewQuestionBankItem.update({
        where: { id: questionRecordId },
        data: { expectedSignalsJson: dto.expectedSignals as unknown as Prisma.InputJsonValue },
      });
    }

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: 'QUESTION_EVAL_MODEL_LINKED',
        entityName: 'InterviewQuestionBankItem',
        entityId: questionRecordId,
        payloadDiff: {
          competencyCount: dto.competencyIds?.length ?? 0,
          frameworkCount: dto.frameworkIds?.length ?? 0,
          rubricCount: dto.rubricIds?.length ?? 0,
          signalsCount: dto.expectedSignals?.length ?? 0,
        } as Prisma.InputJsonValue,
      },
    });

    return this.prisma.interviewQuestionBankItem.findUnique({
      where: { id: questionRecordId },
      include: {
        competencyLinks: { include: { competency: true } },
        frameworkLinks: { include: { framework: true } },
        rubricLinks: { include: { rubric: true } },
      },
    });
  }
}
