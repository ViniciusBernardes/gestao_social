import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FamiliesService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string) {
    return this.prisma.family.findMany({
      where: { tenantId },
      include: { members: { include: { person: true } } },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  get(tenantId: string, id: string) {
    return this.prisma.family.findFirst({
      where: { id, tenantId },
      include: { members: { include: { person: true } } },
    });
  }

  create(tenantId: string, data: Omit<Prisma.FamilyCreateInput, 'tenant'>) {
    return this.prisma.family.create({ data: { ...data, tenantId } });
  }

  async update(tenantId: string, id: string, data: Prisma.FamilyUpdateInput) {
    await this.ensure(tenantId, id);
    return this.prisma.family.update({ where: { id }, data });
  }

  async remove(tenantId: string, id: string) {
    await this.ensure(tenantId, id);
    return this.prisma.$transaction(async (tx) => {
      await tx.serviceRecord.updateMany({
        where: { tenantId, familyId: id },
        data: { familyId: null },
      });
      await tx.family.delete({ where: { id } });
    });
  }

  private async ensure(tenantId: string, id: string) {
    const row = await this.prisma.family.findFirst({ where: { id, tenantId } });
    if (!row) throw new NotFoundException('Família não encontrada');
  }
}
