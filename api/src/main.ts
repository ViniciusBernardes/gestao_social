import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  const cors = process.env.CORS_ORIGIN;
  app.enableCors({
    origin: cors ? cors.split(',').map((s) => s.trim()) : true,
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('Assistência Social Municipal (SUAS)')
    .setDescription(
      'API REST multi-tenant — CRAS, CREAS, CadÚnico (referência), benefícios, atendimentos, LGPD e auditoria.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT) || 4000;
  await app.listen(port);
}
void bootstrap();
