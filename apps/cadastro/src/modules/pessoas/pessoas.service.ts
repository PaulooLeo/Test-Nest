import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Repository } from 'typeorm';
import { Queue } from 'bullmq';
import { Pessoa } from './entities/pessoa.entity';
import { PessoaEmail } from './entities/pessoa-email.entity';
import { CreatePessoaDto } from './dto/create-pessoa.dto';
import { UpdatePessoaDto } from './dto/update-pessoa.dto';
import { EMAIL_QUEUE } from '../email/email.processor';

@Injectable()
export class PessoasService {
  constructor(
    @InjectRepository(Pessoa)
    private readonly pessoaRepository: Repository<Pessoa>,
    @InjectRepository(PessoaEmail)
    private readonly emailRepository: Repository<PessoaEmail>,
    @InjectQueue(EMAIL_QUEUE)
    private readonly emailQueue: Queue,
  ) {}

  async criar(dto: CreatePessoaDto): Promise<Pessoa> {
    const cpfExistente = await this.pessoaRepository.findOne({ where: { cpf: dto.cpf } });
    if (cpfExistente) throw new ConflictException('CPF já cadastrado');

    const emailExistente = await this.emailRepository.findOne({ where: { endereco: dto.email } });
    if (emailExistente) throw new ConflictException('E-mail já cadastrado');

    // Cria o objeto de email separado (tabela pessoa_emails)
    const emailEntity = this.emailRepository.create({ endereco: dto.email });

    // Cria a pessoa com o email relacionado — cascade salva os dois
    const pessoa = this.pessoaRepository.create({
      nome: dto.nome,
      cpf: dto.cpf,
      email: emailEntity,
    });

    const pessoaSalva = await this.pessoaRepository.save(pessoa);

    // Enfileira o job — API responde imediatamente, worker processa em background
    await this.emailQueue.add('enviar-boas-vindas', {
      nome: pessoaSalva.nome,
      email: dto.email,
    });

    console.log(`\n  📨 Job enfileirado para: ${dto.email} — API respondendo sem esperar o worker\n`);

    return pessoaSalva;
  }

  async listar(): Promise<Pessoa[]> {
    return this.pessoaRepository.find({ order: { id: 'ASC' } });
  }

  async buscarPorId(id: number): Promise<Pessoa> {
    const pessoa = await this.pessoaRepository.findOne({ where: { id } });
    if (!pessoa) throw new NotFoundException(`Pessoa #${id} não encontrada`);
    return pessoa;
  }

  async atualizar(id: number, dto: UpdatePessoaDto): Promise<Pessoa> {
    const pessoa = await this.buscarPorId(id);

    if (dto.cpf && dto.cpf !== pessoa.cpf) {
      const cpfExistente = await this.pessoaRepository.findOne({ where: { cpf: dto.cpf } });
      if (cpfExistente) throw new ConflictException('CPF já cadastrado');
    }

    if (dto.email && dto.email !== pessoa.email?.endereco) {
      const emailExistente = await this.emailRepository.findOne({ where: { endereco: dto.email } });
      if (emailExistente) throw new ConflictException('E-mail já cadastrado');

      // Atualiza o registro na tabela pessoa_emails
      if (pessoa.email) {
        await this.emailRepository.update(pessoa.email.id, { endereco: dto.email });
      } else {
        const novoEmail = this.emailRepository.create({ endereco: dto.email });
        pessoa.email = await this.emailRepository.save(novoEmail);
      }
    }

    if (dto.nome) pessoa.nome = dto.nome;
    if (dto.cpf) pessoa.cpf = dto.cpf;

    return this.pessoaRepository.save(pessoa);
  }

  async remover(id: number): Promise<void> {
    const pessoa = await this.buscarPorId(id);
    // cascade remove também o email relacionado
    await this.pessoaRepository.remove(pessoa);
  }
}
