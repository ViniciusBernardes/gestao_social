import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { existsSync } from 'fs';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { AuditInterceptor } from './audit/audit.interceptor';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { PrismaModule } from './prisma/prisma.module';
import { HealthController } from './health/health.controller';
import { PersonsModule } from './persons/persons.module';
import { FamiliesModule } from './families/families.module';
import { UnitsModule } from './units/units.module';
import { ServiceRecordsModule } from './service-records/service-records.module';
import { BenefitsModule } from './benefits/benefits.module';
import { ProgramsModule } from './programs/programs.module';
import { FormsModule } from './forms/forms.module';
import { SocialPlanModule } from './social-plan/social-plan.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ReportsModule } from './reports/reports.module';
import { GeoModule } from './geo/geo.module';
import { DocumentsModule } from './documents/documents.module';
import { IntegrationsModule } from './integrations/integrations.module';
import { UsersModule } from './users/users.module';
import { RbacModule } from './rbac/rbac.module';
import { LocationsModule } from './locations/locations.module';

/** Preferência: `.env` no cwd; se não existir (ex.: `npm run dev` dentro de `api/`), usa `../.env` da raiz do monorepo. */
function envFilePaths(): string[] {
  const cwd = process.cwd();
  const local = join(cwd, '.env');
  const parent = join(cwd, '..', '.env');
  if (existsSync(local)) return [local];
  if (existsSync(parent)) return [parent];
  return [];
}

const envFiles = envFilePaths();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: envFiles.length ? envFiles : undefined,
    }),
    PrismaModule,
    AuthModule,
    PersonsModule,
    FamiliesModule,
    UnitsModule,
    ServiceRecordsModule,
    BenefitsModule,
    ProgramsModule,
    FormsModule,
    SocialPlanModule,
    DashboardModule,
    ReportsModule,
    GeoModule,
    DocumentsModule,
    IntegrationsModule,
    UsersModule,
    RbacModule,
    LocationsModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule {}
