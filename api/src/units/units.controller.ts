import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UnitType } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { UnitsService } from './units.service';

@ApiTags('units')
@ApiBearerAuth()
@Controller('units')
export class UnitsController {
  constructor(private readonly units: UnitsService) {}

  @Get()
  @RequirePermissions('units.read')
  list(
    @CurrentUser() user: JwtUser,
    @Query('type') type?: UnitType,
    @Query('includeInactive') includeInactive?: string,
  ) {
    return this.units.list(user.tenantId, type, includeInactive === 'true');
  }

  @Get(':id')
  @RequirePermissions('units.read')
  get(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.units.get(user.tenantId, id);
  }

  @Post()
  @RequirePermissions('units.write')
  create(
    @CurrentUser() user: JwtUser,
    @Body()
    body: {
      name: string;
      type: UnitType;
      address?: string;
      latitude?: number;
      longitude?: number;
    },
  ) {
    return this.units.create(user.tenantId, body);
  }

  @Patch(':id')
  @RequirePermissions('units.write')
  patch(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.units.update(user.tenantId, id, body);
  }

  @Delete(':id')
  @RequirePermissions('units.write')
  remove(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.units.remove(user.tenantId, id);
  }
}
