import { Injectable } from '@nestjs/common';
import { IntegrationProvider } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class IntegrationsService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string) {
    return this.prisma.integrationConfig.findMany({ where: { tenantId } });
  }

  update(
    tenantId: string,
    provider: IntegrationProvider,
    body: { enabled?: boolean; settingsJson?: object },
  ) {
    return this.prisma.integrationConfig.upsert({
      where: { tenantId_provider: { tenantId, provider } },
      create: {
        tenantId,
        provider,
        enabled: body.enabled ?? false,
        settingsJson: body.settingsJson ?? {},
        lastSyncAt: body.enabled ? new Date() : undefined,
      },
      update: {
        enabled: body.enabled,
        settingsJson: body.settingsJson,
        lastSyncAt: body.enabled ? new Date() : undefined,
      },
    });
  }
}
