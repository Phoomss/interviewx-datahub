import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { DocumentsService } from '../documents/documents.service';
import { CreateSyntheticJobDto } from './dto/create-synthetic-job.dto';
import { CreateUniversalJobDto } from './dto/create-universal-job.dto';
import { PreviewUniversalDto } from './dto/preview-universal.dto';
import { UpdateRecordReviewDto } from './dto/update-record-review.dto';
import { snapshotProfile } from '../training/experiment-profile';

@Injectable()
export class SyntheticService {
  private getInternalServiceKey(): string {
    const key = this.config.get<string>('INTERNAL_SERVICE_KEY', '');
    if (!key?.trim()) throw new Error('INTERNAL_SERVICE_KEY must be configured');
    return key;
  }

  private readonly logger = new Logger(SyntheticService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly documentsService: DocumentsService,
  ) {}

  private async getOrCreateAdminUser(): Promise<string> {
    const defaultUser = await this.prisma.user.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
    });
    if (!defaultUser) {
      throw new BadRequestException(
        'ไม่พบบัญชีผู้ใช้งานที่เปิดใช้งานในฐานข้อมูล (กรุณาสร้างหรือ seed บัญชีผู้ใช้งานก่อน)',
      );
    }
    return defaultUser.id;
  }

  /**
   * Universal Live Preview: สร้างข้อมูลตัวอย่าง 1 รายการเพื่อดูตัวอย่างทันทีโดยยังไม่บันทึก
   */
  async previewUniversal(dto: PreviewUniversalDto) {
    const aiServiceUrl = this.config.get<string>(
      'AI_SERVICE_URL',
      'http://ai-service:8000',
    );
    const internalKey = this.getInternalServiceKey();

    let professionName = dto.professionName;
    if (!professionName) {
      const prof = await this.prisma.profession.findFirst({
        where: {
          deletedAt: null,
          OR: [{ key: dto.professionKey }, { id: dto.professionKey }],
        },
      });
      professionName = prof ? prof.name : dto.professionKey.replace(/_/g, ' ');
    }

    try {
      const res = await fetch(
        `${aiServiceUrl}/internal/v1/synthetic/generate-universal-batch`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-service-key': internalKey,
          },
          body: JSON.stringify({
            dataset_type: dto.datasetType,
            industry_key: dto.industryKey,
            profession_key: dto.professionKey,
            profession_name: professionName,
            interview_category: dto.interviewCategory,
            interview_subcategory: dto.interviewSubcategory,
            seniority: dto.seniority,
            skills: dto.skills || [],
            language: dto.language || 'en',
            difficulty: dto.difficulty || 'Mid',
            batch_size: 1,
            custom_parameters: dto.customParameters || {},
          }),
        },
      );

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`AI Service returned ${res.status}: ${errorText}`);
      }

      const json = (await res.json()) as any;
      if (json.items && json.items.length > 0) {
        return {
          previewItem: json.items[0],
          datasetType: dto.datasetType,
          generatedAt: json.generated_at,
        };
      }
      throw new Error('AI Service returned empty items');
    } catch (err: any) {
      this.logger.error(`Live preview failed: ${err.message}`);
      throw new BadRequestException(
        `ไม่สามารถเรียก AI Service เพื่อพรีวิวข้อมูลได้: ${err.message}`,
      );
    }
  }

  /**
   * Multi-Industry, Multi-Profession Universal Batch Generator
   */
  async createUniversalJob(dto: CreateUniversalJobDto, actorId?: string) {
    const profile = dto.experimentProfile ? snapshotProfile(dto.experimentProfile) : null;
    if (profile) {
      const p = profile.profile;
      if (dto.professionKeys.length !== 1 || dto.professionKeys[0] !== p.targetRole
        || dto.seniority !== p.experienceLevel || (dto.language || 'en') !== p.language
        || !p.eligibilityRules.datasetTypes.includes(dto.datasetType)) {
        throw new BadRequestException('Generation role, experience, language and dataset type must match the experiment profile');
      }
    }
    const batchSize = dto.batchSizePerProfession || 1;
    const professionKeys =
      Array.isArray(dto.professionKeys) && dto.professionKeys.length > 0
        ? dto.professionKeys
        : ['software_engineer'];
    const totalTarget = professionKeys.length * batchSize;

    const jobId = `job-uni-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
    const assignedUserId = actorId || (await this.getOrCreateAdminUser());

    let industry = await this.prisma.industry.findFirst({
      where: {
        deletedAt: null,
        OR: [{ key: dto.industryKey }, { id: dto.industryKey }],
      },
    });
    if (!industry) {
      industry = await this.prisma.industry.findFirst({ where: { deletedAt: null } });
    }

    const jobName =
      dto.jobName || `Universal ${dto.datasetType} Batch (${dto.industryKey})`;

    await this.prisma.syntheticJob.create({
      data: {
        id: jobId,
        jobName,
        status: 'RUNNING' as any,
        targetCount: totalTarget,
        generatedCount: 0,
        generationConfig: { ...dto, experiment_profile: profile } as any,
        startedAt: new Date(),
        createdById: assignedUserId,
      },
    });

    const aiServiceUrl = this.config.get<string>(
      'AI_SERVICE_URL',
      'http://ai-service:8000',
    );
    const internalKey = this.getInternalServiceKey();
    const createdDatasetRecords: any[] = [];
    const errors: string[] = [];
    const qualityWarnings: string[] = [];
    const qualityMetricsByProfession: Record<string, any> = {};

    for (const pKey of professionKeys) {
      const profession = await this.prisma.profession.findFirst({
        where: {
          deletedAt: null,
          OR: [{ key: pKey }, { id: pKey }],
        },
        include: { industry: true },
      });

      const profName = profession ? profession.name : pKey.replace(/_/g, ' ');
      const profIndustryId = profession?.industryId || industry?.id || null;

      let existingQuestions: any[] = [];
      if (
        (dto.datasetType === 'interview_question' || dto.datasetType === 'interview_answer') &&
        profession?.id &&
        this.prisma.datasetRecord?.findMany
      ) {
        try {
          const priorRows = await this.prisma.datasetRecord.findMany({
            where: {
              datasetType: dto.datasetType,
              professionId: profession.id,
              qualityStatus: { not: 'REJECTED' },
            },
            orderBy: { createdAt: 'desc' },
            take: 15,
            select: { id: true, content: true },
          });
          existingQuestions = priorRows
            .map((r: any) => (typeof r.content === 'object' && r.content ? { id: r.id, ...r.content } : null))
            .filter(Boolean);
        } catch {
          existingQuestions = [];
        }
      }

      try {
        const res = await fetch(
          `${aiServiceUrl}/internal/v1/synthetic/generate-universal-batch`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-internal-service-key': internalKey,
            },
            body: JSON.stringify({
              dataset_type: dto.datasetType,
              industry_key: profession?.industry?.key || dto.industryKey,
              profession_key: pKey,
              profession_name: profName,
              interview_category: dto.interviewCategory,
              interview_subcategory: dto.interviewSubcategory,
              seniority: dto.seniority,
              skills:
                dto.skills || (profession?.suggestedSkills as string[]) || [],
              language: dto.language || 'en',
              difficulty: dto.difficulty || 'Mid',
              batch_size: batchSize,
              custom_parameters: { ...dto.customParameters, ...(profile ? { experiment_profile: profile } : {}) },
              existing_questions: existingQuestions,
            }),
          },
        );

        if (!res.ok) {
          const errText = await res.text();
          const msg = `AI service batch for profession ${pKey} failed (HTTP ${res.status}): ${errText}`;
          this.logger.warn(msg);
          errors.push(msg);
          continue;
        }

        const json = (await res.json()) as any;
        const items = json.items || [];
        if (json.quality_metrics) {
          qualityMetricsByProfession[pKey] = json.quality_metrics;
        }
        if (Array.isArray(json.quality_warnings) && json.quality_warnings.length > 0) {
          for (const w of json.quality_warnings) {
            qualityWarnings.push(`[${profName}] ${w}`);
          }
        }

        for (let idx = 0; idx < items.length; idx++) {
          const item = items[idx];
          const recId = `rec-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;

          const validationResult = {
            schemaCompliant: true,
            piiSafe: true,
            duplicateCheckStatus: item.duplicate_check_status || 'UNIQUE',
            assessmentFocus: item.assessment_focus || null,
            evaluationFramework: item.applicable_evaluation_framework || null,
            checkedAt: new Date().toISOString(),
          };
          const metadata = item.metadata || {
            is_synthetic: true,
            industry: dto.industryKey,
            profession: profName,
            seniority: dto.seniority,
            dataset_type: dto.datasetType,
          };

          const saved = await this.prisma.datasetRecord.create({
            data: {
              id: recId,
              jobId,
              datasetType: dto.datasetType,
              industryId: profIndustryId,
              professionId: profession?.id || null,
              interviewCategory: dto.interviewCategory,
              interviewSubcategory: dto.interviewSubcategory || null,
              seniorityLevel: dto.seniority,
              language: dto.language || 'en',
              isSynthetic: true,
              content: item as any,
              qualityStatus: 'VERIFIED',
              validationResult: validationResult as any,
              metadata: { ...metadata, ...(profile ? { experiment_profile: profile } : {}) } as any,
            },
            include: {
              industry: true,
              profession: true,
            },
          });
          createdDatasetRecords.push(saved);

          if (
            dto.datasetType === 'profile' ||
            dto.datasetType === 'resume' ||
            dto.datasetType === 'academic_cv'
          ) {
            await this.syncProfileAsDocument(
              recId,
              jobId,
              profName,
              dto.seniority,
              item,
            );
          }
        }
      } catch (profErr: any) {
        const msg = `Error generating for profession ${pKey}: ${profErr.message}`;
        this.logger.error(msg);
        errors.push(msg);
      }
    }

    const finalStatus = createdDatasetRecords.length > 0 ? 'COMPLETED' : 'FAILED';
    const failureReason =
      finalStatus === 'FAILED'
        ? errors.join('; ') || 'AI Service produced 0 synthetic records.'
        : errors.length > 0
          ? `Partial warnings: ${errors.join('; ')}`
          : null;

    await this.prisma.syntheticJob.update({
      where: { id: jobId },
      data: {
        status: finalStatus as any,
        generatedCount: createdDatasetRecords.length,
        failureReason,
        completedAt: new Date(),
      },
    });

    if (finalStatus === 'FAILED') {
      throw new BadRequestException(
        `การสร้างข้อมูลสังเคราะห์ล้มเหลว (0/${totalTarget} รายการ): ${failureReason}`,
      );
    }

    return {
      success: true,
      jobId,
      jobName,
      status: finalStatus,
      requestedCount: totalTarget,
      targetCount: totalTarget,
      generatedCount: createdDatasetRecords.length,
      qualityMetrics: qualityMetricsByProfession,
      qualityWarnings,
      records: createdDatasetRecords,
    };
  }

  private async syncProfileAsDocument(
    recId: string,
    jobId: string,
    profName: string,
    seniority: string,
    item: any,
  ) {
    const docId = `doc-syn-${recId}`;
    const fileName = `synthetic_${profName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${recId.slice(-4)}.pdf`;
    const rawText = [
      `SYNTHETIC PROFILE: ${profName} (${seniority})`,
      `Summary: ${item.professional_summary || item.profile_summary || item.academic_profile || ''}`,
      `Skills: ${Array.isArray(item.skills) ? item.skills.join(', ') : ''}`,
    ].join('\n\n');

    await this.prisma.document.create({
      data: {
        id: docId,
        fileName,
        fileType: 'PDF',
        fileSizeBytes: Buffer.byteLength(rawText, 'utf-8'),
        storagePath: `raw-documents/synthetic/${fileName}`,
        sourceType: 'SYNTHETIC' as any,
        isSynthetic: true,
        status: 'APPROVED' as any,
        trainingEligibilityStatus: 'APPROVED_FOR_TRAINING' as any,
        trainingEligibilityReason: 'Approved synthetic profile synced from Universal Studio',
        syntheticJobId: jobId,
        parsedProfile: {
          create: {
            rawText,
            structuredData: item as any,
            confidenceScore: 0.99,
            extractorVersion: 'universal-synthetic-2.0',
          },
        },
      },
    });
  }

  /**
   * List Dataset Records with rich filters (combining OR filters safely inside AND)
   */
  async listDatasetRecords(filters: {
    datasetType?: string;
    industryId?: string;
    professionId?: string;
    interviewCategory?: string;
    seniorityLevel?: string;
    qualityStatus?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filters.limit) || 20));
    const skip = (page - 1) * limit;

    const andConditions: any[] = [];
    if (filters.datasetType) andConditions.push({ datasetType: filters.datasetType });
    if (filters.interviewCategory)
      andConditions.push({ interviewCategory: filters.interviewCategory });
    if (filters.seniorityLevel)
      andConditions.push({ seniorityLevel: filters.seniorityLevel });
    if (filters.qualityStatus)
      andConditions.push({ qualityStatus: filters.qualityStatus });

    if (filters.industryId) {
      andConditions.push({
        OR: [
          { industryId: filters.industryId },
          { industry: { key: filters.industryId } },
        ],
      });
    }

    if (filters.professionId) {
      andConditions.push({
        OR: [
          { professionId: filters.professionId },
          { profession: { key: filters.professionId } },
        ],
      });
    }

    if (filters.search && filters.search.trim()) {
      const term = filters.search.trim();
      andConditions.push({
        OR: [
          { datasetType: { contains: term, mode: 'insensitive' } },
          { seniorityLevel: { contains: term, mode: 'insensitive' } },
          { profession: { name: { contains: term, mode: 'insensitive' } } },
          { industry: { name: { contains: term, mode: 'insensitive' } } },
        ],
      });
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    const [total, items] = await Promise.all([
      this.prisma.datasetRecord.count({ where }),
      this.prisma.datasetRecord.findMany({
        where,
        include: {
          industry: true,
          profession: true,
          syntheticJob: {
            select: { id: true, jobName: true, createdAt: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Get single dataset record details
   */
  async getDatasetRecord(id: string) {
    const record = await this.prisma.datasetRecord.findUnique({
      where: { id },
      include: {
        industry: true,
        profession: true,
        syntheticJob: true,
      },
    });

    if (!record) {
      throw new NotFoundException(`Dataset record '${id}' not found`);
    }

    return record;
  }

  /**
   * Clear dataset records and jobs from PostgreSQL
   */
  async clearRecords(datasetType?: string) {
    const where: any = {};
    if (datasetType) {
      where.datasetType = datasetType;
    }
    const res = await this.prisma.datasetRecord.deleteMany({ where });
    if (!datasetType) {
      await this.prisma.syntheticJob.deleteMany({});
    }
    return {
      success: true,
      message: `ลบชุดข้อมูลสังเคราะห์สำเร็จ (${res.count} รายการ)`,
      count: res.count,
    };
  }

  /**
   * Update record quality / review status (Human-in-the-loop review)
   */
  async updateDatasetRecordQuality(id: string, dto: UpdateRecordReviewDto) {
    try {
      return await this.prisma.datasetRecord.update({
        where: { id },
        data: {
          qualityStatus: dto.qualityStatus,
          validationResult: {
            updatedAt: new Date().toISOString(),
            reviewNotes: dto.reviewNotes || 'Quality status updated',
            qualityStatus: dto.qualityStatus,
          },
        },
        include: {
          industry: true,
          profession: true,
        },
      });
    } catch (err: any) {
      throw new NotFoundException(
        `Record '${id}' could not be updated: ${err.message}`,
      );
    }
  }

  /**
   * Legacy IT-Only Synthetic Generator (Preserved for backward compatibility)
   */
  async createJob(dto: CreateSyntheticJobDto, actorId?: string) {
    const jobId = `job-syn-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
    const jobName = dto.jobName || `Synthetic ${dto.seniority} ${dto.role} Batch`;
    const assignedUserId = actorId || (await this.getOrCreateAdminUser());

    // Create SyntheticJob BEFORE creating Documents so FK syntheticJobId is valid
    await this.prisma.syntheticJob.create({
      data: {
        id: jobId,
        jobName,
        status: 'RUNNING' as any,
        targetCount: dto.targetCount,
        generatedCount: 0,
        generationConfig: dto as any,
        startedAt: new Date(),
        createdById: assignedUserId,
      },
    });

    this.logger.log(
      `Starting Synthetic Job: ${jobId} (${dto.role}, count=${dto.targetCount})`,
    );

    const aiServiceUrl = this.config.get<string>(
      'AI_SERVICE_URL',
      'http://ai-service:8000',
    );
    const internalKey = this.getInternalServiceKey();

    let generatedProfiles: any[] = [];
    try {
      const res = await fetch(
        `${aiServiceUrl}/internal/v1/synthetic/generate-batch`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-service-key': internalKey,
          },
          body: JSON.stringify({
            batch_size: dto.targetCount,
            role: dto.role,
            seniority: dto.seniority,
            tech_stack: dto.techStack,
            language: dto.language || 'en',
          }),
        },
      );

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`AI Service returned ${res.status}: ${errorText}`);
      }

      const json = (await res.json()) as any;
      if (json.success && Array.isArray(json.profiles)) {
        generatedProfiles = json.profiles;
      }
    } catch (err: any) {
      await this.prisma.syntheticJob.update({
        where: { id: jobId },
        data: { status: 'FAILED' as any, failureReason: err.message, completedAt: new Date() },
      });
      this.logger.error(`AI Service batch generation failed: ${err.message}`);
      throw new BadRequestException(
        `ไม่สามารถเรียก AI Service เพื่อสังเคราะห์ข้อมูลได้: ${err.message}`,
      );
    }

    const createdDocuments: any[] = [];
    const roleSlug = dto.role.toLowerCase().replace(/[^a-z0-9]/g, '_');

    for (let i = 0; i < generatedProfiles.length; i++) {
      const profile = generatedProfiles[i];
      const docId = `doc-syn-${Date.now().toString(36)}-${i}-${crypto.randomBytes(2).toString('hex')}`;
      const fileName = `synthetic_${roleSlug}_${i + 1}.pdf`;

      const rawText = [
        `SYNTHETIC CANDIDATE RESUME`,
        `Role: ${dto.role} (${dto.seniority})`,
        `Generated by: InterviewX Synthetic Engine`,
        ``,
        `PROFESSIONAL SUMMARY`,
        profile.professional_summary || '',
        ``,
        `TECHNICAL SKILLS`,
        Array.isArray(profile.skills) ? profile.skills.join(', ') : '',
        ``,
        `WORK EXPERIENCE`,
        ...(profile.experiences || []).map(
          (exp: any) =>
            `${exp.company_name} | ${exp.role_title} (${exp.start_date} - ${exp.end_date})\n` +
            (Array.isArray(exp.responsibilities)
              ? exp.responsibilities.map((r: string) => `- ${r}`).join('\n')
              : ''),
        ),
        ``,
        `EDUCATION`,
        ...(profile.educations || []).map(
          (edu: any) =>
            `${edu.institution} - ${edu.degree} (${edu.graduation_year || 2021})`,
        ),
      ].join('\n');

      const fileSizeBytes = Buffer.byteLength(rawText, 'utf-8');

      const created = await this.prisma.document.create({
        data: {
          id: docId,
          fileName,
          fileType: 'PDF',
          fileSizeBytes,
          storagePath: `raw-documents/synthetic/${fileName}`,
          sourceType: 'SYNTHETIC' as any,
          isSynthetic: true,
          status: 'PARSED' as any,
          trainingEligibilityStatus: 'APPROVED_FOR_TRAINING' as any,
          syntheticJobId: jobId,
          parsedProfile: {
            create: {
              rawText,
              structuredData: profile as any,
              confidenceScore: 0.98,
              extractorVersion: 'synthetic-generator-v1.0',
            },
          },
        },
        include: { parsedProfile: true },
      });

      createdDocuments.push(created);
    }

    const finalStatus = createdDocuments.length > 0 ? 'COMPLETED' : 'FAILED';
    await this.prisma.syntheticJob.update({
      where: { id: jobId },
      data: {
        status: finalStatus as any,
        generatedCount: createdDocuments.length,
        failureReason: finalStatus === 'FAILED' ? '0 synthetic profiles returned' : null,
        completedAt: new Date(),
      },
    });

    return {
      jobId,
      status: finalStatus,
      targetCount: dto.targetCount,
      generatedCount: createdDocuments.length,
      documents: createdDocuments,
    };
  }

  async listJobs() {
    const dbJobs = await this.prisma.syntheticJob.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: { select: { id: true, email: true, fullName: true } },
        _count: { select: { documents: true, datasetRecords: true } },
      },
    });

    return dbJobs.map((j) => ({
      id: j.id,
      jobName: j.jobName,
      status: j.status,
      targetCount: j.targetCount,
      generatedCount: j.generatedCount,
      generationConfig: j.generationConfig,
      failureReason: j.failureReason,
      startedAt: j.startedAt,
      completedAt: j.completedAt,
      createdAt: j.createdAt,
      creator: j.createdBy,
      totalDocuments: j._count.documents,
      totalDatasetRecords: j._count.datasetRecords,
    }));
  }

  async getJob(id: string) {
    const dbJob = await this.prisma.syntheticJob.findUnique({
      where: { id },
      include: {
        documents: {
          include: { parsedProfile: true },
        },
        datasetRecords: {
          include: { industry: true, profession: true },
        },
        createdBy: { select: { id: true, email: true, fullName: true } },
      },
    });

    if (!dbJob) {
      throw new NotFoundException(`ไม่พบงานสังเคราะห์รหัส ${id}`);
    }

    return {
      id: dbJob.id,
      jobName: dbJob.jobName,
      status: dbJob.status,
      targetCount: dbJob.targetCount,
      generatedCount: dbJob.generatedCount,
      generationConfig: dbJob.generationConfig,
      failureReason: dbJob.failureReason,
      startedAt: dbJob.startedAt,
      completedAt: dbJob.completedAt,
      createdAt: dbJob.createdAt,
      creator: dbJob.createdBy,
      documents: dbJob.documents,
      datasetRecords: dbJob.datasetRecords,
    };
  }
}
