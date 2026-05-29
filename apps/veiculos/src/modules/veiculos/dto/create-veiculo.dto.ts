import { IsString, IsInt, IsNotEmpty, Length, Min, Max, Matches } from 'class-validator';

export class CreateVeiculoDto {
  @IsString()
  @IsNotEmpty({ message: 'Marca é obrigatória' })
  @Length(1, 100)
  marca: string;

  @IsString()
  @IsNotEmpty({ message: 'Modelo é obrigatório' })
  @Length(1, 100)
  modelo: string;

  @IsInt({ message: 'Ano deve ser um número inteiro' })
  @Min(1900, { message: 'Ano inválido' })
  @Max(2100, { message: 'Ano inválido' })
  ano: number;

  @IsString()
  @IsNotEmpty({ message: 'Placa é obrigatória' })
  @Matches(/^[A-Z]{3}-?\d{4}$|^[A-Z]{3}\d[A-Z]\d{2}$/, { message: 'Placa inválida (ex: ABC-1234 ou ABC1D23)' })
  placa: string;

  @IsString()
  @IsNotEmpty({ message: 'Cor é obrigatória' })
  @Length(1, 50)
  cor: string;
}
