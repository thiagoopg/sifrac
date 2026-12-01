import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { CursosPage } from '../pages/cursos.page';

const { Given, When, Then } = createBdd();

async function cadastrarCurso(page: Page, cursosPage: CursosPage, nome: string): Promise<void> {
  (page as any).__cursoNome = nome;

  await cursosPage.abrirPaginaCursos();
  await cursosPage.clickNovoCurso();
  await cursosPage.preencherNovoCurso(nome);
  await cursosPage.clickModalSalvar();
}

Given("existe um curso cadastrado", async () => {});

Given("existe um curso vinculado ao meu campus", async () => {});

Then("devo visualizar os cursos cadastrados", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await expect(cursosPage.primeiraLinhaTabela()).toBeVisible();
});

Then("devo visualizar os cursos do meu campus", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await expect(cursosPage.primeiraLinhaTabela()).toBeVisible();
});

Then("devo visualizar os cursos disponíveis", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await expect(cursosPage.primeiraLinhaTabela()).toBeVisible();
});

When("cadastro um novo curso", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await cadastrarCurso(page, cursosPage, `Curso Teste ${Date.now()}`);
});

When("cadastro um curso para o meu campus", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await cadastrarCurso(page, cursosPage, `Curso Campus ${Date.now()}`);
});

Then("o curso deve ser cadastrado com sucesso", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await expect(cursosPage.tituloModalCadastroEdicao()).toBeHidden();
});

Then("devo visualizar o curso cadastrado", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await expect(cursosPage.linhaPorTexto((page as any).__cursoNome)).toBeVisible();
});

When("edito o curso", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await cursosPage.abrirPaginaCursos();
  const nomeAtual = await cursosPage.getNomeDaPrimeiraLinha();
  const novoNome = `${nomeAtual} Editado`;
  (page as any).__cursoEditado = novoNome;

  await cursosPage.clickEditarPrimeiraLinha();
  await cursosPage.preencherNomeCurso(novoNome);
  await cursosPage.clickModalSalvar();
});

Then("as alterações do curso devem ser salvas", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await expect(cursosPage.tituloModalCadastroEdicao()).toBeHidden();
  await expect(cursosPage.linhaPorTexto((page as any).__cursoEditado)).toBeVisible();
});

When("excluo o curso", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  const nomeDescartavel = `Curso Excluir ${Date.now()}`;
  await cadastrarCurso(page, cursosPage, nomeDescartavel);
  await expect(cursosPage.tituloModalCadastroEdicao()).toBeHidden();
  (page as any).__cursoExcluido = nomeDescartavel;

  await cursosPage.clickExcluirCursoPorNome(nomeDescartavel);
  await cursosPage.confirmarExclusao();
});

Then("o curso não deve mais ser exibido na listagem", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await expect(cursosPage.linhaPorTexto((page as any).__cursoExcluido)).toHaveCount(0);
});

When("tento cadastrar um curso sem informar os dados obrigatórios", async ({ page }) => {
  const cursosPage = new CursosPage(page);
  await cursosPage.abrirPaginaCursos();
  await cursosPage.clickNovoCurso();
  await cursosPage.clickModalSalvar();
});

When("filtro os cursos pelo campus {string} e busco por {string}", async ({ page }, siglaCampus, termo) => {
  const cursosPage = new CursosPage(page);
  await cursosPage.abrirPaginaCursos();
  await cursosPage.filtrarPorCampus(siglaCampus as string);
  await cursosPage.pesquisarCurso(termo as string);
});

Then("devo visualizar apenas cursos do campus {string} contendo {string}", async ({ page }, siglaCampus, termo) => {
  const cursosPage = new CursosPage(page);
  const linhas = await cursosPage.obterTextosLinhasVisiveis();
  expect(linhas.length).toBeGreaterThan(0);
  for (const linha of linhas) {
    expect(linha).toContain(`(${siglaCampus as string})`);
    expect(linha.toLowerCase()).toContain((termo as string).toLowerCase());
  }
});
