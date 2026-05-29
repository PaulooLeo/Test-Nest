#!/usr/bin/env node
import * as readline from 'readline';
import * as http from 'http';

const PORT = 3001;

function request<T>(method: string, path: string, body?: object): Promise<T> {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : undefined;
    const options: http.RequestOptions = {
      hostname: 'localhost',
      port: PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        if (res.statusCode === 204) return resolve(undefined as T);
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode && res.statusCode >= 400) {
            reject(new Error(Array.isArray(parsed.message) ? parsed.message.join(' | ') : parsed.message));
          } else {
            resolve(parsed as T);
          }
        } catch {
          reject(new Error(data));
        }
      });
    });

    req.on('error', () => reject(new Error('API Veículos não está rodando. Suba o Terminal 2 primeiro.')));
    if (payload) req.write(payload);
    req.end();
  });
}

function printVeiculo(v: any) {
  console.log(`\n  ID:     ${v.id}`);
  console.log(`  Marca:  ${v.marca}`);
  console.log(`  Modelo: ${v.modelo}`);
  console.log(`  Ano:    ${v.ano}`);
  console.log(`  Placa:  ${v.placa}`);
  console.log(`  Cor:    ${v.cor}`);
  console.log(`  Cadastrado em: ${new Date(v.criadoEm).toLocaleString('pt-BR')}`);
}

function printLista(lista: any[]) {
  if (lista.length === 0) { console.log('\n  Nenhum veículo cadastrado.'); return; }
  console.log(`\n  ${'ID'.padEnd(5)} ${'Marca'.padEnd(12)} ${'Modelo'.padEnd(15)} ${'Ano'.padEnd(6)} ${'Placa'.padEnd(10)} Cor`);
  console.log(`  ${'─'.repeat(65)}`);
  for (const v of lista) {
    console.log(`  ${String(v.id).padEnd(5)} ${v.marca.padEnd(12)} ${v.modelo.padEnd(15)} ${String(v.ano).padEnd(6)} ${v.placa.padEnd(10)} ${v.cor}`);
  }
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (p: string): Promise<string> => new Promise((r) => rl.question(p, (a) => r(a.trim())));
async function askOb(p: string): Promise<string> {
  let v = '';
  while (!v) { v = await ask(p); if (!v) console.log('  ⚠  Campo obrigatório.'); }
  return v;
}

async function criar() {
  console.log('\n── Cadastrar Veículo ────────────────');
  const marca  = await askOb('  Marca:           ');
  const modelo = await askOb('  Modelo:          ');
  const anoStr = await askOb('  Ano (ex: 2022):  ');
  const placa  = await askOb('  Placa (ex: ABC-1234 ou ABC1D23): ');
  const cor    = await askOb('  Cor:             ');

  try {
    const v = await request<any>('POST', '/veiculos', { marca, modelo, ano: Number(anoStr), placa: placa.toUpperCase(), cor });
    console.log('\n  ✅ Veículo cadastrado!');
    printVeiculo(v);
  } catch (e: any) { console.log(`\n  ❌ Erro: ${e.message}`); }
}

async function listar() {
  console.log('\n── Listar Veículos ──────────────────');
  try {
    const lista = await request<any[]>('GET', '/veiculos');
    printLista(lista);
    console.log(`\n  Total: ${lista.length} veículo(s)`);
  } catch (e: any) { console.log(`\n  ❌ Erro: ${e.message}`); }
}

async function buscar() {
  console.log('\n── Buscar Veículo por ID ────────────');
  const id = await askOb('  ID: ');
  try {
    printVeiculo(await request<any>('GET', `/veiculos/${id}`));
  } catch (e: any) { console.log(`\n  ❌ Erro: ${e.message}`); }
}

async function editar() {
  console.log('\n── Editar Veículo ───────────────────');
  const id = await askOb('  ID do veículo a editar: ');
  try {
    const atual = await request<any>('GET', `/veiculos/${id}`);
    printVeiculo(atual);
    console.log('\n  Deixe em branco para manter o valor atual.');

    const marca  = await ask(`  Marca  [${atual.marca}]: `);
    const modelo = await ask(`  Modelo [${atual.modelo}]: `);
    const anoStr = await ask(`  Ano    [${atual.ano}]: `);
    const placa  = await ask(`  Placa  [${atual.placa}]: `);
    const cor    = await ask(`  Cor    [${atual.cor}]: `);

    const dto: any = {};
    if (marca)  dto.marca  = marca;
    if (modelo) dto.modelo = modelo;
    if (anoStr) dto.ano    = Number(anoStr);
    if (placa)  dto.placa  = placa.toUpperCase();
    if (cor)    dto.cor    = cor;

    if (!Object.keys(dto).length) { console.log('\n  Nenhuma alteração.'); return; }

    console.log('\n  ✅ Veículo atualizado!');
    printVeiculo(await request<any>('PUT', `/veiculos/${id}`, dto));
  } catch (e: any) { console.log(`\n  ❌ Erro: ${e.message}`); }
}

async function excluir() {
  console.log('\n── Excluir Veículo ──────────────────');
  const id = await askOb('  ID do veículo a excluir: ');
  try {
    printVeiculo(await request<any>('GET', `/veiculos/${id}`));
    const ok = await ask('\n  Confirmar exclusão? (s/N): ');
    if (ok.toLowerCase() !== 's') { console.log('  Cancelado.'); return; }
    await request<void>('DELETE', `/veiculos/${id}`);
    console.log('\n  ✅ Veículo excluído!');
  } catch (e: any) { console.log(`\n  ❌ Erro: ${e.message}`); }
}

async function menu() {
  console.clear();
  console.log('╔════════════════════════════════════════╗');
  console.log('║    CNI · PoC de Cadastro de Veículos   ║');
  console.log('║    NestJS + TypeORM + PostgreSQL       ║');
  console.log('║    Microsserviço independente :3001    ║');
  console.log('╚════════════════════════════════════════╝');

  while (true) {
    console.log('\n  1) Cadastrar veículo');
    console.log('  2) Listar todos');
    console.log('  3) Buscar por ID');
    console.log('  4) Editar');
    console.log('  5) Excluir');
    console.log('  0) Sair');

    const op = await ask('\n  Opção: ');
    switch (op) {
      case '1': await criar();   break;
      case '2': await listar();  break;
      case '3': await buscar();  break;
      case '4': await editar();  break;
      case '5': await excluir(); break;
      case '0': console.log('\n  Até mais!\n'); rl.close(); process.exit(0);
      default:  console.log('  Opção inválida.');
    }
    await ask('\n  [Enter para continuar]');
  }
}

menu().catch(console.error);
