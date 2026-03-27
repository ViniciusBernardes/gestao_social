import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { FormsService } from './forms.service';

@ApiTags('formularios')
@ApiBearerAuth()
@Controller('formularios')
export class FormsController {
  constructor(private readonly forms: FormsService) {}

  @Get()
  @RequirePermissions('atendimentos.read')
  templates(@CurrentUser() user: JwtUser) {
    return this.forms.listTemplates(user.tenantId);
  }

  @Post()
  @RequirePermissions('atendimentos.write')
  createTemplate(
    @CurrentUser() user: JwtUser,
    @Body() body: { title: string; schemaJson: object },
  ) {
    return this.forms.createTemplate(
      user.tenantId,
      body.title,
      body.schemaJson,
    );
  }

  @Post(':id/respostas')
  @RequirePermissions('atendimentos.write')
  submit(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body()
    body: { answersJson: object; subjectType?: string; subjectId?: string },
  ) {
    return this.forms.submitResponse(id, user.tenantId, body);
  }
}
