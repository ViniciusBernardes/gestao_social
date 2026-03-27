# Manual técnico — SUAS Municipal

## Arquitetura

| Camada | Tecnologia |
|--------|------------|
| Frontend | React 19, Next.js 15 (App Router), Tailwind CSS 4 |
| Backend | NestJS 11, Prisma 5, Passport JWT |
| Banco | PostgreSQL 16 |
| Multi-tenant | Coluna `tenantId` em todas as entidades operacionais; login exige `tenantSlug` |

## Variáveis de ambiente

Único arquivo `.env` na raiz (referência em `.env.example`):

- `DATABASE_URL` — conexão PostgreSQL
- `JWT_SECRET` — assinatura de tokens
- `JWT_EXPIRES_IN` — ex.: `8h`
- `CORS_ORIGIN` — origens permitidas (separadas por vírgula)
- `NEXT_PUBLIC_API_URL` — URL pública da API para o browser

## API REST

- Prefixo global: nenhum (rotas como `/auth/login`, `/persons`)
- Autenticação: header `Authorization: Bearer <token>`
- Documentação interativa: `GET /api/docs` (Swagger)
- Healthcheck: `GET /health`

## Modelo de dados (Prisma)

Principais modelos: `Tenant`, `User`, `Role`, `Permission`, `AuditLog`, `Person`, `Family`, `OrganizationalUnit`, `ServiceRecord`, `Referral`, `BenefitType`, `BenefitGrant`, `SocialProgram`, `FormTemplate`, `FormResponse`, `FamilyPlan`, `Pia`, `MonitoringRecord`, `Document`, `IntegrationConfig`, `PersonMerge`.

Migrações: `api/prisma/migrations/`.

## Integrações externas

Tabela `IntegrationConfig` com provedores `CADUNICO`, `SICON`, `SIBEC`. Endpoints em `/integracoes` — hoje persistem configuração e não chamam redes externas; conectores devem ser implementados com credenciais oficiais e filas assíncronas.

## Deploy

1. Build de imagens: `docker compose build`
2. Subida: `docker compose up -d`
3. Seed (primeira implantação): `docker compose exec api npx prisma db seed`

Backup: `scripts/backup-db.sh` (gzip do `pg_dump`).

## CI/CD

Workflow GitHub Actions em `.github/workflows/ci.yml` — build e lint de `api` e `web`.

## Testes

- Unitários: `npm test -w api` (Jest, `src/**/*.spec.ts`)
- E2E: `npm run test:e2e -w api` (requer banco configurado)

## Performance

- Índices Prisma em `tenantId` e campos de busca frequentes
- Paginação: vários `findMany` usam `take` conservador; ajuste conforme volume

## Extensões recomendadas

- PDF/Excel: bibliotecas no serviço de relatórios (ex.: exceljs) para exportações além do CSV já disponível
- Armazenamento de arquivos: S3-compatível para `Document.storageKey`
- Fila: Redis/Bull para sincronização CadÚnico/SIBEC
