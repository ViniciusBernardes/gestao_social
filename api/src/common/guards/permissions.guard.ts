import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import type { JwtUser } from '../../auth/types/jwt-user.type';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required?.length) {
      return true;
    }
    const request = context.switchToHttp().getRequest<{ user: JwtUser }>();
    const user = request.user;
    if (!user?.permissions?.length) {
      throw new ForbiddenException('Permissão insuficiente');
    }
    const ok = required.every((code) => user.permissions.includes(code));
    if (!ok) {
      throw new ForbiddenException('Permissão insuficiente para esta operação');
    }
    return true;
  }
}
