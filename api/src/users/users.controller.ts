import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { UsersService } from './users.service';

@ApiTags('usuarios')
@ApiBearerAuth()
@Controller('usuarios')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @RequirePermissions('users.read')
  list(@CurrentUser() user: JwtUser) {
    return this.users.list(user.tenantId);
  }

  @Get(':id')
  @RequirePermissions('users.read')
  get(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.users.get(user.tenantId, id);
  }

  @Post()
  @RequirePermissions('users.write')
  create(
    @CurrentUser() user: JwtUser,
    @Body()
    body: {
      email: string;
      name: string;
      password: string;
      roleIds: string[];
      accessExpiresAt?: string;
      mustResetPassword?: boolean;
    },
  ) {
    return this.users.create(user.tenantId, body);
  }

  @Patch(':id')
  @RequirePermissions('users.write')
  update(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body()
    body: {
      name?: string;
      email?: string;
      roleIds?: string[];
      accessExpiresAt?: string | null;
      mustResetPassword?: boolean;
    },
  ) {
    return this.users.update(user.tenantId, id, body);
  }

  @Patch(':id/ativo')
  @RequirePermissions('users.write')
  setActive(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
  ) {
    return this.users.setActive(user.tenantId, id, body.isActive);
  }

  @Patch(':id/password')
  @RequirePermissions('users.write')
  setPassword(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() body: { password: string; mustResetPassword?: boolean },
  ) {
    return this.users.setPassword(
      user.tenantId,
      id,
      body.password,
      body.mustResetPassword,
    );
  }

  @Post(':id/recovery-token')
  @RequirePermissions('users.write')
  recoveryToken(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.users.issueRecoveryToken(user.tenantId, id);
  }
}
