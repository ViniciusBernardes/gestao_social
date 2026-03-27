import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { FamiliesService } from './families.service';

@ApiTags('families')
@ApiBearerAuth()
@Controller('families')
export class FamiliesController {
  constructor(private readonly families: FamiliesService) {}

  @Get()
  @RequirePermissions('families.read')
  list(@CurrentUser() user: JwtUser) {
    return this.families.list(user.tenantId);
  }

  @Get(':id')
  @RequirePermissions('families.read')
  get(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.families.get(user.tenantId, id);
  }

  @Post()
  @RequirePermissions('families.write')
  create(
    @CurrentUser() user: JwtUser,
    @Body()
    body: {
      familyCode?: string;
      monthlyIncome?: number;
      perCapitaIncome?: number;
      vulnerabilityScore?: number;
      vulnerabilityNotes?: string;
      addressLine?: string;
      latitude?: number;
      longitude?: number;
    },
  ) {
    return this.families.create(user.tenantId, body);
  }

  @Patch(':id')
  @RequirePermissions('families.write')
  update(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body()
    body: {
      familyCode?: string;
      monthlyIncome?: number;
      perCapitaIncome?: number;
      vulnerabilityScore?: number;
      vulnerabilityNotes?: string;
      addressLine?: string;
      latitude?: number;
      longitude?: number;
    },
  ) {
    return this.families.update(user.tenantId, id, body);
  }

  @Delete(':id')
  @RequirePermissions('families.write')
  remove(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.families.remove(user.tenantId, id);
  }
}
