import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Optional,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly expectedInternalKey: string;

  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
    private readonly config: ConfigService,
    @Optional() private readonly prisma?: PrismaService,
  ) {
    const nodeEnv = this.config.get<string>('NODE_ENV', 'development');
    const configuredKey = this.config.get<string>('INTERNAL_SERVICE_KEY');
    if (nodeEnv === 'production' && !configuredKey) {
      throw new Error('FATAL: INTERNAL_SERVICE_KEY must be configured in production.');
    }
    const workerKey = this.config.get<string>('GPU_TRAINING_WORKER_TOKEN');
    if (configuredKey && workerKey && configuredKey === workerKey) {
      throw new Error('GPU_TRAINING_WORKER_TOKEN must differ from INTERNAL_SERVICE_KEY.');
    }
    this.expectedInternalKey = configuredKey || '';
  }

  private isInternalKeyValid(candidate: unknown): boolean {
    if (!this.expectedInternalKey || typeof candidate !== 'string' || !candidate) return false;
    if (candidate === this.config.get<string>('GPU_TRAINING_WORKER_TOKEN')) return false;
    const candidateHash = crypto.createHash('sha256').update(candidate).digest();
    const expectedHash = crypto.createHash('sha256').update(this.expectedInternalKey).digest();
    return crypto.timingSafeEqual(candidateHash, expectedHash);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    // 1. Check for Bearer Token
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      const payload = this.authService.verifyJwt(token);

      let effectiveRole = payload.role;
      let effectiveEmail = payload.email;
      let effectiveFullName = payload.fullName;

      if (typeof payload.sub !== 'string' || !payload.sub) {
        throw new UnauthorizedException('Invalid principal');
      }
      const isDevPrincipal = payload.sub.startsWith('dev-');
      if (isDevPrincipal && this.config.get<string>('NODE_ENV') === 'production') {
        throw new UnauthorizedException('Development principal is disabled in production');
      }
      // Every real principal requires an active, authoritative database record.
      if (!isDevPrincipal) {
        if (!this.prisma) throw new UnauthorizedException('Account verification unavailable');
        try {
          const dbUser = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            select: { id: true, email: true, role: true, fullName: true, isActive: true },
          });
          if (!dbUser) throw new UnauthorizedException('Account not found');
          if (!dbUser.isActive) {
            throw new UnauthorizedException('บัญชีผู้ใช้งานถูกระงับการใช้งาน (Account Deactivated)');
          }
          effectiveRole = dbUser.role;
          effectiveEmail = dbUser.email;
          effectiveFullName = dbUser.fullName;
        } catch (err) {
          if (err instanceof UnauthorizedException) {
            throw err;
          }
          throw new UnauthorizedException('Account verification unavailable');
        }
      }

      request.user = {
        id: payload.sub,
        email: effectiveEmail,
        role: effectiveRole,
        fullName: effectiveFullName,
      };
      return true;
    }

    // 2. Machine principals have no human RBAC role. User/admin routes remain denied.
    const internalKey = request.headers['x-internal-service-key'];
    if (this.isInternalKeyValid(internalKey)) {
      request.user = {
        id: 'system-internal-service',
        email: 'internal-service@interviewx.local',
        role: 'INTERNAL_SERVICE',
        fullName: 'InterviewX Internal Service',
      };
      return true;
    }

    throw new UnauthorizedException(
      'จำเป็นต้องเข้าสู่ระบบก่อนใช้งาน (Missing or Invalid Bearer Token)',
    );
  }
}
