import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SocialProgramType } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { ProgramsService } from './programs.service';

@ApiTags('programas-sociais')
@ApiBearerAuth()
@Controller('programas')
export class ProgramsController {
  constructor(private readonly programs: ProgramsService) {}

  @Get()
  @RequirePermissions('dashboard.read')
  list(@CurrentUser() user: JwtUser) {
    return this.programs.list(user.tenantId);
  }

  @Get('tipos')
  @RequirePermissions('dashboard.read')
  types() {
    return Object.values(SocialProgramType);
  }
}
