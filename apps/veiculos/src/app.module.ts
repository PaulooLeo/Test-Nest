import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Veiculo } from './modules/veiculos/entities/veiculo.entity';
import { VeiculosModule } from './modules/veiculos/veiculos.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5433,
      username: process.env.DB_USER || 'cni_admin',
      password: process.env.DB_PASSWORD || 'senha_local_segura',
      database: process.env.DB_NAME || 'cni_database',
      entities: [Veiculo],
      synchronize: true,
    }),
    VeiculosModule,
  ],
})
export class AppModule {}
