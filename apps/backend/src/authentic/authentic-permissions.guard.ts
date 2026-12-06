import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';

export const AUTHENTIC_ACTIONS_KEY = 'authentic_required_actions';

export const AuthenticActions = (...actions: AuthenticAction[]) =>
  SetMetadata(AUTHENTIC_ACTIONS_KEY, actions);

const VALID_DATAHUB_ROLES = new Set<string>(Object.values(UserRole));

/**
 * Endpoint-level RBAC Guard for InterviewX DataHub Authentic Subsystem.
 * Enforces:
 * 1. Only valid internal DataHub governance roles are accepted (rejects end-user tokens).
 * 2. Every required AuthenticAction declared via @AuthenticActions(...) must be granted.
 * Works in tandem with service-layer assertPermission() calls for defense-in-depth.
 */
@Injectable()
export class AuthenticPermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredActions = this.reflector.getAllAndOverride<AuthenticAction[]>(
      AUTHENTIC_ACTIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    const request = context.switchToHttp().getRequest();
    const user = request?.user;

    if (!user || !user.role || !VALID_DATAHUB_ROLES.has(String(user.role))) {
      throw new ForbiddenException(
        'Access denied: valid InterviewX DataHub internal governance role is required.',
      );
    }

    if (!requiredActions || requiredActions.length === 0) {
      return true;
    }

    const role = user.role as UserRole;
    for (const action of requiredActions) {
      this.rbac.assertPermission(role, action);
    }

    return true;
  }
}
