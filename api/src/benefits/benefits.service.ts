import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BenefitsService {
  constructor(private readonly prisma: PrismaService) {}

  listTypes(tenantId: string) {
    return this.prisma.benefitType.findMany({
      where: { tenantId },
      include: { inventories: true },
    });
  }

  createType(
    tenantId: string,
    body: { name: string; description?: string; unit?: string },
  ) {
    return this.prisma.benefitType.create({
      data: {
        tenantId,
        name: body.name,
        description: body.description,
        unit: body.unit,
      },
    });
  }

  async grant(
    tenantId: string,
    benefitTypeId: string,
    personId: string,
    quantity = 1,
  ) {
    return this.prisma.benefitGrant.create({
      data: { tenantId, benefitTypeId, personId, quantity },
    });
  }

  listGrants(tenantId: string) {
    return this.prisma.benefitGrant.findMany({
      where: { tenantId },
      include: { person: true, benefitType: true },
      orderBy: { grantedAt: 'desc' },
      take: 200,
    });
  }

  async adjustStock(tenantId: string, benefitTypeId: string, quantity: number) {
    const inv = await this.prisma.benefitInventory.findFirst({
      where: { tenantId, benefitTypeId },
    });
    if (!inv) {
      return this.prisma.benefitInventory.create({
        data: { tenantId, benefitTypeId, quantity },
      });
    }
    return this.prisma.benefitInventory.update({
      where: { id: inv.id },
      data: { quantity },
    });
  }
}
