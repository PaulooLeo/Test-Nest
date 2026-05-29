import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { Pessoa } from './pessoa.entity';

@Entity('pessoa_emails')
export class PessoaEmail {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200, unique: true })
  endereco: string;

  @OneToOne(() => Pessoa, (pessoa) => pessoa.email)
  @JoinColumn({ name: 'pessoa_id' })
  pessoa: Pessoa;
}
