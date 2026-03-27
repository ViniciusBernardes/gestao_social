import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string) {
    return this.prisma.document.findMany({
      where: { tenantId },
      include: { signatures: true },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  register(
    tenantId: string,
    body: {
      title: string;
      storageKey: string;
      mimeType?: string;
      sizeBytes?: number;
      relatedType?: string;
      relatedId?: string;
    },
  ) {
    return this.prisma.document.create({
      data: {
        tenantId,
        title: body.title,
        storageKey: body.storageKey,
        mimeType: body.mimeType,
        sizeBytes: body.sizeBytes,
        relatedType: body.relatedType,
        relatedId: body.relatedId,
      },
    });
  }

  async sign(
    tenantId: string,
    documentId: string,
    signerName: string,
    method = 'INTERNA',
  ) {
    const doc = await this.prisma.document.findFirst({
      where: { id: documentId, tenantId },
    });
    if (!doc) throw new NotFoundException('Documento não encontrado');
    return this.prisma.documentSignature.create({
      data: {
        documentId,
        signerName,
        method,
        signedAt: new Date(),
      },
    });
  }
}
