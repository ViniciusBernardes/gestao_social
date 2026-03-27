import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GeoService {
  constructor(private readonly prisma: PrismaService) {}

  async familiesWithCoords(tenantId: string) {
    const rows = await this.prisma.family.findMany({
      where: {
        tenantId,
        latitude: { not: null },
        longitude: { not: null },
      },
      select: {
        id: true,
        familyCode: true,
        latitude: true,
        longitude: true,
        vulnerabilityScore: true,
      },
    });
    return rows.map((r) => ({
      id: r.id,
      codigo: r.familyCode,
      lat: r.latitude ? Number(r.latitude) : null,
      lng: r.longitude ? Number(r.longitude) : null,
      vulnerabilidade: r.vulnerabilityScore,
    }));
  }

  async unitsWithCoords(tenantId: string) {
    const rows = await this.prisma.organizationalUnit.findMany({
      where: {
        tenantId,
        isActive: true,
        latitude: { not: null },
        longitude: { not: null },
      },
      select: {
        id: true,
        name: true,
        type: true,
        latitude: true,
        longitude: true,
      },
    });
    return rows.map((r) => ({
      id: r.id,
      nome: r.name,
      tipo: r.type,
      lat: r.latitude ? Number(r.latitude) : null,
      lng: r.longitude ? Number(r.longitude) : null,
    }));
  }

  async vulnerabilityByRegion(tenantId: string) {
    const rows = await this.prisma.family.findMany({
      where: { tenantId },
      include: {
        members: {
          take: 1,
          include: {
            person: {
              select: {
                city: true,
                state: true,
                ibgeCity: { include: { state: true } },
              },
            },
          },
        },
      },
    });
    const map = new Map<string, { count: number; sum: number }>();
    for (const r of rows) {
      const p = r.members[0]?.person;
      const key = p?.ibgeCity
        ? `${p.ibgeCity.name}/${p.ibgeCity.state.uf}`
        : `${p?.city ?? '—'}/${p?.state ?? '—'}`;
      const cur = map.get(key) ?? { count: 0, sum: 0 };
      cur.count += 1;
      cur.sum += r.vulnerabilityScore ?? 0;
      map.set(key, cur);
    }
    return [...map.entries()].map(([regiao, v]) => ({
      regiao,
      familias: v.count,
      media_vulnerabilidade: v.count ? v.sum / v.count : 0,
    }));
  }
}
