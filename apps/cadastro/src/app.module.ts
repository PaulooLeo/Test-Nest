import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { Pessoa } from './modules/pessoas/entities/pessoa.entity';
import { PessoaEmail } from './modules/pessoas/entities/pessoa-email.entity';
import { PessoasModule } from './modules/pessoas/pessoas.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5433,
      username: process.env.DB_USER || 'cni_admin',
      password: process.env.DB_PASSWORD || 'senha_local_segura',
      database: process.env.DB_NAME || 'cni_database',
      entities: [Pessoa, PessoaEmail],
      synchronize: true,
    }),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: Number(process.env.REDIS_PORT) || 6379,
      },
    }),
    PessoasModule,
  ],
})
export class AppModule {}
