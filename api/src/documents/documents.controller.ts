import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { DocumentsService } from './documents.service';

@ApiTags('documentos')
@ApiBearerAuth()
@Controller('documentos')
export class DocumentsController {
  constructor(private readonly docs: DocumentsService) {}

  @Get()
  @RequirePermissions('relatorios.read')
  list(@CurrentUser() user: JwtUser) {
    return this.docs.list(user.tenantId);
  }

  @Post('registro')
  @RequirePermissions('atendimentos.write')
  register(
    @CurrentUser() user: JwtUser,
    @Body()
    body: {
      title: string;
      storageKey: string;
      mimeType?: string;
      sizeBytes?: number;
      relatedType?: string;
      relatedId?: string;
    },
  ) {
    return this.docs.register(user.tenantId, body);
  }

  @Post(':id/assinatura')
  @RequirePermissions('atendimentos.write')
  sign(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() body: { signerName: string; method?: string },
  ) {
    return this.docs.sign(user.tenantId, id, body.signerName, body.method);
  }
}
