import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async indicators(tenantId: string, from?: string, to?: string) {
    const fromDate = from
      ? new Date(from)
      : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const toDate = to ? new Date(to) : new Date();

    const [families, persons, atendimentos, beneficios, vulneraveis] =
      await Promise.all([
        this.prisma.family.count({ where: { tenantId } }),
        this.prisma.person.count({ where: { tenantId, mergedIntoId: null } }),
        this.prisma.serviceRecord.count({
          where: { tenantId, occurredAt: { gte: fromDate, lte: toDate } },
        }),
        this.prisma.benefitGrant.count({
          where: { tenantId, grantedAt: { gte: fromDate, lte: toDate } },
        }),
        this.prisma.family.count({
          where: { tenantId, vulnerabilityScore: { gte: 1 } },
        }),
      ]);

    return {
      periodo: { de: fromDate.toISOString(), ate: toDate.toISOString() },
      rma: {
        familias: families,
        pessoas: persons,
        atendimentos_no_periodo: atendimentos,
        concessoes_beneficio_no_periodo: beneficios,
        familias_com_indicador_vulnerabilidade: vulneraveis,
      },
      nota: 'Indicadores agregados para referência RMA — ajuste conforme normativa municipal/estadual.',
    };
  }
}
