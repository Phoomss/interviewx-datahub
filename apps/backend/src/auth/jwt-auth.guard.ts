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
    this.expectedInternalKey =
      configuredKey || 'interviewx_internal_service_secret_key_2026';
  }

  private isInternalKeyValid(candidate: unknown): boolean {
    if (typeof candidate !== 'string' || !candidate) return false;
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

      // Authoritative DB check: reject deactivated accounts and use live DB role
      if (this.prisma && payload.sub && !payload.sub.startsWith('dev-')) {
        try {
          const dbUser = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            select: { id: true, email: true, role: true, fullName: true, isActive: true },
          });
          if (dbUser) {
            if (!dbUser.isActive) {
              throw new UnauthorizedException('บัญชีผู้ใช้งานถูกระงับการใช้งาน (Account Deactivated)');
            }
            effectiveRole = dbUser.role;
            effectiveEmail = dbUser.email;
            effectiveFullName = dbUser.fullName;
          }
        } catch (err) {
          if (err instanceof UnauthorizedException) {
            throw err;
          }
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

    // 2. Allow Internal Service Key for machine-to-machine calls (AI Service <-> Backend)
    const internalKey = request.headers['x-internal-service-key'];
    if (this.isInternalKeyValid(internalKey)) {
      request.user = {
        id: 'system-internal-service',
        email: 'internal-service@interviewx.local',
        role: 'ADMIN',
        fullName: 'InterviewX Internal Service',
      };
      return true;
    }

    throw new UnauthorizedException(
      'จำเป็นต้องเข้าสู่ระบบก่อนใช้งาน (Missing or Invalid Bearer Token)',
    );
  }
}
