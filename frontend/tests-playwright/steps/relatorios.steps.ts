import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { DadosPdfBaixado, RelatoriosPage } from '../pages/relatorios.page';

const { When, Then } = createBdd();

When("emito meu relatório em PDF pelo Dashboard", async ({ page }) => {
  const relatoriosPage = new RelatoriosPage(page);
  (page as any).__pdfBaixado = await relatoriosPage.emitirMeuPdfPeloDashboard();
});

When("emito meu relatório em PDF pela tela de Solicitações", async ({ page }) => {
  const relatoriosPage = new RelatoriosPage(page);
  (page as any).__pdfBaixado = await relatoriosPage.emitirMeuPdfPorSolicitacoes();
});

When("emito o relatório PDF de um aluno pela tela de Solicitações", async ({ page }) => {
  const relatoriosPage = new RelatoriosPage(page);
  (page as any).__pdfBaixado = await relatoriosPage.emitirPdfAlunoPelasSolicitacoes();
});

When("emito o relatório PDF de um aluno pela tela de Alunos", async ({ page }) => {
  const relatoriosPage = new RelatoriosPage(page);
  (page as any).__pdfBaixado = await relatoriosPage.emitirPdfAlunoPelaTelaAlunos();
});

Then("o arquivo PDF deve ser baixado com conteúdo institucional válido", async ({ page }) => {
  const pdf = (page as any).__pdfBaixado as DadosPdfBaixado;
  expect(pdf).toBeDefined();
  expect(pdf.nomeSugerido).toMatch(/^relatorio-ac.*\.pdf$/i);
  expect(pdf.cabecalho).toBe('%PDF-');
  expect(pdf.tamanhoBytes).toBeGreaterThan(1000);
  expect(pdf.textoExtraido).toContain('MINISTÉRIO DA EDUCAÇÃO');
  expect(pdf.textoExtraido).toContain('Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Sul');
  expect(pdf.textoExtraido).toContain('Relatório de Atividades Complementares');
  expect(pdf.textoExtraido).toContain('Dados do Aluno');
  expect(pdf.textoExtraido).toContain('Grau: Tecnólogo');
  expect(pdf.textoExtraido).toContain('Resumo de Horas');
  expect(pdf.textoExtraido).toContain('Horas por Tipo de Atividade');
  expect(pdf.textoExtraido).toContain('Parecer');
  expect(pdf.textoExtraido).toContain('Emitido via SIFRAC por');
  expect(pdf.textoExtraido).toContain('Código:');
  expect(pdf.textoExtraido).not.toContain('\u2014');
  expect(pdf.textoExtraido).not.toContain('\u2013');
  expect(pdf.textoExtraido).not.toContain('\u00B7');
});

Then("o texto do PDF deve identificar a emissão pelo {string}", async ({ page }, emissor) => {
  const pdf = (page as any).__pdfBaixado as DadosPdfBaixado;
  expect(pdf.textoExtraido).toContain(`Emitido via SIFRAC por ${emissor as string} | Código:`);
});
