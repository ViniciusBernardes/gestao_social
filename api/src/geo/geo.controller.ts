import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { GeoService } from './geo.service';

@ApiTags('geo')
@ApiBearerAuth()
@Controller('geo')
export class GeoController {
  constructor(private readonly geo: GeoService) {}

  @Get('familias')
  @RequirePermissions('families.read')
  families(@CurrentUser() user: JwtUser) {
    return this.geo.familiesWithCoords(user.tenantId);
  }

  @Get('unidades')
  @RequirePermissions('units.read')
  units(@CurrentUser() user: JwtUser) {
    return this.geo.unitsWithCoords(user.tenantId);
  }

  @Get('agregado-vulnerabilidade')
  @RequirePermissions('dashboard.read')
  vuln(@CurrentUser() user: JwtUser) {
    return this.geo.vulnerabilityByRegion(user.tenantId);
  }
}
