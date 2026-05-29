FROM node:20-alpine

WORKDIR /app

COPY package.json yarn.lock ./
COPY apps/veiculos/package.json ./apps/veiculos/
RUN yarn install --frozen-lockfile

COPY apps/veiculos ./apps/veiculos

WORKDIR /app/apps/veiculos

ENV DB_HOST=postgres
ENV DB_PORT=5432
ENV DB_USER=cni_admin
ENV DB_PASSWORD=senha_local_segura
ENV DB_NAME=cni_database
ENV API_PORT=3001

CMD ["npx", "ts-node-dev", "--transpile-only", "--project", "tsconfig.app.json", "src/main.ts"]
