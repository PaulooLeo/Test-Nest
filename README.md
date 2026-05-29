# CNI Backend — PoC Local

Prova de conceito da arquitetura de back-end CNI baseada em monorepo com NestJS, TypeORM, PostgreSQL, BullMQ e Nginx.

## Pré-requisitos

- Node.js 18+
- Docker e Docker Compose
- Yarn (`npm install -g yarn`)

## Como rodar

```bash
# 1. Instalar dependências
yarn install

# 2. Configurar variáveis de ambiente
cp .env.example .env

# 3. Subir todos os containers (Postgres, Redis, APIs, Nginx)
docker compose up -d
```

## Serviços

| Serviço | URL local | Subdomínio (Nginx) |
|---|---|---|
| API Cadastro | http://localhost:3000 | http://cadastro.api.local |
| API Veículos | http://localhost:3001 | http://veiculos.api.local |
| PostgreSQL | localhost:5433 | — |
| Redis | localhost:6379 | — |

> Para usar os subdomínios, adicione ao `/etc/hosts`:
> ```
> 127.0.0.1  cadastro.api.local veiculos.api.local
> ```

## CLI interativa (terminal)

```bash
# Cadastro de pessoas
cd apps/cadastro
npx ts-node-dev --transpile-only --project tsconfig.app.json src/cli.ts

# Cadastro de veículos
cd apps/veiculos
npx ts-node-dev --transpile-only --project tsconfig.app.json src/cli.ts
```

## Arquitetura

```
apps/
  cadastro/   → API NestJS porta 3000 (pessoas + fila BullMQ)
  veiculos/   → API NestJS porta 3001
nginx/        → Ingress simulando roteamento por subdomínio
docker-compose.yml → orquestra todos os containers
```

## Demonstrar isolamento entre microsserviços

```bash
docker stop cni_cadastro          # derruba o cadastro
curl http://localhost:3001/veiculos  # veículos continua vivo
docker start cni_cadastro         # sobe de volta
```
