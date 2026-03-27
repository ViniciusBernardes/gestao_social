import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiBody } from '@nestjs/swagger';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { SetRolePermissionsDto } from './dto/set-role-permissions.dto';
import { RbacService } from './rbac.service';

@ApiTags('rbac')
@ApiBearerAuth()
@Controller('rbac')
export class RbacController {
  constructor(private readonly rbac: RbacService) {}

  @Get('roles')
  @RequirePermissions('users.read')
  roles() {
    return this.rbac.listRoles();
  }

  @Get('permissions')
  @RequirePermissions('users.read')
  permissions() {
    return this.rbac.listPermissions();
  }

  @Patch('roles/:roleId/permissions')
  @ApiBody({ type: SetRolePermissionsDto })
  @RequirePermissions('users.write')
  setRolePermissions(
    @Param('roleId') roleId: string,
    @Body() body: SetRolePermissionsDto,
  ) {
    return this.rbac.setRolePermissions(roleId, body.permissionIds);
  }

  @Get('me')
  me(@CurrentUser() user: JwtUser) {
    return user;
  }
}
