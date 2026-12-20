import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { AuthService } from './auth.service';

function makeExecutionContext(request: any, handler: any = () => {}, cls: any = class {}) {
  return {
    getHandler: () => handler,
    getClass: () => cls,
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as any;
}

describe('JwtAuthGuard & RolesGuard - Global Authentication and RBAC', () => {
  let reflector: Reflector;
  let authService: AuthService;
  let mockPrisma: any;
  let mockConfig: any;
  let jwtGuard: JwtAuthGuard;

  beforeEach(() => {
    reflector = new Reflector();
    mockPrisma = {
      user: {
        findUnique: mock().mockResolvedValue({
          id: 'user-1',
          email: 'eng@interviewx.local',
          role: 'ML_ENGINEER',
          fullName: 'ML Engineer',
          isActive: true,
        }),
      },
    };
    mockConfig = {
      get: mock().mockImplementation((key: string, defaultVal?: string) => {
        if (key === 'JWT_SECRET') return 'test_jwt_secret_for_guards_spec_2026';
        if (key === 'INTERNAL_SERVICE_KEY') return 'test_internal_key_2026';
        if (key === 'GPU_TRAINING_WORKER_TOKEN') return 'test_worker_token';
        if (key === 'NODE_ENV') return 'test';
        return defaultVal;
      }),
    };
    authService = new AuthService(mockPrisma, mockConfig);
    jwtGuard = new JwtAuthGuard(reflector, authService, mockConfig, mockPrisma);
  });

  it('should reject unauthenticated requests on non-public endpoints with 401', async () => {
    const req: any = { headers: {} };
    await expect(jwtGuard.canActivate(makeExecutionContext(req))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should allow valid Bearer JWT and override token role with live DB role', async () => {
    // Token claims ADMIN, but DB says ML_ENGINEER
    const token = authService.signJwt({
      sub: 'user-1',
      email: 'eng@interviewx.local',
      role: 'ADMIN',
      fullName: 'ML Engineer',
    });
    const req: any = { headers: { authorization: `Bearer ${token}` } };

    const ok = await jwtGuard.canActivate(makeExecutionContext(req));
    expect(ok).toBe(true);
    expect(req.user.role).toBe('ML_ENGINEER');
  });

  it('should reject deactivated users even with a valid unexpired JWT', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'user-deactivated',
      email: 'revoked@interviewx.local',
      role: 'ADMIN',
      fullName: 'Revoked Admin',
      isActive: false,
    });
    const token = authService.signJwt({
      sub: 'user-deactivated',
      email: 'revoked@interviewx.local',
      role: 'ADMIN',
      fullName: 'Revoked Admin',
    });
    const req: any = { headers: { authorization: `Bearer ${token}` } };

    await expect(jwtGuard.canActivate(makeExecutionContext(req))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should accept valid x-internal-service-key for service-to-service calls', async () => {
    const req: any = { headers: { 'x-internal-service-key': 'test_internal_key_2026' } };
    const ok = await jwtGuard.canActivate(makeExecutionContext(req));
    expect(ok).toBe(true);
    expect(req.user.role).toBe('INTERNAL_SERVICE');
    const roles = new RolesGuard({ getAllAndOverride: () => ['ADMIN'] } as any);
    expect(() => roles.canActivate(makeExecutionContext(req))).toThrow(ForbiddenException);
  });

  for (const failure of ['missing', 'database-error', 'prisma-unavailable', 'production-dev']) {
    it(`fails closed with 401 for ${failure}`, async () => {
      if (failure === 'missing') mockPrisma.user.findUnique.mockResolvedValue(null);
      if (failure === 'database-error') mockPrisma.user.findUnique.mockRejectedValue(new Error('DB offline'));
      const config = { get: (key: string, fallback?: string) =>
        key === 'NODE_ENV' ? 'production' : mockConfig.get(key, fallback) } as any;
      const guard = new JwtAuthGuard(reflector, authService, config,
        failure === 'prisma-unavailable' ? undefined : mockPrisma);
      const token = authService.signJwt({ sub: failure === 'production-dev' ? 'dev-admin' : 'user-1',
        email: 'test@example.invalid', role: 'ADMIN', fullName: 'Test' });
      const req: any = { headers: { authorization: `Bearer ${token}` } };
      await expect(guard.canActivate(makeExecutionContext(req))).rejects.toThrow(UnauthorizedException);
      expect(req.user).toBeUndefined();
    });
  }

  it('rejects worker tokens before an ADMIN endpoint is reached', async () => {
    const req: any = { headers: { 'x-internal-service-key': 'test_worker_token' } };
    await expect(jwtGuard.canActivate(makeExecutionContext(req))).rejects.toThrow(UnauthorizedException);
    expect(req.user).toBeUndefined();
  });

  it('has no known development fallback for an unconfigured internal key', async () => {
    const config = { get: (key: string) => key === 'INTERNAL_SERVICE_KEY'
      ? undefined : mockConfig.get(key) } as any;
    const guard = new JwtAuthGuard(reflector, authService, config, mockPrisma);
    await expect(guard.canActivate(makeExecutionContext({ headers: {
      'x-internal-service-key': 'interviewx_internal_service_secret_key_2026',
    } }))).rejects.toThrow(UnauthorizedException);
  });

  it('rejects reuse of the internal key as worker token', () => {
    const config = { get: (key: string) => key === 'GPU_TRAINING_WORKER_TOKEN'
      ? 'test_internal_key_2026' : mockConfig.get(key) } as any;
    expect(() => new JwtAuthGuard(reflector, authService, config, mockPrisma)).toThrow('must differ');
  });

  it('allows development principals only outside production', async () => {
    const token = authService.signJwt({ sub: 'dev-admin', email: 'test@example.invalid', role: 'ADMIN', fullName: 'Test' });
    expect(await jwtGuard.canActivate(makeExecutionContext({ headers: { authorization: `Bearer ${token}` } }))).toBe(true);
    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('should enforce @Roles metadata and reject insufficient roles with 403', () => {
    const stubReflector = {
      getAllAndOverride: () => ['ADMIN'],
    } as any;
    const guard = new RolesGuard(stubReflector);

    expect(() =>
      guard.canActivate(makeExecutionContext({ user: { id: 'u1', role: 'VIEWER' } })),
    ).toThrow(ForbiddenException);

    expect(
      guard.canActivate(makeExecutionContext({ user: { id: 'u2', role: 'ADMIN' } })),
    ).toBe(true);
  });
});
