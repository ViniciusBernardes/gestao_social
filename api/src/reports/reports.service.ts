import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

function escapeCsv(v: unknown) {
  let s: string;
  if (v == null) s = '';
  else if (typeof v === 'bigint') s = v.toString();
  else if (typeof v === 'object' && v !== null && 'toString' in v) {
    s = String((v as { toString: () => string }).toString());
  } else if (typeof v === 'object' && v !== null) {
    s = JSON.stringify(v);
  } else {
    s = String(v as string | number | boolean);
  }
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async familiesCsv(tenantId: string) {
    const rows = await this.prisma.family.findMany({
      where: { tenantId },
      include: { members: { include: { person: true } } },
    });
    const header = [
      'id',
      'codigo_familiar',
      'renda_mensal',
      'score_vulnerabilidade',
      'membros',
    ];
    const lines = [header.join(',')];
    for (const r of rows) {
      lines.push(
        [
          r.id,
          r.familyCode ?? '',
          r.monthlyIncome ?? '',
          r.vulnerabilityScore ?? '',
          r.members.length,
        ]
          .map(escapeCsv)
          .join(','),
      );
    }
    return lines.join('\n');
  }

  async serviceRecordsCsv(tenantId: string, from?: string) {
    const fromDate = from ? new Date(from) : new Date(0);
    const rows = await this.prisma.serviceRecord.findMany({
      where: { tenantId, occurredAt: { gte: fromDate } },
      include: { unit: true, beneficiary: true },
      orderBy: { occurredAt: 'desc' },
      take: 5000,
    });
    const header = [
      'data',
      'tipo',
      'unidade',
      'beneficiario',
      'resumo',
      'sigiloso',
    ];
    const lines = [header.join(',')];
    for (const r of rows) {
      lines.push(
        [
          r.occurredAt.toISOString(),
          r.type,
          r.unit?.name ?? '',
          r.beneficiary?.fullName ?? '',
          r.summary ?? '',
          r.isConfidential ? 'sim' : 'nao',
        ]
          .map(escapeCsv)
          .join(','),
      );
    }
    return lines.join('\n');
  }
}
