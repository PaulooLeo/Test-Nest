import 'reflect-metadata';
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

  const port = process.env.API_PORT || 3001;
  await app.listen(port);
  console.log(`\n✅ API Veículos rodando em: http://localhost:${port}`);
  console.log(`   Endpoints disponíveis:`);
  console.log(`   POST   /veiculos       - Cadastrar`);
  console.log(`   GET    /veiculos       - Listar todos`);
  console.log(`   GET    /veiculos/:id   - Buscar por ID`);
  console.log(`   PUT    /veiculos/:id   - Editar`);
  console.log(`   DELETE /veiculos/:id   - Excluir\n`);
}

bootstrap();
