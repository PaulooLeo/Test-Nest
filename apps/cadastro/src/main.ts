import 'reflect-metadata';
import { config } from 'dotenv';
config({ path: '../../../.env' });

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  const port = process.env.API_PORT || 3000;
  await app.listen(port);
  console.log(`\n✅ API Cadastro rodando em: http://localhost:${port}`);
  console.log(`   Endpoints disponíveis:`);
  console.log(`   POST   /pessoas       - Criar`);
  console.log(`   GET    /pessoas       - Listar todos`);
  console.log(`   GET    /pessoas/:id   - Buscar por ID`);
  console.log(`   PUT    /pessoas/:id   - Editar`);
  console.log(`   DELETE /pessoas/:id   - Excluir\n`);
}

bootstrap();
