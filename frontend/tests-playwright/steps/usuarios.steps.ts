import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { UsuariosPage } from '../pages/usuarios.page';
import { CampusAdminsPage } from '../pages/campus-admins.page';

const { Given, When, Then } = createBdd();

Then("devo visualizar os usuários cadastrados", async ({ page }) => {
  const usuarios = new UsuariosPage(page);
  await expect(usuarios.primeiraLinhaTabela()).toBeVisible();
});

Given("existe um usuário cadastrado", async () => {});

Given("existem usuários cadastrados", async () => {});

When("acesso os dados do usuário", async ({ page }) => {
  const usuarios = new UsuariosPage(page);
  await usuarios.abrirPagina();
  await expect(usuarios.primeiraLinhaTabela()).toBeVisible();
});

Then("devo visualizar as informações do usuário", async ({ page }) => {
  const usuarios = new UsuariosPage(page);
  await expect(usuarios.primeiraLinhaTabela()).toBeVisible();
});

When("pesquiso por um usuário", async ({ page }) => {
  const usuarios = new UsuariosPage(page);
  await usuarios.abrirPagina();
  const nome = await usuarios.nomePrimeiroUsuario();
  (page as any).__buscaUsuario = nome;
  await usuarios.pesquisar(nome);
});

Then("devo visualizar o usuário correspondente à pesquisa", async ({ page }) => {
  const termo = (page as any).__buscaUsuario as string;
  const usuarios = new UsuariosPage(page);
  const linhas = usuarios.linhasTabela();
  await expect(linhas.first()).toBeVisible();
  const total = await linhas.count();
  for (let i = 0; i < total; i++) {
    await expect(linhas.nth(i)).toContainText(termo);
  }
});

When("abro a edição do usuário {string} na listagem de usuários", async ({ page }, loginLdap) => {
  const usuarios = new UsuariosPage(page);
  await usuarios.abrirPagina();
  (page as any).__loginUsuarioEditado = loginLdap as string;
  await usuarios.abrirEdicaoPorLogin(loginLdap as string);
});

Then("devo visualizar o campus vinculado na linha e o perfil {string} selecionado no formulário", async ({ page }, perfilEsperado) => {
  const usuarios = new UsuariosPage(page);
  const loginLdap = (page as any).__loginUsuarioEditado as string;
  await expect(usuarios.linhaPorLogin(loginLdap)).toContainText('Campus Porto Alegre');
  expect(await usuarios.obterValorPerfilModal()).toBe(perfilEsperado as string);
  await expect(usuarios.selectCampusModal()).toBeVisible();
});

Then("devo visualizar os administradores vinculados aos campus", async ({ page }) => {
  const campusAdmins = new CampusAdminsPage(page);
  await campusAdmins.expectAdminsVisiveis();
});

Given("existe um administrador vinculado a um campus", async ({ page }) => {
  const sufixo = Date.now();
  const nome = `Admin Descartavel ${sufixo}`;
  const resp = await page.request.post('/api/v1/usuarios', {
    data: {
      nome,
      email: `admin.teste.${sufixo}@ifrs.edu.br`,
      loginLdap: `admin.teste.${sufixo}`,
      perfil: 'ADMIN_CAMPUS',
      campusId: 1,
    },
  });
  const body = (await resp.json()) as { id: number; nome: string };
  (page as any).__adminVinculadoId = body.id;
  (page as any).__adminVinculadoNome = body.nome ?? nome;
  const campusAdmins = new CampusAdminsPage(page);
  await campusAdmins.abrirPagina();
  await campusAdmins.expectAdminsVisiveis();
});

When("removo o vínculo do administrador com o campus", async ({ page }) => {
  const nome = (page as any).__adminVinculadoNome as string;
  const campusAdmins = new CampusAdminsPage(page);
  await campusAdmins.removerVinculo(nome);
});

Then("o administrador não deve mais estar vinculado ao campus", async ({ page }) => {
  const nome = (page as any).__adminVinculadoNome as string;
  const campusAdmins = new CampusAdminsPage(page);
  await campusAdmins.expectAdminAusente(nome);
});
