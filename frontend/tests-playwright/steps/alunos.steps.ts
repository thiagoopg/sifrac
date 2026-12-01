import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { AlunosPage } from '../pages/alunos.page';

const { Given, When, Then } = createBdd();

Given("existem alunos cadastrados", async () => {});
Given("existe um aluno cadastrado", async () => {});

Then("devo visualizar os alunos cadastrados", async ({ page }) => {
  const alunos = new AlunosPage(page);
  await expect(alunos.primeiraLinhaTabela()).toBeVisible();
  await expect(alunos.botaoNovoAluno()).toHaveCount(0);
});

When("acesso os dados do aluno", async ({ page }) => {
  const alunos = new AlunosPage(page);
  await alunos.abrirPagina();
  await expect(alunos.primeiraLinhaTabela()).toBeVisible();
});

Then("devo visualizar as informações do aluno", async ({ page }) => {
  const alunos = new AlunosPage(page);
  await expect(alunos.primeiraLinhaTabela()).toBeVisible();
});

When("pesquiso por um aluno", async ({ page }) => {
  const alunos = new AlunosPage(page);
  await alunos.abrirPagina();
  const nome = await alunos.nomePrimeiroAluno();
  (page as any).__buscaAluno = nome;
  await alunos.pesquisar(nome);
});

Then("devo visualizar o aluno correspondente à pesquisa", async ({ page }) => {
  const termo = (page as any).__buscaAluno as string;
  const alunos = new AlunosPage(page);
  const linhas = alunos.linhasTabela();
  await expect(linhas.first()).toBeVisible();
  const total = await linhas.count();
  for (let i = 0; i < total; i++) {
    await expect(linhas.nth(i)).toContainText(termo);
  }
});

When("filtro os alunos pelo campus {string} e pelo curso {string}", async ({ page }, siglaCampus, curso) => {
  const alunos = new AlunosPage(page);
  await alunos.abrirPagina();
  await alunos.filtrarPorCampus(siglaCampus as string);
  (page as any).__opcoesCursoAlunos = await alunos.obterOpcoesFiltroCurso();
  await alunos.filtrarPorCurso(curso as string);
});

Then("o filtro de cursos de alunos deve ter listado apenas cursos do campus {string}", async ({ page }, siglaCampus) => {
  const opcoes = (page as any).__opcoesCursoAlunos as string[];
  expect(opcoes.length).toBeGreaterThan(0);
  for (const op of opcoes) {
    expect(op).toContain(`(${siglaCampus as string})`);
  }
});

Then("devo visualizar apenas alunos matriculados no curso {string} do campus {string}", async ({ page }, curso, siglaCampus) => {
  const alunos = new AlunosPage(page);
  const linhas = await alunos.obterTextosLinhasVisiveis();
  expect(linhas.length).toBeGreaterThan(0);
  for (const linha of linhas) {
    expect(linha).toContain(curso as string);
    expect(linha).toContain(`(${siglaCampus as string})`);
  }
});
