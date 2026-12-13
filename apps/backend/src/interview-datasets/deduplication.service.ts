import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DeduplicationClassification,
  Prisma,
  QualityReviewStatus,
} from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { ReviewDedupFindingDto } from './dto/multidimensional.dto';

/**
 * Normalizes Thai & English text deterministically:
 * - Strips BOM & zero-width chars
 * - Applies Unicode NFC normalization
 * - Normalizes smart quotes & collapses whitespace
 */
export function normalizeInterviewText(input: string): string {
  return (input || '')
    .replace(/^\uFEFF/, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .normalize('NFC')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function computeNormalizedContentHash(text: string): string {
  const canonical = normalizeInterviewText(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

/**
 * Bilingual Thai + English tokenizer using Intl.Segmenter('th') when supported,
 * with clean regex word fallback so Thai phrases tokenize accurately without external deps.
 */
export function tokenizeThaiEnglish(text: string): string[] {
  const cleaned = normalizeInterviewText(text).toLowerCase();
  const tokens: string[] = [];

  const intlWithSeg = Intl as unknown as {
    Segmenter?: new (
      locale: string,
      opts: { granularity: string },
    ) => { segment: (input: string) => Iterable<{ segment: string; isWordLike?: boolean }> };
  };

  if (typeof Intl !== 'undefined' && typeof intlWithSeg.Segmenter === 'function') {
    try {
      const seg = new intlWithSeg.Segmenter('th', { granularity: 'word' });
      for (const part of seg.segment(cleaned)) {
        if (part.isWordLike) {
          const t = part.segment.trim();
          if (t.length >= 2) tokens.push(t);
        }
      }
      if (tokens.length > 0) return tokens;
    } catch {
      // Fall through to regex tokenizer
    }
  }

  const matches = cleaned.match(/[\p{L}\p{N}_#+-]{2,}/gu) ?? [];
  return matches;
}

export function computeJaccardSimilarity(tokensA: string[], tokensB: string[]): number {
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  if (setA.size === 0 && setB.size === 0) return 1;
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : Number((intersection / union).toFixed(4));
}

export function computeTfIdfCosine(
  tokensA: string[],
  tokensB: string[],
  corpusDocs: string[][],
): number {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const allDocs = corpusDocs.length >= 2 ? corpusDocs : [tokensA, tokensB];
  const docCount = allDocs.length;
  const df = new Map<string, number>();

  for (const doc of allDocs) {
    for (const term of new Set(doc)) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const tf = (tokens: string[]) => {
    const counts = new Map<string, number>();
    for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
    const vec = new Map<string, number>();
    for (const [term, cnt] of counts.entries()) {
      const idf = Math.log((docCount + 1) / ((df.get(term) ?? 0) + 1)) + 1;
      vec.set(term, (cnt / tokens.length) * idf);
    }
    return vec;
  };

  const vecA = tf(tokensA);
  const vecB = tf(tokensB);
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const [term, val] of vecA.entries()) {
    normA += val * val;
    if (vecB.has(term)) dot += val * (vecB.get(term) ?? 0);
  }
  for (const val of vecB.values()) {
    normB += val * val;
  }

  if (normA === 0 || normB === 0) return 0;
  return Number((dot / (Math.sqrt(normA) * Math.sqrt(normB))).toFixed(4));
}

const GENERIC_TEMPLATE_PATTERNS: RegExp[] = [
  /what challenges have you faced in your (job|work|role|career)/i,
  /tell me about a (challenge|difficult situation|conflict|mistake) (at work|in your job|you faced)/i,
  /what (are|is) your (greatest )?(strength|weakness)/i,
  /why do you want to work (here|as a|for this company)/i,
  /where do you see yourself in \d+ years/i,
  /describe a time when you worked in a team/i,
  /คุณเคยเจอ(ปัญหา|อุปสรรค|ความท้าทาย)อะไรในการทำงานบ้าง/i,
  /จุดแข็งและจุดอ่อนของคุณคืออะไร/i,
  /ทำไมถึงอยากทำงานในตำแหน่งนี้/i,
];

const TECHNICAL_DOMAIN_TERMS: ReadonlySet<string> = new Set([
  'http', 'https', 'rest', 'api', 'graphql', 'grpc', 'sql', 'nosql', 'postgresql', 'mysql',
  'redis', 'index', 'indexing', 'btree', 'transaction', 'acid', 'jwt', 'oauth', 'cors', 'csrf',
  'xss', 'dom', 'react', 'nextjs', 'typescript', 'javascript', 'css', 'html', 'flexbox', 'grid',
  'state', 'hooks', 'async', 'await', 'promise', 'event', 'loop', 'closure', 'git', 'branch',
  'rebase', 'merge', 'docker', 'kubernetes', 'ci', 'cd', 'unit', 'integration', 'e2e',
  'regression', 'mock', 'stub', 'boundary', 'equivalence', 'latency', 'throughput', 'cache',
  'caching', 'pagination', 'normalization', 'foreign', 'schema', 'migration', 'deadlock',
  'concurrency', 'microservice', 'monolith', 'idempotent', 'idempotency', 'status', 'cookie',
  'session', 'authentication', 'authorization', 'rbac', 'encryption', 'hash', 'sha256', 'debug',
  'profiling', 'memory', 'leak', 'complexity', 'algorithm', 'sorting', 'hashmap', 'tree',
  'ฐานข้อมูล', 'ดัชนี', 'เอพีไอ', 'แคช', 'คิวรี', 'เทสต์เคส', 'ดีบัก', 'เรสท์',
]);

export interface RoleSpecificityAnalysis {
  roleSpecificityScore: number;
  isGenericTemplate: boolean;
  matchedTechnicalTerms: string[];
  rationale: string;
}

/**
 * Evaluates whether a question claimed as role-specific/technical is genuinely
 * domain-specific or a generic interview template masked behind a role tag.
 */
export function analyzeRoleSpecificity(
  questionText: string,
  questionType: string,
): RoleSpecificityAnalysis {
  const normalized = normalizeInterviewText(questionText);
  const tokens = tokenizeThaiEnglish(normalized);
  const matchedTerms = Array.from(new Set(tokens.filter((t) => TECHNICAL_DOMAIN_TERMS.has(t))));
  const matchesGenericPattern = GENERIC_TEMPLATE_PATTERNS.some((rx) => rx.test(normalized));

  const isTechnicalType =
    questionType === 'ROLE_SPECIFIC_TECHNICAL' ||
    questionType === 'FUNDAMENTAL_TECHNICAL' ||
    questionType === 'PROBLEM_SOLVING';

  if (matchesGenericPattern && matchedTerms.length === 0) {
    return {
      roleSpecificityScore: 0.15,
      isGenericTemplate: true,
      matchedTechnicalTerms: [],
      rationale:
        'Detected generic interview template without role-specific technical context; requires human review or reclassification.',
    };
  }

  if (isTechnicalType && matchedTerms.length === 0) {
    return {
      roleSpecificityScore: 0.35,
      isGenericTemplate: normalized.length < 45,
      matchedTechnicalTerms: [],
      rationale:
        'Technical/role-specific question contains no recognized domain terminology; flagged as domain_insufficient for SME verification.',
    };
  }

  const density = Math.min(1, 0.5 + matchedTerms.length * 0.15);
  return {
    roleSpecificityScore: Number(density.toFixed(2)),
    isGenericTemplate: false,
    matchedTechnicalTerms: matchedTerms,
    rationale:
      matchedTerms.length > 0
        ? `Contains ${matchedTerms.length} domain-specific term(s): ${matchedTerms.slice(0, 6).join(', ')}.`
        : 'Behavioral/situational question without generic template violation.',
  };
}

@Injectable()
export class DeduplicationService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Runs multi-stage deduplication & role-specificity analysis across DS03 questions.
   * Never silently deletes questions; stores auditable findings & flags for human review.
   */
  async scanQuestionBank(actorId: string) {
    const questions = await this.prisma.interviewQuestionBankItem.findMany({
      orderBy: { createdAt: 'asc' },
    });

    const tokenized = questions.map((q) => ({
      q,
      hash: q.normalizedContentHash || computeNormalizedContentHash(q.questionText),
      tokens: tokenizeThaiEnglish(q.questionText),
    }));

    const corpusDocs = tokenized.map((t) => t.tokens);
    const findingsCreated: Array<Record<string, unknown>> = [];

    // Backfill missing normalizedContentHash safely
    for (const item of tokenized) {
      if (!item.q.normalizedContentHash) {
        await this.prisma.interviewQuestionBankItem.update({
          where: { id: item.q.id },
          data: { normalizedContentHash: item.hash },
        });
      }
    }

    for (let i = 0; i < tokenized.length; i++) {
      const curr = tokenized[i];
      let bestClassification: DeduplicationClassification = 'UNIQUE';
      let bestTargetId: string | null = null;
      let bestExact = false;
      let bestLexical = 0;
      let bestTfidf = 0;
      let bestMethod = 'multi_stage_pipeline';
      let bestRationale = 'Unique question with sufficient context.';

      // Stage 5: Role-masked generic template check
      const specificity = analyzeRoleSpecificity(curr.q.questionText, curr.q.questionType);
      if (specificity.isGenericTemplate) {
        bestClassification = 'DUPLICATE_TEMPLATE';
        bestMethod = 'role_masked_template_detector';
        bestRationale = specificity.rationale;
      } else if (specificity.roleSpecificityScore < 0.4) {
        bestClassification = 'DOMAIN_INSUFFICIENT';
        bestMethod = 'domain_specificity_analyzer';
        bestRationale = specificity.rationale;
      }

      // Stages 1–4: Pairwise comparison against prior questions
      for (let j = 0; j < i; j++) {
        const prev = tokenized[j];
        const exactMatch = curr.hash === prev.hash;
        const lexical = computeJaccardSimilarity(curr.tokens, prev.tokens);
        const tfidf = computeTfIdfCosine(curr.tokens, prev.tokens, corpusDocs);
        const sameRole = curr.q.roleId === prev.q.roleId;
        const sameCompetency = curr.q.competencyId === prev.q.competencyId;

        if (exactMatch) {
          bestClassification = 'EXACT_DUPLICATE';
          bestTargetId = prev.q.id;
          bestExact = true;
          bestLexical = 1;
          bestTfidf = 1;
          bestMethod = 'exact_sha256_hash';
          bestRationale = `Exact normalized SHA-256 hash match with ${prev.q.questionId}.`;
          break;
        }

        const combinedScore = Math.max(lexical, tfidf);
        if (combinedScore >= 0.8 && sameRole) {
          bestClassification = 'NEAR_DUPLICATE';
          bestTargetId = prev.q.id;
          bestLexical = lexical;
          bestTfidf = tfidf;
          bestMethod = 'token_jaccard+tfidf_cosine+role_context';
          bestRationale = `High lexical (${lexical}) / TF-IDF (${tfidf}) overlap within same role '${curr.q.roleId}' against ${prev.q.questionId}.`;
        } else if (combinedScore >= 0.65 && (sameRole || sameCompetency)) {
          if (bestClassification === 'UNIQUE') {
            bestClassification = sameRole ? 'REQUIRES_HUMAN_REVIEW' : 'SEMANTIC_SIMILARITY';
            bestTargetId = prev.q.id;
            bestLexical = lexical;
            bestTfidf = tfidf;
            bestMethod = 'tfidf_cosine+competency_context';
            bestRationale = `Moderate-high overlap (${combinedScore.toFixed(2)}) with ${prev.q.questionId} (${sameRole ? 'same role' : 'cross-role same competency'}); routed to human review rather than auto-rejection.`;
          }
        }
      }

      // Update question's current dedup classification (skip immutable PUBLISHED rows)
      if (curr.q.lifecycleStatus !== 'PUBLISHED' && curr.q.dedupClassification !== bestClassification) {
        await this.prisma.interviewQuestionBankItem.update({
          where: { id: curr.q.id },
          data: { dedupClassification: bestClassification },
        });
      }

      if (bestClassification !== 'UNIQUE') {
        const finding = await this.prisma.interviewDeduplicationFinding.create({
          data: {
            sourceQuestionId: curr.q.id,
            targetQuestionId: bestTargetId,
            classification: bestClassification,
            detectionMethod: bestMethod,
            exactHashMatch: bestExact,
            lexicalScore: bestLexical,
            tfidfScore: bestTfidf,
            embeddingScore: null,
            roleSpecificityScore: specificity.roleSpecificityScore,
            isGenericTemplate: specificity.isGenericTemplate,
            rationale: bestRationale,
            reviewStatus: QualityReviewStatus.PENDING_REVIEW,
          },
        });
        findingsCreated.push(finding);
      }
    }

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: 'DEDUP_MULTI_STAGE_SCAN',
        entityName: 'InterviewDeduplicationFinding',
        entityId: `scan-${Date.now()}`,
        payloadDiff: {
          scannedQuestions: questions.length,
          findingsFlagged: findingsCreated.length,
        } as Prisma.InputJsonValue,
      },
    });

    return {
      scannedQuestions: questions.length,
      findingsFlagged: findingsCreated.length,
      findings: findingsCreated,
    };
  }

  async listFindings(classification?: DeduplicationClassification) {
    return this.prisma.interviewDeduplicationFinding.findMany({
      where: classification ? { classification } : {},
      include: {
        sourceQuestion: { select: { id: true, questionId: true, roleId: true, questionText: true, questionType: true } },
        targetQuestion: { select: { id: true, questionId: true, roleId: true, questionText: true } },
      },
      orderBy: { detectedAt: 'desc' },
      take: 100,
    });
  }

  async reviewFinding(id: string, dto: ReviewDedupFindingDto, reviewerId: string) {
    const finding = await this.prisma.interviewDeduplicationFinding.findUnique({ where: { id } });
    if (!finding) throw new NotFoundException(`Deduplication finding '${id}' not found.`);

    const finalClassification = dto.overrideClassification ?? finding.classification;
    const updated = await this.prisma.interviewDeduplicationFinding.update({
      where: { id },
      data: {
        classification: finalClassification,
        reviewStatus: dto.reviewStatus,
        reviewedById: reviewerId,
        reviewNotes: dto.reviewNotes,
        reviewedAt: new Date(),
      },
    });

    // Reflect resolved classification on source question if not published
    const sourceQ = await this.prisma.interviewQuestionBankItem.findUnique({
      where: { id: finding.sourceQuestionId },
    });
    if (sourceQ && sourceQ.lifecycleStatus !== 'PUBLISHED') {
      await this.prisma.interviewQuestionBankItem.update({
        where: { id: sourceQ.id },
        data: {
          dedupClassification:
            dto.reviewStatus === 'REJECTED' ? 'UNIQUE' : finalClassification,
        },
      });
    }

    await this.prisma.auditLog.create({
      data: {
        userId: reviewerId,
        action: 'DEDUP_FINDING_REVIEWED',
        entityName: 'InterviewDeduplicationFinding',
        entityId: id,
        payloadDiff: {
          reviewStatus: dto.reviewStatus,
          finalClassification,
        } as Prisma.InputJsonValue,
      },
    });

    return updated;
  }
}
