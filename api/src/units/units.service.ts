import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, UnitType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UnitsService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string, type?: UnitType, includeInactive?: boolean) {
    return this.prisma.organizationalUnit.findMany({
      where: {
        tenantId,
        ...(type ? { type } : {}),
        ...(!includeInactive ? { isActive: true } : {}),
      },
      orderBy: { name: 'asc' },
    });
  }

  get(tenantId: string, id: string) {
    return this.prisma.organizationalUnit.findFirst({
      where: { id, tenantId },
      include: { teams: true },
    });
  }

  create(
    tenantId: string,
    data: Omit<Prisma.OrganizationalUnitCreateInput, 'tenant'>,
  ) {
    return this.prisma.organizationalUnit.create({
      data: { ...data, tenantId },
    });
  }

  async update(
    tenantId: string,
    id: string,
    data: Prisma.OrganizationalUnitUpdateInput,
  ) {
    await this.ensure(tenantId, id);
    return this.prisma.organizationalUnit.update({ where: { id }, data });
  }

  async remove(tenantId: string, id: string) {
    await this.ensure(tenantId, id);
    return this.prisma.organizationalUnit.update({
      where: { id },
      data: { isActive: false },
    });
  }

  private async ensure(tenantId: string, id: string) {
    const row = await this.prisma.organizationalUnit.findFirst({
      where: { id, tenantId },
    });
    if (!row) throw new NotFoundException('Unidade não encontrada');
  }
}
