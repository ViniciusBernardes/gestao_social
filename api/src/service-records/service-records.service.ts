import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ServiceRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string, confidentialOnly?: boolean) {
    return this.prisma.serviceRecord.findMany({
      where: {
        tenantId,
        ...(confidentialOnly !== undefined
          ? { isConfidential: confidentialOnly }
          : {}),
      },
      include: { beneficiary: true, family: true, unit: true },
      orderBy: { occurredAt: 'desc' },
      take: 300,
    });
  }

  get(tenantId: string, id: string) {
    return this.prisma.serviceRecord.findFirst({
      where: { id, tenantId },
      include: {
        referrals: true,
        beneficiary: true,
        family: true,
        unit: true,
        professional: true,
      },
    });
  }

  create(
    tenantId: string,
    data: {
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
    return this.prisma.serviceRecord.create({
      data: {
        tenantId,
        unitId: data.unitId,
        familyId: data.familyId,
        beneficiaryId: data.beneficiaryId,
        professionalId: data.professionalId,
        type: data.type,
        summary: data.summary,
        detailedNotes: data.detailedNotes,
        isConfidential: data.isConfidential ?? false,
      },
    });
  }

  async addReferral(
    tenantId: string,
    serviceRecordId: string,
    destination: string,
    reason?: string,
  ) {
    await this.ensure(tenantId, serviceRecordId);
    return this.prisma.referral.create({
      data: { serviceRecordId, destination, reason },
    });
  }

  async update(
    tenantId: string,
    id: string,
    data: {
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
    await this.ensure(tenantId, id);
    return this.prisma.serviceRecord.update({
      where: { id },
      data,
    });
  }

  async remove(tenantId: string, id: string) {
    await this.ensure(tenantId, id);
    return this.prisma.serviceRecord.delete({ where: { id } });
  }

  private async ensure(tenantId: string, id: string) {
    const row = await this.prisma.serviceRecord.findFirst({
      where: { id, tenantId },
    });
    if (!row) throw new NotFoundException('Atendimento não encontrado');
  }
}
