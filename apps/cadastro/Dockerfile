FROM node:20-alpine

WORKDIR /app

COPY package.json yarn.lock ./
COPY apps/cadastro/package.json ./apps/cadastro/
RUN yarn install --frozen-lockfile

COPY apps/cadastro ./apps/cadastro

WORKDIR /app/apps/cadastro

ENV DB_HOST=postgres
ENV DB_PORT=5432
ENV DB_USER=cni_admin
ENV DB_PASSWORD=senha_local_segura
ENV DB_NAME=cni_database
ENV API_PORT=3000

CMD ["npx", "ts-node-dev", "--transpile-only", "--project", "tsconfig.app.json", "src/main.ts"]
