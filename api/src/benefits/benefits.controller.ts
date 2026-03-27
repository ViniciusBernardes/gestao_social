import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { BenefitsService } from './benefits.service';

@ApiTags('beneficios')
@ApiBearerAuth()
@Controller('beneficios')
export class BenefitsController {
  constructor(private readonly benefits: BenefitsService) {}

  @Get('tipos')
  @RequirePermissions('beneficios.read')
  types(@CurrentUser() user: JwtUser) {
    return this.benefits.listTypes(user.tenantId);
  }

  @Post('tipos')
  @RequirePermissions('beneficios.write')
  createType(
    @CurrentUser() user: JwtUser,
    @Body() body: { name: string; description?: string; unit?: string },
  ) {
    return this.benefits.createType(user.tenantId, body);
  }

  @Get('concessoes')
  @RequirePermissions('beneficios.read')
  grants(@CurrentUser() user: JwtUser) {
    return this.benefits.listGrants(user.tenantId);
  }

  @Post('conceder')
  @RequirePermissions('beneficios.write')
  grant(
    @CurrentUser() user: JwtUser,
    @Body()
    body: { benefitTypeId: string; personId: string; quantity?: number },
  ) {
    return this.benefits.grant(
      user.tenantId,
      body.benefitTypeId,
      body.personId,
      body.quantity,
    );
  }

  @Patch('estoque/:benefitTypeId')
  @RequirePermissions('beneficios.write')
  stock(
    @CurrentUser() user: JwtUser,
    @Param('benefitTypeId') benefitTypeId: string,
    @Body() body: { quantity: number },
  ) {
    return this.benefits.adjustStock(
      user.tenantId,
      benefitTypeId,
      body.quantity,
    );
  }
}
