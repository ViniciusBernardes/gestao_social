import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SocialPlanService {
  constructor(private readonly prisma: PrismaService) {}

  listFamilyPlans(tenantId: string) {
    return this.prisma.familyPlan.findMany({
      where: { tenantId },
      include: { family: true },
      orderBy: { startedAt: 'desc' },
    });
  }

  createFamilyPlan(
    tenantId: string,
    body: { familyId: string; title: string; goalsJson?: object },
  ) {
    return this.prisma.familyPlan.create({
      data: {
        tenantId,
        familyId: body.familyId,
        title: body.title,
        goalsJson: body.goalsJson ?? undefined,
      },
    });
  }

  listPia(tenantId: string, personId: string) {
    return this.prisma.pia.findMany({
      where: { tenantId, personId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  createPia(tenantId: string, personId: string, contentJson: object) {
    return this.prisma.pia.create({
      data: { tenantId, personId, contentJson: contentJson },
    });
  }

  listMonitoring(tenantId: string) {
    return this.prisma.monitoringRecord.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  addMonitoring(
    tenantId: string,
    body: {
      referenceType: string;
      referenceId: string;
      notes?: string;
      nextVisitAt?: string;
    },
  ) {
    return this.prisma.monitoringRecord.create({
      data: {
        tenantId,
        referenceType: body.referenceType,
        referenceId: body.referenceId,
        notes: body.notes,
        nextVisitAt: body.nextVisitAt ? new Date(body.nextVisitAt) : undefined,
      },
    });
  }
}
