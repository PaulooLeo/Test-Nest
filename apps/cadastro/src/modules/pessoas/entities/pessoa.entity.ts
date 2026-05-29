import { Entity, PrimaryGeneratedColumn, Column, OneToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { PessoaEmail } from './pessoa-email.entity';

@Entity('pessoas')
export class Pessoa {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  nome: string;

  @Column({ length: 14, unique: true })
  cpf: string;

  @OneToOne(() => PessoaEmail, (email) => email.pessoa, {
    cascade: true,   // salva/atualiza o email junto com a pessoa
    eager: true,     // sempre carrega o email junto ao buscar a pessoa
    nullable: true,
  })
  email: PessoaEmail | null;

  @CreateDateColumn()
  criadoEm: Date;

  @UpdateDateColumn()
  atualizadoEm: Date;
}
