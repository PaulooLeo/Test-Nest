import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

export const EMAIL_QUEUE = 'email-boas-vindas';

@Processor(EMAIL_QUEUE)
export class EmailProcessor extends WorkerHost {
  async process(job: Job): Promise<void> {
    const { nome, email } = job.data;

    console.log('\n╔══════════════════════════════════════════╗');
    console.log('║  📧  WORKER — Processando job de e-mail  ║');
    console.log('╚══════════════════════════════════════════╝');
    console.log(`  Job ID:     #${job.id}`);
    console.log(`  Para:       ${email}`);
    console.log(`  Tentativa:  ${job.attemptsMade + 1}`);
    console.log(`  Iniciado:   ${new Date().toLocaleString('pt-BR')}`);

    // Simula o tempo de envio (ex: chamada ao SendGrid)
    await new Promise((r) => setTimeout(r, 2000));

    console.log('\n  ✉️  E-mail enviado com sucesso!');
    console.log(`  Destinatário: ${nome} <${email}>`);
    console.log(`  Assunto:      Bem-vindo(a) ao sistema CNI!`);
    console.log(`  Corpo:        Olá ${nome}, seu cadastro foi realizado com sucesso.`);
    console.log(`  Concluído:    ${new Date().toLocaleString('pt-BR')}\n`);
  }
}
