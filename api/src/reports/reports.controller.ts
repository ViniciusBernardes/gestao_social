import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { ReportsService } from './reports.service';

@ApiTags('relatorios')
@ApiBearerAuth()
@Controller('relatorios')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('familias.csv')
  @RequirePermissions('relatorios.read')
  async familiesCsv(@CurrentUser() user: JwtUser, @Res() res: Response) {
    const csv = await this.reports.familiesCsv(user.tenantId);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="familias.csv"');
    res.send('\uFEFF' + csv);
  }

  @Get('atendimentos.csv')
  @RequirePermissions('relatorios.read')
  async servicesCsv(
    @CurrentUser() user: JwtUser,
    @Query('from') from: string | undefined,
    @Res() res: Response,
  ) {
    const csv = await this.reports.serviceRecordsCsv(user.tenantId, from);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="atendimentos.csv"',
    );
    res.send('\uFEFF' + csv);
  }
}
