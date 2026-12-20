import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { DEFAULT_BASE_MODEL, SUPPORTED_GPU_MODELS, MODEL_COMPATIBILITY_REGISTRY } from './supported-models';

@ApiTags('Supported Base Models')
@ApiBearerAuth()
@Controller('models')
export class SupportedModelsController {
  @Get('supported')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Supported GPU base models and recommended GPU memory' })
  supported() {
    return { default_base_model: DEFAULT_BASE_MODEL, models: SUPPORTED_GPU_MODELS.map(model => ({
      ...model, compatibility: MODEL_COMPATIBILITY_REGISTRY[model.id],
    })) };
  }
}
