import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { SocialPlanService } from './social-plan.service';

@ApiTags('acompanhamento')
@ApiBearerAuth()
@Controller('acompanhamento')
export class SocialPlanController {
  constructor(private readonly plan: SocialPlanService) {}

  @Get('planos-familiares')
  @RequirePermissions('families.read')
  familyPlans(@CurrentUser() user: JwtUser) {
    return this.plan.listFamilyPlans(user.tenantId);
  }

  @Post('planos-familiares')
  @RequirePermissions('families.write')
  createFamilyPlan(
    @CurrentUser() user: JwtUser,
    @Body() body: { familyId: string; title: string; goalsJson?: object },
  ) {
    return this.plan.createFamilyPlan(user.tenantId, body);
  }

  @Get('pia/:personId')
  @RequirePermissions('persons.read')
  piaList(@CurrentUser() user: JwtUser, @Param('personId') personId: string) {
    return this.plan.listPia(user.tenantId, personId);
  }

  @Post('pia')
  @RequirePermissions('persons.write')
  createPia(
    @CurrentUser() user: JwtUser,
    @Body() body: { personId: string; contentJson: object },
  ) {
    return this.plan.createPia(user.tenantId, body.personId, body.contentJson);
  }

  @Get('monitoramento')
  @RequirePermissions('families.read')
  monitoring(@CurrentUser() user: JwtUser) {
    return this.plan.listMonitoring(user.tenantId);
  }

  @Post('monitoramento')
  @RequirePermissions('families.write')
  addMonitoring(
    @CurrentUser() user: JwtUser,
    @Body()
    body: {
      referenceType: string;
      referenceId: string;
      notes?: string;
      nextVisitAt?: string;
    },
  ) {
    return this.plan.addMonitoring(user.tenantId, body);
  }
}
