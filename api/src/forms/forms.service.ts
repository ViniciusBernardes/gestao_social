import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FormsService {
  constructor(private readonly prisma: PrismaService) {}

  listTemplates(tenantId: string) {
    return this.prisma.formTemplate.findMany({
      where: { tenantId, isActive: true },
    });
  }

  createTemplate(tenantId: string, title: string, schemaJson: object) {
    return this.prisma.formTemplate.create({
      data: { tenantId, title, schemaJson: schemaJson },
    });
  }

  async submitResponse(
    formId: string,
    tenantId: string,
    body: { answersJson: object; subjectType?: string; subjectId?: string },
  ) {
    const form = await this.prisma.formTemplate.findFirst({
      where: { id: formId, tenantId },
    });
    if (!form) throw new NotFoundException('Formulário não encontrado');
    return this.prisma.formResponse.create({
      data: {
        formTemplateId: formId,
        subjectType: body.subjectType,
        subjectId: body.subjectId,
        answersJson: body.answersJson,
      },
    });
  }
}
