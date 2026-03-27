import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';
import type { JwtUser } from '../auth/types/jwt-user.type';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<{
      method: string;
      route?: { path?: string };
      user?: JwtUser;
      ip?: string;
      headers: { 'user-agent'?: string };
    }>();
    const user = req.user;
    const tenantId = user?.tenantId;
    if (
      !tenantId ||
      !user?.sub ||
      !['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
    ) {
      return next.handle();
    }
    const action = `${req.method} ${req.route?.path ?? ''}`.trim();
    return next.handle().pipe(
      tap({
        next: () => {
          void this.prisma.auditLog
            .create({
              data: {
                tenantId,
                userId: user.sub,
                action,
                entity: 'HTTP',
                metadata: { path: req.route?.path },
                ip: req.ip,
                userAgent: req.headers['user-agent'],
              },
            })
            .catch(() => undefined);
        },
      }),
    );
  }
}
