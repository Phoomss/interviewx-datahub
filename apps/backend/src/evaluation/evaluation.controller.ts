import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Response } from 'express';
import { Roles } from '../auth/roles.decorator';
import {
  CompareExperimentsDto,
  CompareModelsStage4Dto,
  CreateExpertReviewDto,
  OllamaCompatibilityDto,
  PlaygroundRunDto,
  RunBenchmarkDto,
  RunEvaluationDto,
  SavePlaygroundExperimentDto,
} from './dto/evaluation.dto';
import { EvaluationService } from './evaluation.service';

@ApiTags('Stage 4 Evaluation, Benchmarking & Ollama Experimentation')
@ApiBearerAuth()
@Controller('evaluation')
export class EvaluationController {
  constructor(private readonly evaluationService: EvaluationService) {}

  @Get('ollama/status')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Read-only Ollama health, discovered local models & registered DataHub models' })
  getOllamaStatus() {
    return this.evaluationService.getOllamaStatus();
  }

  @Post('ollama/compatibility')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER)
  @ApiOperation({ summary: 'Inspect artifact compatibility with local Ollama execution' })
  checkOllamaCompatibility(@Body() dto: OllamaCompatibilityDto) {
    return this.evaluationService.checkOllamaCompatibility(dto);
  }

  @Post('playground/run')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER)
  @ApiOperation({ summary: 'Execute Model Playground inference (mock, Ollama, or configured GPU worker)' })
  runPlayground(@Body() dto: PlaygroundRunDto) {
    return this.evaluationService.runPlayground(dto);
  }

  @Post('playground/experiments')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER)
  @ApiOperation({ summary: 'Save a Model Playground experiment into unified Experiment History' })
  savePlaygroundExperiment(@Body() dto: SavePlaygroundExperimentDto, @Req() req: any) {
    return this.evaluationService.savePlaygroundExperiment(dto, req.user?.id);
  }

  @Post('compare')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER)
  @ApiOperation({ summary: 'Side-by-side multi-model and Base vs Fine-tuned comparison' })
  compareModels(@Body() dto: CompareModelsStage4Dto, @Req() req: any) {
    return this.evaluationService.compareModels(dto, req.user?.id);
  }

  @Get('datasets')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.ANNOTATOR, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'List frozen datasets with Stage 4 evaluation eligibility status' })
  listEvaluationDatasets() {
    return this.evaluationService.listEvaluationDatasets();
  }

  @Post('datasets/:id/validate')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER)
  @ApiOperation({ summary: 'Validate frozen dataset test split integrity and zero train/test leakage' })
  validateEvaluationDataset(@Param('id') id: string) {
    return this.evaluationService.validateEvaluationDataset(id);
  }

  @Post('runs')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER)
  @ApiOperation({ summary: 'Run Evaluation Lab job (single record or frozen test split batch)' })
  runEvaluation(@Body() dto: RunEvaluationDto, @Req() req: any) {
    return this.evaluationService.runEvaluation(dto, req.user?.id);
  }

  @Post('benchmarks')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER)
  @ApiOperation({ summary: 'Execute reproducible multi-model Benchmark Lab run against a frozen test split' })
  runBenchmark(@Body() dto: RunBenchmarkDto, @Req() req: any) {
    return this.evaluationService.runBenchmark(dto, req.user?.id);
  }

  @Post('expert-reviews')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.RESEARCHER)
  @ApiOperation({ summary: 'Record authentic human expert rubric evaluation (pseudonymous attribution)' })
  createExpertReview(@Body() dto: CreateExpertReviewDto, @Req() req: any) {
    return this.evaluationService.createExpertReview(dto, req.user?.id);
  }

  @Get('expert-reviews')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'List human expert reviews and inter-rater agreement' })
  listExpertReviews(@Query('experimentId') experimentId?: string) {
    return this.evaluationService.listExpertReviews(experimentId);
  }

  @Get('experiments')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Unified Experiment History (Stage 3C Training + Stage 4 Playground/Eval/Benchmark/Comparison)' })
  listExperiments(
    @Query('type') type?: string,
    @Query('executionMode') executionMode?: string,
    @Query('search') search?: string,
  ) {
    return this.evaluationService.listExperiments({ type, executionMode, search });
  }

  @Post('experiments/compare')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR)
  @ApiOperation({ summary: 'Compare two or more experiments across configurations and metrics' })
  compareExperiments(@Body() dto: CompareExperimentsDto) {
    return this.evaluationService.compareExperiments(dto);
  }

  @Get('experiments/:id')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Inspect detailed experiment metadata, metrics, and lineage' })
  getExperiment(@Param('id') id: string) {
    return this.evaluationService.getExperiment(id);
  }

  @Get('experiments/:id/export')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR)
  @ApiOperation({ summary: 'Export structured research evidence (JSON, JSONL, or CSV)' })
  async exportEvidence(
    @Param('id') id: string,
    @Query('format') format: string = 'json',
    @Res() res: Response,
  ) {
    const cleanFormat: 'json' | 'jsonl' | 'csv' =
      format === 'jsonl' ? 'jsonl' : format === 'csv' ? 'csv' : 'json';
    const exported = await this.evaluationService.exportExperimentEvidence(id, cleanFormat);
    res.setHeader('Content-Type', exported.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${exported.filename}"`);
    return res.send(exported.body);
  }
}
