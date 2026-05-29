import { IsString, IsEmail, IsOptional, Length, Matches } from 'class-validator';

export class UpdatePessoaDto {
  @IsString()
  @IsOptional()
  @Length(2, 150)
  nome?: string;

  @IsString()
  @IsOptional()
  @Matches(/^\d{3}\.\d{3}\.\d{3}-\d{2}$|^\d{11}$/, { message: 'CPF inválido' })
  cpf?: string;

  @IsEmail({}, { message: 'E-mail inválido' })
  @IsOptional()
  email?: string;
}
