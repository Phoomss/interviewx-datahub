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
  GenerateReportDto,
  SaveResearchFindingDto,
  ShowcaseFilterQueryDto,
} from './dto/showcase.dto';
import { ShowcaseService } from './showcase.service';

@ApiTags('Stage 5 Research Showcase & Committee Presentation')
@ApiBearerAuth()
@Controller('showcase')
export class ShowcaseController {
  constructor(private readonly showcaseService: ShowcaseService) {}

  @Get('overview')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Read-only Research Overview Dashboard aggregation' })
  getOverview(@Query() query: ShowcaseFilterQueryDto) {
    return this.showcaseService.getResearchOverview(query);
  }

  @Get('datasets')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Read-only Dataset Showcase with frozen splits and provenance' })
  getDatasets(@Query() query: ShowcaseFilterQueryDto) {
    return this.showcaseService.getDatasetShowcase(query);
  }

  @Get('training')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Read-only Training Showcase and recorded loss diagnostics' })
  getTraining(@Query() query: ShowcaseFilterQueryDto) {
    return this.showcaseService.getTrainingShowcase(query);
  }

  @Get('models')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Read-only Model Showcase distinguishing base models and trained artifacts' })
  getModels(@Query() query: ShowcaseFilterQueryDto) {
    return this.showcaseService.getModelShowcase(query);
  }

  @Get('benchmarks')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Read-only Multi-Model Benchmark, Base vs FT & Expert Evidence Showcase' })
  getBenchmarks(@Query() query: ShowcaseFilterQueryDto) {
    return this.showcaseService.getBenchmarkShowcase(query);
  }

  @Get('experiments/:id')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Detailed experiment reproducibility inspection and contract validation' })
  getExperimentDetail(@Param('id') id: string) {
    return this.showcaseService.getExperimentReproducibilityDetail(id);
  }

  @Get('committee-demo')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Authenticated read-only Committee Demonstration Mode package' })
  getCommitteeDemo(@Query('mode') mode?: 'real' | 'demo') {
    return this.showcaseService.getCommitteeDemoPackage(mode === 'demo' ? 'demo' : 'real');
  }

  @Get('findings')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'List researcher-authored findings (separated from calculated metrics)' })
  listFindings() {
    return this.showcaseService.listResearchFindings();
  }

  @Post('findings')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER)
  @ApiOperation({ summary: 'Save researcher-authored interpretation and limitations' })
  saveFinding(@Body() dto: SaveResearchFindingDto, @Req() req: any) {
    return this.showcaseService.saveResearchFinding(dto, req.user?.id);
  }

  @Post('reports/export')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.RESEARCHER, UserRole.AUDITOR)
  @ApiOperation({ summary: 'Export structured integrity-hashed Research Report (JSON, JSONL, CSV, printable HTML)' })
  async exportReport(@Body() dto: GenerateReportDto, @Res() res: Response) {
    const out = await this.showcaseService.generateResearchReport(dto);
    res.setHeader('Content-Type', out.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${out.filename}"`);
    return res.send(out.body);
  }
}
