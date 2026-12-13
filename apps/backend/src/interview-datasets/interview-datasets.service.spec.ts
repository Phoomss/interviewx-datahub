import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { InterviewDatasetFamily } from './dto/interview-datasets.dto';
import { InterviewDatasetsService } from './interview-datasets.service';

describe('InterviewDatasetsService (Single Job Domain DS01–DS06 Governance)', () => {
  let service: InterviewDatasetsService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      interviewQuestionBankItem: {
        findUnique: mock(),
        update: mock(),
      },
      interviewEvaluationCase: {
        create: mock(),
        findUnique: mock(),
        update: mock(),
      },
      interviewReferenceAnswer: {
        create: mock(),
      },
      auditLog: {
        create: mock(),
      },
    };
    service = new InterviewDatasetsService(mockPrisma);
  });

  it('blocks DS05 creation without acceptableAlternatives', async () => {
    await expect(
      service.createReferenceAnswer(
        {
          referenceId: 'REF-001',
          questionId: 'Q-001',
          referenceAnswer: 'GET is safe and idempotent whereas POST mutates state.',
          expectedConcepts: ['GET', 'POST'],
          keyPoints: ['Idempotency'],
          acceptableAlternatives: [],
        },
        'user-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('forces isGoldStandard=false when creating DS06 evaluation case', async () => {
    mockPrisma.interviewEvaluationCase.create.mockResolvedValue({
      id: 'eval-1',
      isGoldStandard: false,
    });
    await service.createEvaluationCase(
      {
        evaluationCaseId: 'EV-001',
        questionId: 'Q-001',
        candidateAnswer: 'GET retrieves data.',
        humanScore: 80,
      },
      'user-1',
    );
    expect(mockPrisma.interviewEvaluationCase.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          isGoldStandard: false,
          lifecycleStatus: 'NORMALIZED',
        }),
      }),
    );
  });

  it('automated validation NEVER auto-approves (sets VALIDATED or NEEDS_REVISION)', async () => {
    mockPrisma.interviewQuestionBankItem.findUnique.mockResolvedValue({
      id: 'q-1',
      lifecycleStatus: 'NORMALIZED',
      sourceRefsJson: [{ source_id: 'MDN-HTTP' }],
    });
    mockPrisma.interviewQuestionBankItem.update.mockResolvedValue({
      id: 'q-1',
      lifecycleStatus: 'VALIDATED',
    });

    const result = await service.runAutomatedValidation(
      InterviewDatasetFamily.DS03_QUESTION_BANK,
      'q-1',
      'user-1',
    );
    expect(result.autoApproved).toBe(false);
    expect(mockPrisma.interviewQuestionBankItem.update).toHaveBeenCalledWith({
      where: { id: 'q-1' },
      data: { lifecycleStatus: 'VALIDATED' },
    });
  });

  it('blocks Expert Approval if record has not passed automated validation', async () => {
    mockPrisma.interviewQuestionBankItem.findUnique.mockResolvedValue({
      id: 'q-1',
      lifecycleStatus: 'NORMALIZED',
    });

    await expect(
      service.submitExpertReview(
        InterviewDatasetFamily.DS03_QUESTION_BANK,
        'q-1',
        { decision: 'APPROVED', reviewNotes: 'Looks good' },
        'sme-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks mutation on PUBLISHED immutable records', async () => {
    mockPrisma.interviewQuestionBankItem.findUnique.mockResolvedValue({
      id: 'q-1',
      lifecycleStatus: 'PUBLISHED',
    });

    await expect(
      service.runAutomatedValidation(
        InterviewDatasetFamily.DS03_QUESTION_BANK,
        'q-1',
        'user-1',
      ),
    ).rejects.toThrow(ConflictException);
  });
});
