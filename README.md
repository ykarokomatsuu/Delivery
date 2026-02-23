# Drinkfy Backend (Ykaro)

Backend Node.js para o sistema de delivery de bebidas Ykaro.

## Stack

- Node.js + Express
- Prisma ORM + PostgreSQL
- JWT (access + refresh por dispositivo)
- Bcrypt
- Zod (validacao)
- Pino (logs)
- Prometheus metrics + alerts
- Swagger UI (OpenAPI)
- CI/CD hardening (Security, E2E, Dependabot)

## Setup

1. Instale dependencias:

```bash
npm install
```

2. Configure variaveis:

```bash
cp .env.example .env
```

Observacao: o PostgreSQL local deste projeto usa a porta `5433`.

3. Gere client Prisma e aplique migracoes:

```bash
npm run prisma:generate
npm run prisma:migrate:deploy
```

4. Seed opcional de admin:

```bash
npm run prisma:seed
```

5. Suba a API:

```bash
npm run dev
```

Setup rapido completo (PostgreSQL + migrate + seed + API):

```bash
npm run dev:full
```

## Monitoring and Alerts

Subir stack de observabilidade:

```bash
docker compose -f docker-compose.monitoring.yml up -d
```

- Prometheus: `http://localhost:9090`
- Alertmanager: `http://localhost:9093`
- Regras: `monitoring/alerts/prometheus-rules.yml`

## Endpoints

- `GET /api/v1/health`
- `GET /api/v1/readiness`
- `GET /api/v1/metrics`
- `GET /api/v1/docs`
- `GET /api/v1/openapi.json`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout-all`
- `GET /api/v1/auth/me`
- `GET /api/v1/users` (ADMIN)

## Seguranca em producao

- Defina `SECRETS_PROVIDER` (ex: `aws-ssm`, `vault`)
- Nao use `JWT_SECRET=troque_este_segredo`
- Configure `CORS_ORIGINS`

## Scripts

- `npm run dev`
- `npm run dev:full`
- `npm start`
- `npm run lint`
- `npm run format`
- `npm run test`
- `npm run test:unit`
- `npm run test:errors`
- `npm run test:integration`
- `npm run test:e2e`
- `npm run test:e2e:down`
- `npm run db:backup`
- `npm run db:restore -- -BackupFile backups/<file>.dump`

## Testes

Unitarios:

```bash
npm run test:unit
```

Integracao com banco local:

```bash
RUN_INTEGRATION_TESTS=true npm run test:integration
```

E2E com banco Docker isolado:

```bash
npm run test:e2e
npm run test:e2e:down
```

## Operacao

- Runbook operacional: `docs/OPERATIONS.md`
- Setup GitHub e branch protection: `docs/GITHUB_SETUP.md`
- Regras de alerta Prometheus: `monitoring/alerts/prometheus-rules.yml`
