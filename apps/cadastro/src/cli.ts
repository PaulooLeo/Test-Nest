#!/usr/bin/env node
/**
 * CLI interativo para testar o CRUD de Pessoas via terminal.
 * Usa apenas módulos nativos do Node.js (readline + http).
 * Execute: npx ts-node src/cli.ts
 */

import * as readline from 'readline';
import * as http from 'http';

const BASE = 'http://localhost:3000';

// ── HTTP helpers ────────────────────────────────────────────────────────────

function request<T>(method: string, path: string, body?: object): Promise<T> {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : undefined;
    const options: http.RequestOptions = {
      hostname: 'localhost',
      port: 3000,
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
            reject(new Error(parsed.message || JSON.stringify(parsed)));
          } else {
            resolve(parsed as T);
          }
        } catch {
          reject(new Error(data));
        }
      });
    });

    req.on('error', () => reject(new Error('Servidor não está rodando. Execute "yarn dev" primeiro.')));
    if (payload) req.write(payload);
    req.end();
  });
}

// ── Formatação ───────────────────────────────────────────────────────────────

function printPessoa(p: any) {
  console.log(`\n  ID:    ${p.id}`);
  console.log(`  Nome:  ${p.nome}`);
  console.log(`  CPF:   ${p.cpf}`);
  console.log(`  Email: ${p.email}`);
  console.log(`  Criado em: ${new Date(p.criadoEm).toLocaleString('pt-BR')}`);
}

function printLista(lista: any[]) {
  if (lista.length === 0) {
    console.log('\n  Nenhuma pessoa cadastrada.');
    return;
  }
  console.log(`\n  ${'ID'.padEnd(5)} ${'Nome'.padEnd(30)} ${'CPF'.padEnd(16)} Email`);
  console.log(`  ${'─'.repeat(80)}`);
  for (const p of lista) {
    console.log(`  ${String(p.id).padEnd(5)} ${p.nome.padEnd(30)} ${p.cpf.padEnd(16)} ${p.email}`);
  }
}

// ── Input helpers ────────────────────────────────────────────────────────────

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(prompt: string): Promise<string> {
  return new Promise((res) => rl.question(prompt, (ans) => res(ans.trim())));
}

async function askObrigatorio(prompt: string): Promise<string> {
  let val = '';
  while (!val) {
    val = await ask(prompt);
    if (!val) console.log('  ⚠  Campo obrigatório.');
  }
  return val;
}

// ── Ações do menu ────────────────────────────────────────────────────────────

async function criar() {
  console.log('\n── Cadastrar Pessoa ─────────────────');
  const nome = await askObrigatorio('  Nome:  ');
  const cpf = await askObrigatorio('  CPF (ex: 123.456.789-09):  ');
  const email = await askObrigatorio('  E-mail: ');

  try {
    const pessoa = await request<any>('POST', '/pessoas', { nome, cpf, email });
    console.log('\n  ✅ Pessoa cadastrada com sucesso!');
    printPessoa(pessoa);
  } catch (e: any) {
    console.log(`\n  ❌ Erro: ${e.message}`);
  }
}

async function listar() {
  console.log('\n── Listar Pessoas ───────────────────');
  try {
    const lista = await request<any[]>('GET', '/pessoas');
    printLista(lista);
    console.log(`\n  Total: ${lista.length} pessoa(s)`);
  } catch (e: any) {
    console.log(`\n  ❌ Erro: ${e.message}`);
  }
}

async function buscar() {
  console.log('\n── Buscar Pessoa por ID ─────────────');
  const id = await askObrigatorio('  ID: ');
  try {
    const pessoa = await request<any>('GET', `/pessoas/${id}`);
    printPessoa(pessoa);
  } catch (e: any) {
    console.log(`\n  ❌ Erro: ${e.message}`);
  }
}

async function editar() {
  console.log('\n── Editar Pessoa ────────────────────');
  const id = await askObrigatorio('  ID da pessoa a editar: ');

  try {
    const atual = await request<any>('GET', `/pessoas/${id}`);
    printPessoa(atual);
    console.log('\n  Deixe em branco para manter o valor atual.');

    const nome = await ask(`  Nome [${atual.nome}]: `);
    const cpf = await ask(`  CPF  [${atual.cpf}]: `);
    const email = await ask(`  Email [${atual.email}]: `);

    const dto: any = {};
    if (nome) dto.nome = nome;
    if (cpf) dto.cpf = cpf;
    if (email) dto.email = email;

    if (Object.keys(dto).length === 0) {
      console.log('\n  Nenhuma alteração feita.');
      return;
    }

    const atualizada = await request<any>('PUT', `/pessoas/${id}`, dto);
    console.log('\n  ✅ Pessoa atualizada!');
    printPessoa(atualizada);
  } catch (e: any) {
    console.log(`\n  ❌ Erro: ${e.message}`);
  }
}

async function excluir() {
  console.log('\n── Excluir Pessoa ───────────────────');
  const id = await askObrigatorio('  ID da pessoa a excluir: ');

  try {
    const pessoa = await request<any>('GET', `/pessoas/${id}`);
    printPessoa(pessoa);
    const confirm = await ask('\n  Confirmar exclusão? (s/N): ');
    if (confirm.toLowerCase() !== 's') {
      console.log('  Operação cancelada.');
      return;
    }
    await request<void>('DELETE', `/pessoas/${id}`);
    console.log('\n  ✅ Pessoa excluída com sucesso!');
  } catch (e: any) {
    console.log(`\n  ❌ Erro: ${e.message}`);
  }
}

// ── Menu principal ───────────────────────────────────────────────────────────

async function menu() {
  console.clear();
  console.log('╔════════════════════════════════════════╗');
  console.log('║    CNI · PoC de Cadastro de Pessoas    ║');
  console.log('║    NestJS + TypeORM + PostgreSQL       ║');
  console.log('╚════════════════════════════════════════╝');

  while (true) {
    console.log('\n  1) Cadastrar pessoa');
    console.log('  2) Listar todas');
    console.log('  3) Buscar por ID');
    console.log('  4) Editar');
    console.log('  5) Excluir');
    console.log('  0) Sair');

    const opcao = await ask('\n  Opção: ');

    switch (opcao) {
      case '1': await criar(); break;
      case '2': await listar(); break;
      case '3': await buscar(); break;
      case '4': await editar(); break;
      case '5': await excluir(); break;
      case '0':
        console.log('\n  Até mais!\n');
        rl.close();
        process.exit(0);
      default:
        console.log('  Opção inválida.');
    }

    await ask('\n  [Enter para continuar]');
  }
}

menu().catch(console.error);
