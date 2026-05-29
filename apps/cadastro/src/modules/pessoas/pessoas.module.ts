import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { Pessoa } from './entities/pessoa.entity';
import { PessoaEmail } from './entities/pessoa-email.entity';
import { PessoasController } from './pessoas.controller';
import { PessoasService } from './pessoas.service';
import { EmailModule } from '../email/email.module';
import { EMAIL_QUEUE } from '../email/email.processor';

@Module({
  imports: [
    TypeOrmModule.forFeature([Pessoa, PessoaEmail]),
    EmailModule,
    BullModule.registerQueue({ name: EMAIL_QUEUE }),
  ],
  controllers: [PessoasController],
  providers: [PessoasService],
})
export class PessoasModule {}
