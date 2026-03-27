import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

type CreateUserBody = {
  email: string;
  name: string;
  password: string;
  roleIds: string[];
  accessExpiresAt?: string;
  mustResetPassword?: boolean;
};

type UpdateUserBody = {
  name?: string;
  email?: string;
  roleIds?: string[];
  accessExpiresAt?: string | null;
  mustResetPassword?: boolean;
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string) {
    return this.prisma.user.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        mustResetPassword: true,
        accessExpiresAt: true,
        createdAt: true,
        roles: { include: { role: true } },
      },
    });
  }

  get(tenantId: string, id: string) {
    return this.prisma.user.findFirst({
      where: { id, tenantId },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        mustResetPassword: true,
        accessExpiresAt: true,
        createdAt: true,
        roles: { include: { role: true } },
      },
    });
  }

  async create(tenantId: string, body: CreateUserBody) {
    const exists = await this.prisma.user.findFirst({
      where: { tenantId, email: body.email.toLowerCase() },
    });
    if (exists) throw new ConflictException('E-mail já cadastrado');
    const hash = await bcrypt.hash(body.password, 12);
    const user = await this.prisma.user.create({
      data: {
        tenantId,
        email: body.email.toLowerCase(),
        name: body.name,
        passwordHash: hash,
        mustResetPassword: body.mustResetPassword ?? false,
        accessExpiresAt: body.accessExpiresAt
          ? new Date(body.accessExpiresAt)
          : undefined,
      },
    });
    await this.replaceRoles(user.id, body.roleIds ?? []);
    return this.get(tenantId, user.id);
  }

  async update(tenantId: string, id: string, body: UpdateUserBody) {
    const current = await this.ensure(tenantId, id);
    if (body.email && body.email.toLowerCase() !== current.email) {
      const exists = await this.prisma.user.findFirst({
        where: { tenantId, email: body.email.toLowerCase(), id: { not: id } },
      });
      if (exists) throw new ConflictException('E-mail já cadastrado');
    }
    await this.prisma.user.update({
      where: { id },
      data: {
        name: body.name,
        email: body.email ? body.email.toLowerCase() : undefined,
        mustResetPassword: body.mustResetPassword,
        accessExpiresAt:
          body.accessExpiresAt === undefined
            ? undefined
            : body.accessExpiresAt
              ? new Date(body.accessExpiresAt)
              : null,
      },
    });
    if (body.roleIds) await this.replaceRoles(id, body.roleIds);
    return this.get(tenantId, id);
  }

  async setActive(tenantId: string, id: string, isActive: boolean) {
    await this.ensure(tenantId, id);
    return this.prisma.user.update({ where: { id }, data: { isActive } });
  }

  async setPassword(
    tenantId: string,
    id: string,
    password: string,
    mustResetPassword = false,
  ) {
    await this.ensure(tenantId, id);
    const hash = await bcrypt.hash(password, 12);
    return this.prisma.user.update({
      where: { id },
      data: {
        passwordHash: hash,
        mustResetPassword,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    });
  }

  async issueRecoveryToken(tenantId: string, id: string) {
    await this.ensure(tenantId, id);
    const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
    const expires = new Date(Date.now() + 1000 * 60 * 60);
    await this.prisma.user.update({
      where: { id },
      data: {
        passwordResetToken: token,
        passwordResetExpires: expires,
      },
    });
    return { token, expiresAt: expires.toISOString() };
  }

  private async replaceRoles(userId: string, roleIds: string[]) {
    await this.prisma.userRole.deleteMany({ where: { userId } });
    for (const roleId of [...new Set(roleIds)]) {
      await this.prisma.userRole.create({ data: { userId, roleId } });
    }
  }

  private async ensure(tenantId: string, id: string) {
    const row = await this.prisma.user.findFirst({ where: { id, tenantId } });
    if (!row) throw new NotFoundException('Usuário não encontrado');
    return row;
  }
}
