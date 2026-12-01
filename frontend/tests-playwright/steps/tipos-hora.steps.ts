import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { TiposHoraPage } from '../pages/tipos-hora.page';

const { Given, When, Then } = createBdd();

async function cadastrarTipoHora(page: Page, tiposHoraPage: TiposHoraPage, nome: string): Promise<void> {
  (page as any).__tipoNome = nome;

  await tiposHoraPage.abrirPaginaTiposHora();
  await tiposHoraPage.clickBotaoNovoTipo();
  await tiposHoraPage.preencherTipoHora(nome);
  await tiposHoraPage.clickModalSalvar();
}

Given("existe um tipo de hora cadastrado", async () => {});

Given("existe um tipo de hora vinculado ao meu campus", async () => {});

Then("devo visualizar os tipos de hora cadastrados", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await expect(tiposHoraPage.primeiraLinhaTabela()).toBeVisible();
});

Then("devo visualizar os tipos de hora do meu campus", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await expect(tiposHoraPage.primeiraLinhaTabela()).toBeVisible();
});

When("cadastro um novo tipo de hora", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await cadastrarTipoHora(page, tiposHoraPage, `Tipo Teste ${Date.now()}`);
});

When("cadastro um tipo de hora para o meu campus", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await cadastrarTipoHora(page, tiposHoraPage, `Tipo Campus ${Date.now()}`);
});

Then("o tipo de hora deve ser cadastrado com sucesso", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await expect(tiposHoraPage.tituloModalCadastroEdicao()).toBeHidden();
});

Then("devo visualizar o tipo de hora cadastrado", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await expect(tiposHoraPage.linhaPorTexto((page as any).__tipoNome)).toBeVisible();
});

When("edito o tipo de hora", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await tiposHoraPage.abrirPaginaTiposHora();
  const nomeAtual = await tiposHoraPage.getNomeDaPrimeiraLinha();
  const novoNome = `${nomeAtual} Editado`;
  (page as any).__tipoEditado = novoNome;

  await tiposHoraPage.clickEditarPrimeiraLinha();
  await tiposHoraPage.preencherNomeTipoHora(novoNome);
  await tiposHoraPage.clickModalSalvar();
});

Then("as alterações do tipo de hora devem ser salvas", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await expect(tiposHoraPage.tituloModalCadastroEdicao()).toBeHidden();
  await expect(tiposHoraPage.linhaPorTexto((page as any).__tipoEditado)).toBeVisible();
});

When("excluo o tipo de hora", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await tiposHoraPage.abrirPaginaTiposHora();
  (page as any).__tipoExcluido = await tiposHoraPage.getNomeDaPrimeiraLinha();

  await tiposHoraPage.clickExcluirPrimeiraLinha();
  await tiposHoraPage.confirmarExclusao();
});

Then("o tipo de hora não deve mais ser exibido na listagem", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await expect(tiposHoraPage.linhaPorTexto((page as any).__tipoExcluido)).toHaveCount(0);
});

When("tento cadastrar um tipo de hora sem informar os dados obrigatórios", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await tiposHoraPage.abrirPaginaTiposHora();
  await tiposHoraPage.clickBotaoNovoTipo();
  await tiposHoraPage.clickModalSalvar();
});

When("consulto os tipos de hora disponíveis para meu curso", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await tiposHoraPage.abrirPaginaConsulta();
});

Then("devo visualizar os tipos de hora em modo somente leitura", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await expect(tiposHoraPage.primeiraLinhaTabela()).toBeVisible();
  await expect(tiposHoraPage.botaoNovoTipo()).toHaveCount(0);
  await expect(tiposHoraPage.botoesEditar()).toHaveCount(0);
  await expect(tiposHoraPage.botoesExcluir()).toHaveCount(0);
});

When("passo o cursor sobre a descrição de um tipo de hora", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await tiposHoraPage.abrirPaginaConsulta();
  await tiposHoraPage.passarMousePrimeiraDescricao();
});

Then("devo visualizar o balão com a descrição completa do tipo de hora", async ({ page }) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await expect(tiposHoraPage.primeiroTooltipDescricao()).toBeVisible();
  const textoTooltip = await tiposHoraPage.obterTextoPrimeiroTooltip();
  expect(textoTooltip.length).toBeGreaterThan(20);
});

When("filtro os tipos de hora pelo campus {string}", async ({ page }, siglaCampus) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await tiposHoraPage.abrirPaginaTiposHora();
  await tiposHoraPage.filtrarPorCampus(siglaCampus as string);
  (page as any).__siglaCampusTipos = siglaCampus as string;
});

Then("o filtro de cursos de tipos de hora deve listar apenas cursos do campus {string}", async ({ page }, siglaCampus) => {
  const tiposHoraPage = new TiposHoraPage(page);
  const opcoes = await tiposHoraPage.obterOpcoesFiltroCurso();
  expect(opcoes.length).toBeGreaterThan(0);
  for (const op of opcoes) {
    expect(op).toContain(`(${siglaCampus as string})`);
  }
});

Then("devo visualizar apenas tipos de hora vinculados ao campus {string}", async ({ page }, siglaCampus) => {
  const tiposHoraPage = new TiposHoraPage(page);
  const linhas = await tiposHoraPage.obterTextosLinhasVisiveis();
  expect(linhas.length).toBeGreaterThan(0);
  for (const linha of linhas) {
    expect(linha).toContain(`(${siglaCampus as string})`);
  }
});

When("filtro os tipos de hora pelo curso {string} e busco por {string}", async ({ page }, curso, termo) => {
  const tiposHoraPage = new TiposHoraPage(page);
  await tiposHoraPage.abrirPaginaTiposHora();
  await tiposHoraPage.filtrarPorCurso(curso as string);
  await tiposHoraPage.pesquisarTipo(termo as string);
});

Then("devo visualizar apenas tipos de hora do curso {string} contendo {string}", async ({ page }, curso, termo) => {
  const tiposHoraPage = new TiposHoraPage(page);
  const linhas = await tiposHoraPage.obterTextosLinhasVisiveis();
  expect(linhas.length).toBeGreaterThan(0);
  for (const linha of linhas) {
    expect(linha).toContain(curso as string);
    expect(linha.toLowerCase()).toContain((termo as string).toLowerCase());
  }
});
