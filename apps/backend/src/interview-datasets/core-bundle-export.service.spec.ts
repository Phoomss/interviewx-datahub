import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { BadRequestException } from '@nestjs/common';
import { CoreRubricDimension } from '@prisma/client';
import { CoreBundleExportService } from './core-bundle-export.service';
import { CoreDatasetManifest, verifyManifestIntegrity } from './core-import-contract';

describe('CoreBundleExportService (7-File Core Bundle & SHA-256)', () => {
  let service: CoreBundleExportService;
  let mockPrisma: any;
  let mockMinio: any;

  beforeEach(() => {
    mockPrisma = {
      coreDatasetExportBundle: {
        findUnique: mock(),
        create: mock(),
        update: mock(),
      },
      interviewRoleCompetency: { findMany: mock() },
      interviewTechnicalKnowledge: { findMany: mock() },
      interviewQuestionBankItem: { findMany: mock() },
      interviewRubricAnchor: { findMany: mock() },
      interviewReferenceAnswer: { findMany: mock() },
      interviewEvaluationCase: { findMany: mock() },
      auditLog: { create: mock() },
    };
    mockMinio = {
      uploadExportArtifact: mock().mockResolvedValue('dataset-exports/key'),
    };
    service = new CoreBundleExportService(mockPrisma, mockMinio);
  });

  it('blocks export fail-closed if DS04 is missing any of the 4 Core rubric dimensions', async () => {
    mockPrisma.coreDatasetExportBundle.findUnique.mockResolvedValue(null);
    mockPrisma.interviewRoleCompetency.findMany.mockResolvedValue([{ id: 'r1' }]);
    mockPrisma.interviewTechnicalKnowledge.findMany.mockResolvedValue([]);
    mockPrisma.interviewQuestionBankItem.findMany.mockResolvedValue([{ id: 'q1', version: '1.0.0' }]);
    mockPrisma.interviewRubricAnchor.findMany.mockResolvedValue([
      { evaluationDimension: CoreRubricDimension.Relevance_Accuracy, rubricVersion: '1.0.0' },
      { evaluationDimension: CoreRubricDimension.Structure, rubricVersion: '1.0.0' },
    ]);
    mockPrisma.interviewReferenceAnswer.findMany.mockResolvedValue([]);
    mockPrisma.interviewEvaluationCase.findMany.mockResolvedValue([]);

    await expect(
      service.exportCoreBundle({ bundleVersion: '1.0.0' }, 'admin-1'),
    ).rejects.toThrow(BadRequestException);
    expect(mockMinio.uploadExportArtifact).not.toHaveBeenCalled();
  });

  it('exports all 7 files with verifiable canonical manifest_integrity_hash', async () => {
    mockPrisma.coreDatasetExportBundle.findUnique.mockResolvedValue(null);
    mockPrisma.interviewRoleCompetency.findMany.mockResolvedValue([{ id: 'r1', roleId: 'frontend_developer' }]);
    mockPrisma.interviewTechnicalKnowledge.findMany.mockResolvedValue([{ id: 'k1', knowledgeId: 'HTTP-1' }]);
    mockPrisma.interviewQuestionBankItem.findMany.mockResolvedValue([{ id: 'q1', questionId: 'SW-1', version: '1.0.0' }]);
    mockPrisma.interviewRubricAnchor.findMany.mockResolvedValue([
      { evaluationDimension: CoreRubricDimension.Relevance_Accuracy, rubricVersion: '1.0.0' },
      { evaluationDimension: CoreRubricDimension.Structure, rubricVersion: '1.0.0' },
      { evaluationDimension: CoreRubricDimension.Logic, rubricVersion: '1.0.0' },
      { evaluationDimension: CoreRubricDimension.Completeness, rubricVersion: '1.0.0' },
    ]);
    mockPrisma.interviewReferenceAnswer.findMany.mockResolvedValue([{ id: 'ref1' }]);
    mockPrisma.interviewEvaluationCase.findMany.mockResolvedValue([{ id: 'ev1', isGoldStandard: true }]);
    mockPrisma.coreDatasetExportBundle.create.mockImplementation(async ({ data }: any) => ({
      id: 'bundle-1',
      ...data,
    }));

    const bundle = await service.exportCoreBundle({ bundleVersion: '1.0.0' }, 'admin-1');
    expect(mockMinio.uploadExportArtifact).toHaveBeenCalledTimes(7);
    expect(verifyManifestIntegrity(bundle.manifestJson as unknown as CoreDatasetManifest)).toBe(true);
  });
});
