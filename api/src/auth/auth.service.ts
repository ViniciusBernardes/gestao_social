import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const tenant = await this.prisma.tenant.findFirst({
      where: { slug: dto.tenantSlug, isActive: true },
    });
    if (!tenant) {
      throw new UnauthorizedException('Tenant inválido ou inativo');
    }

    const user = await this.prisma.user.findFirst({
      where: {
        tenantId: tenant.id,
        email: dto.email.toLowerCase(),
        isActive: true,
      },
    });
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const match = await bcrypt.compare(dto.password, user.passwordHash);
    if (!match) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (user.accessExpiresAt && user.accessExpiresAt < new Date()) {
      throw new UnauthorizedException(
        'Acesso expirado. Contate o administrador municipal.',
      );
    }

    const access_token = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
    });
    return {
      access_token,
      token_type: 'Bearer' as const,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        tenantId: user.tenantId,
        tenantSlug: tenant.slug,
        mustResetPassword: user.mustResetPassword,
      },
    };
  }

  async forgotPassword(email: string, tenantSlug: string) {
    const tenant = await this.prisma.tenant.findFirst({
      where: { slug: tenantSlug },
    });
    if (!tenant) {
      return { message: 'Se o e-mail existir, enviaremos instruções.' };
    }
    const user = await this.prisma.user.findFirst({
      where: { tenantId: tenant.id, email: email.toLowerCase() },
    });
    if (!user) {
      return { message: 'Se o e-mail existir, enviaremos instruções.' };
    }
    const token = randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 1000 * 60 * 60);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordResetToken: token, passwordResetExpires: expires },
    });
    return {
      message:
        'Token de recuperação gerado (em produção, enviar por e-mail seguro).',
      dev_reset_token:
        process.env.NODE_ENV !== 'production' ? token : undefined,
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpires: { gt: new Date() },
      },
    });
    if (!user) {
      throw new UnauthorizedException('Token inválido ou expirado');
    }
    const hash = await bcrypt.hash(newPassword, 12);
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hash,
        passwordResetToken: null,
        passwordResetExpires: null,
        mustResetPassword: false,
      },
    });
    return { message: 'Senha alterada com sucesso' };
  }
}
