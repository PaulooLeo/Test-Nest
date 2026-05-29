import { IsString, IsInt, IsOptional, Length, Min, Max, Matches } from 'class-validator';

export class UpdateVeiculoDto {
  @IsString() @IsOptional() @Length(1, 100)
  marca?: string;

  @IsString() @IsOptional() @Length(1, 100)
  modelo?: string;

  @IsInt() @IsOptional() @Min(1900) @Max(2100)
  ano?: number;

  @IsString() @IsOptional()
  @Matches(/^[A-Z]{3}-?\d{4}$|^[A-Z]{3}\d[A-Z]\d{2}$/, { message: 'Placa inválida' })
  placa?: string;

  @IsString() @IsOptional() @Length(1, 50)
  cor?: string;
}
