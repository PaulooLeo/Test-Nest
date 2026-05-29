import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Veiculo } from './entities/veiculo.entity';
import { CreateVeiculoDto } from './dto/create-veiculo.dto';
import { UpdateVeiculoDto } from './dto/update-veiculo.dto';

@Injectable()
export class VeiculosService {
  constructor(
    @InjectRepository(Veiculo)
    private readonly veiculoRepository: Repository<Veiculo>,
  ) {}

  async criar(dto: CreateVeiculoDto): Promise<Veiculo> {
    const placaExistente = await this.veiculoRepository.findOne({ where: { placa: dto.placa } });
    if (placaExistente) throw new ConflictException('Placa já cadastrada');

    const veiculo = this.veiculoRepository.create(dto);
    return this.veiculoRepository.save(veiculo);
  }

  async listar(): Promise<Veiculo[]> {
    return this.veiculoRepository.find({ order: { id: 'ASC' } });
  }

  async buscarPorId(id: number): Promise<Veiculo> {
    const veiculo = await this.veiculoRepository.findOne({ where: { id } });
    if (!veiculo) throw new NotFoundException(`Veículo #${id} não encontrado`);
    return veiculo;
  }

  async atualizar(id: number, dto: UpdateVeiculoDto): Promise<Veiculo> {
    const veiculo = await this.buscarPorId(id);

    if (dto.placa && dto.placa !== veiculo.placa) {
      const placaExistente = await this.veiculoRepository.findOne({ where: { placa: dto.placa } });
      if (placaExistente) throw new ConflictException('Placa já cadastrada');
    }

    Object.assign(veiculo, dto);
    return this.veiculoRepository.save(veiculo);
  }

  async remover(id: number): Promise<void> {
    const veiculo = await this.buscarPorId(id);
    await this.veiculoRepository.remove(veiculo);
  }
}
