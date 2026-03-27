import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IntegrationProvider } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { IntegrationsService } from './integrations.service';

@ApiTags('integracoes')
@ApiBearerAuth()
@Controller('integracoes')
export class IntegrationsController {
  constructor(private readonly integrations: IntegrationsService) {}

  @Get()
  @RequirePermissions('integracoes.write')
  list(@CurrentUser() user: JwtUser) {
    return this.integrations.list(user.tenantId);
  }

  @Patch(':provider')
  @RequirePermissions('integracoes.write')
  update(
    @CurrentUser() user: JwtUser,
    @Param('provider') provider: IntegrationProvider,
    @Body() body: { enabled?: boolean; settingsJson?: object },
  ) {
    return this.integrations.update(user.tenantId, provider, body);
  }
}
