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
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { ServiceRecordsService } from './service-records.service';

@ApiTags('atendimentos')
@ApiBearerAuth()
@Controller('atendimentos')
export class ServiceRecordsController {
  constructor(private readonly records: ServiceRecordsService) {}

  @Get()
  @RequirePermissions('atendimentos.read')
  list(
    @CurrentUser() user: JwtUser,
    @Query('confidential') confidential?: string,
  ) {
    const confidentialOnly =
      confidential === 'true'
        ? true
        : confidential === 'false'
          ? false
          : undefined;
    return this.records.list(user.tenantId, confidentialOnly);
  }

  @Get(':id')
  @RequirePermissions('atendimentos.read')
  get(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.records.get(user.tenantId, id);
  }

  @Post()
  @RequirePermissions('atendimentos.write')
  create(
    @CurrentUser() user: JwtUser,
    @Body()
    body: {
      unitId?: string;
      familyId?: string;
      beneficiaryId?: string;
      professionalId?: string;
      type: string;
      summary?: string;
      detailedNotes?: string;
      isConfidential?: boolean;
    },
  ) {
    return this.records.create(user.tenantId, {
      unitId: body.unitId,
      familyId: body.familyId,
      beneficiaryId: body.beneficiaryId,
      professionalId: body.professionalId,
      type: body.type,
      summary: body.summary,
      detailedNotes: body.detailedNotes,
      isConfidential: body.isConfidential ?? false,
    });
  }

  @Post(':id/encaminhamentos')
  @RequirePermissions('atendimentos.write')
  referral(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() body: { destination: string; reason?: string },
  ) {
    return this.records.addReferral(
      user.tenantId,
      id,
      body.destination,
      body.reason,
    );
  }

  @Patch(':id')
  @RequirePermissions('atendimentos.write')
  patch(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body()
    body: {
      unitId?: string | null;
      familyId?: string | null;
      beneficiaryId?: string | null;
      professionalId?: string | null;
      type?: string;
      summary?: string | null;
      detailedNotes?: string | null;
      isConfidential?: boolean;
    },
  ) {
    return this.records.update(user.tenantId, id, body);
  }

  @Delete(':id')
  @RequirePermissions('atendimentos.write')
  remove(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.records.remove(user.tenantId, id);
  }
}
