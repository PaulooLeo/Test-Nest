import { IsString, IsEmail, IsNotEmpty, Length, Matches } from 'class-validator';

export class CreatePessoaDto {
  @IsString()
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @Length(2, 150)
  nome: string;

  @IsString()
  @IsNotEmpty({ message: 'CPF é obrigatório' })
  @Matches(/^\d{3}\.\d{3}\.\d{3}-\d{2}$|^\d{11}$/, { message: 'CPF inválido' })
  cpf: string;

  @IsEmail({}, { message: 'E-mail inválido' })
  @IsNotEmpty({ message: 'E-mail é obrigatório' })
  email: string;
}
