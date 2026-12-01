import fs from 'node:fs';
import zlib from 'node:zlib';
import { Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface DadosPdfBaixado {
  nomeSugerido: string;
  cabecalho: string;
  tamanhoBytes: number;
  textoExtraido: string;
}

const win1252Decoder = new TextDecoder('windows-1252');

function lerLiteralPdf(fonte: string, inicio: number): { texto: string; fim: number } {
  const bytes: number[] = [];
  let profundidade = 1;
  let i = inicio + 1;

  while (i < fonte.length && profundidade > 0) {
    const ch = fonte[i];
    if (ch === '\\') {
      i++;
      if (i >= fonte.length) break;
      const esc = fonte[i];
      if (esc >= '0' && esc <= '7') {
        let oct = esc;
        if (i + 1 < fonte.length && fonte[i + 1] >= '0' && fonte[i + 1] <= '7') oct += fonte[++i];
        if (i + 1 < fonte.length && fonte[i + 1] >= '0' && fonte[i + 1] <= '7') oct += fonte[++i];
        bytes.push(parseInt(oct, 8) & 0xff);
      } else if (esc === 'n') {
        bytes.push(10);
      } else if (esc === 'r') {
        bytes.push(13);
      } else if (esc === 't') {
        bytes.push(9);
      } else if (esc === 'b') {
        bytes.push(8);
      } else if (esc === 'f') {
        bytes.push(12);
      } else if (esc === '\r') {
        if (fonte[i + 1] === '\n') i++;
      } else if (esc === '\n') {
        // continuacao de linha PDF
      } else {
        bytes.push(esc.charCodeAt(0) & 0xff);
      }
    } else if (ch === '(') {
      profundidade++;
      bytes.push(40);
    } else if (ch === ')') {
      profundidade--;
      if (profundidade > 0) bytes.push(41);
    } else {
      bytes.push(ch.charCodeAt(0) & 0xff);
    }
    i++;
  }

  return { texto: win1252Decoder.decode(Uint8Array.from(bytes)), fim: i };
}

function lerHexPdf(fonte: string, inicio: number): { texto: string; fim: number } {
  const fim = fonte.indexOf('>', inicio + 1);
  if (fim === -1) return { texto: '', fim: fonte.length };
  let hex = fonte.slice(inicio + 1, fim).replace(/\s+/g, '');
  if (hex.length % 2 === 1) hex += '0';
  const bytes: number[] = [];
  for (let i = 0; i < hex.length; i += 2) {
    bytes.push(parseInt(hex.slice(i, i + 2), 16) & 0xff);
  }
  return { texto: win1252Decoder.decode(Uint8Array.from(bytes)), fim: fim + 1 };
}

function extrairOperadoresTexto(conteudoStream: string): string[] {
  const trechos: string[] = [];
  let i = 0;

  while (i < conteudoStream.length) {
    const ch = conteudoStream[i];
    if (ch === '[') {
      let j = i + 1;
      let acumulado = '';
      while (j < conteudoStream.length && conteudoStream[j] !== ']') {
        if (conteudoStream[j] === '(') {
          const lit = lerLiteralPdf(conteudoStream, j);
          acumulado += lit.texto;
          j = lit.fim;
        } else if (conteudoStream[j] === '<' && conteudoStream[j + 1] !== '<') {
          const hex = lerHexPdf(conteudoStream, j);
          acumulado += hex.texto;
          j = hex.fim;
        } else {
          j++;
        }
      }
      const posFechamento = j + 1;
      const resto = conteudoStream.slice(posFechamento, posFechamento + 10);
      if (/^\s*TJ\b/.test(resto) && acumulado) {
        trechos.push(acumulado);
      }
      i = posFechamento;
    } else if (ch === '(') {
      const lit = lerLiteralPdf(conteudoStream, i);
      const resto = conteudoStream.slice(lit.fim, lit.fim + 10);
      if (/^\s*(?:Tj|'|")/.test(resto) && lit.texto) {
        trechos.push(lit.texto);
      }
      i = lit.fim;
    } else if (ch === '<' && conteudoStream[i + 1] !== '<') {
      const hex = lerHexPdf(conteudoStream, i);
      const resto = conteudoStream.slice(hex.fim, hex.fim + 10);
      if (/^\s*(?:Tj|'|")/.test(resto) && hex.texto) {
        trechos.push(hex.texto);
      }
      i = hex.fim;
    } else {
      i++;
    }
  }

  return trechos;
}

function descomprimirStream(fatia: Buffer): Buffer | null {
  const candidatos = [fatia];
  if (fatia.length > 1 && (fatia[fatia.length - 1] === 0x0a || fatia[fatia.length - 1] === 0x0d)) {
    candidatos.push(fatia.subarray(0, fatia.length - 1));
  }
  if (fatia.length > 2 && fatia[fatia.length - 2] === 0x0d && fatia[fatia.length - 1] === 0x0a) {
    candidatos.push(fatia.subarray(0, fatia.length - 2));
  }
  for (const c of candidatos) {
    try {
      return zlib.inflateSync(c);
    } catch {
      // tenta proximo recorte caso haja quebra de linha residual antes de endstream
    }
  }
  return null;
}

function extrairTextoPdfBuffer(buffer: Buffer): string {
  const marcadorInicio = Buffer.from('stream');
  const marcadorFim = Buffer.from('endstream');
  const partes: string[] = [];
  let cursor = 0;

  while (cursor < buffer.length) {
    const idxStream = buffer.indexOf(marcadorInicio, cursor);
    if (idxStream === -1) break;

    // Ignora "endstream" encontrado como substring
    if (idxStream >= 3 && buffer.subarray(idxStream - 3, idxStream).toString('latin1') === 'end') {
      cursor = idxStream + marcadorInicio.length;
      continue;
    }

    let inicioDados = idxStream + marcadorInicio.length;
    if (buffer[inicioDados] === 0x0d && buffer[inicioDados + 1] === 0x0a) {
      inicioDados += 2;
    } else if (buffer[inicioDados] === 0x0a || buffer[inicioDados] === 0x0d) {
      inicioDados += 1;
    } else {
      cursor = inicioDados;
      continue;
    }

    const idxFim = buffer.indexOf(marcadorFim, inicioDados);
    if (idxFim === -1) break;

    const bruto = buffer.subarray(inicioDados, idxFim);
    const inflado = descomprimirStream(bruto);
    if (inflado) {
      const conteudo = inflado.toString('latin1');
      partes.push(...extrairOperadoresTexto(conteudo));
    }

    cursor = idxFim + marcadorFim.length;
  }

  return partes.join(' ').replace(/\s+/g, ' ').trim();
}

export class RelatoriosPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  botaoMeuPdfDashboard() {
    return this.page.getByTestId('botao-meu-parecer-pdf');
  }

  botaoMeuPdfSolicitacoes() {
    return this.page.getByTestId('botao-emitir-meu-pdf');
  }

  primeiroBotaoPdfCoordenadorDashboard() {
    return this.page.locator('[data-testid^="parecer-pdf-"]').first();
  }

  primeiroBotaoPdfSolicitacoes() {
    return this.page.getByTestId('emitir-parecer-pdf').first();
  }

  primeiroBotaoPdfAlunos() {
    return this.page.getByTestId('emitir-pdf-aluno').first();
  }

  async abrirDashboard() {
    await this.page.goto('/dashboard');
    await this.page.getByRole('heading', { name: 'Dashboard', level: 1 }).waitFor({ state: 'visible' });
  }

  async abrirSolicitacoes() {
    await this.page.goto('/solicitacoes');
    await this.page.locator('table').waitFor({ state: 'visible' });
  }

  async abrirAlunos() {
    await this.page.goto('/alunos');
    await this.page.getByTestId('tabela-alunos').waitFor({ state: 'visible' });
  }

  private async capturarDownloadPdf(acaoClique: () => Promise<void>): Promise<DadosPdfBaixado> {
    const promessaDownload = this.page.waitForEvent('download');
    await acaoClique();
    const download = await promessaDownload;
    const caminhoArquivo = await download.path();
    if (!caminhoArquivo) {
      throw new Error('Arquivo PDF baixado sem caminho local disponivel.');
    }
    const bytes = fs.readFileSync(caminhoArquivo);
    return {
      nomeSugerido: download.suggestedFilename(),
      cabecalho: bytes.subarray(0, 5).toString('latin1'),
      tamanhoBytes: bytes.byteLength,
      textoExtraido: extrairTextoPdfBuffer(bytes),
    };
  }

  async emitirMeuPdfPeloDashboard(): Promise<DadosPdfBaixado> {
    await this.abrirDashboard();
    await this.botaoMeuPdfDashboard().waitFor({ state: 'visible' });
    return this.capturarDownloadPdf(() => this.botaoMeuPdfDashboard().click());
  }

  async emitirMeuPdfPorSolicitacoes(): Promise<DadosPdfBaixado> {
    await this.abrirSolicitacoes();
    await this.botaoMeuPdfSolicitacoes().waitFor({ state: 'visible' });
    return this.capturarDownloadPdf(() => this.botaoMeuPdfSolicitacoes().click());
  }

  async emitirPdfAlunoPelasSolicitacoes(): Promise<DadosPdfBaixado> {
    await this.abrirSolicitacoes();
    await this.primeiroBotaoPdfSolicitacoes().waitFor({ state: 'visible' });
    return this.capturarDownloadPdf(() => this.primeiroBotaoPdfSolicitacoes().click());
  }

  async emitirPdfAlunoPelaTelaAlunos(): Promise<DadosPdfBaixado> {
    await this.abrirAlunos();
    await this.primeiroBotaoPdfAlunos().waitFor({ state: 'visible' });
    return this.capturarDownloadPdf(() => this.primeiroBotaoPdfAlunos().click());
  }
}
