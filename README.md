# Assistência Social Municipal (SUAS) — SaaS multi-tenant

Monorepo com **Next.js 15** (web), **NestJS 11** (API REST), **PostgreSQL** e **Docker**. Modelo de dados cobre pessoas/famílias (referência CadÚnico), CRAS/CREAS, atendimentos, benefícios eventuais, programas (Bolsa Família, BPC), formulários dinâmicos, PIA/plano familiar, documentos, integrações (stubs CadÚnico, SICON, SIBEC), dashboard com indicadores tipo RMA e exportações CSV.

## Requisitos

- Node.js 20+
- Docker e Docker Compose (para stack completa)
- npm (workspaces na raiz)

## Configuração rápida (desenvolvimento)

1. Copie o ambiente:

   ```bash
   cp .env.example .env
   ```

   Ajuste `JWT_SECRET` (mínimo 32 caracteres recomendado em produção).

2. Suba o PostgreSQL e aplique o schema:

   ```bash
   docker compose up -d postgres
   cd api && export $(grep -v '^#' ../.env | xargs) && npx prisma migrate deploy && npx prisma db seed
   ```

3. Instale dependências na raiz e suba API + Web:

   ```bash
   cd .. && npm install
   npm run dev
   ```

   - API: `http://localhost:4000` — Swagger em `/api/docs`
   - Web: `http://localhost:3000`
   - Login seed: tenant `demo`, e-mail `admin@demo.local`, senha `Admin@123456` (altere em produção)

## Docker (produção local)

```bash
cp .env.example .env
# defina JWT_SECRET
./scripts/deploy.sh
docker compose exec api npx prisma db seed   # primeira vez
```

A API executa `prisma migrate deploy` na subida. O backup automático pode ser agendado com `scripts/backup-db.sh` (cron) e armazenamento seguro (LGPD).

## Segurança e LGPD

- JWT + RBAC por permissões (`users.*`, `persons.*`, `atendimentos.*`, etc.)
- Helmet, CORS configurável, logs de auditoria em operações de escrita
- HTTPS: terminar TLS no proxy (Traefik/Nginx); variáveis `X-Forwarded-*` no provedor
- Dados pessoais: base legal, minimização e políticas locais devem ser definidas pela prefeitura

## Documentação

- Uso operacional: seções deste README e comentários no Swagger
- Manual técnico: `docs/MANUAL_TECNICO.md`

## Interface web (CRUD + mapa)

Após login, o menu lateral leva a:

- **Painel** — indicadores RMA
- **Mapa** — famílias e unidades com coordenadas (OpenStreetMap + Leaflet)
- **Pessoas / Famílias / Unidades / Atendimentos / Benefícios** — listagem, criação, edição e exclusão/inativação conforme a API

## Estrutura

```
api/          NestJS + Prisma
web/          Next.js (App Router)
scripts/      deploy e backup
```

## Licença

Uso interno / municipal — ajuste a licença conforme a prefeitura.
