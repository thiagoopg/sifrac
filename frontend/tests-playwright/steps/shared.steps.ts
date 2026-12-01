import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { LayoutPage } from '../pages/layout.page';
import { DashboardPage } from '../pages/dashboard.page';
import { CampusAdminsPage } from '../pages/campus-admins.page';

const { Given, When, Then } = createBdd();

const SENHA_PADRAO = process.env.E2E_PASSWORD || 'senha123';

const CREDENCIAIS: Record<string, { login: string; senha: string }> = {
  'Administrador': {
    login: process.env.E2E_ADMIN_LOGIN || 'admin',
    senha: process.env.E2E_ADMIN_PASSWORD || SENHA_PADRAO,
  },
  'Administrador de Campus': {
    login: process.env.E2E_CAMPUS_ADMIN_LOGIN || 'coordpoa',
    senha: process.env.E2E_CAMPUS_ADMIN_PASSWORD || SENHA_PADRAO,
  },
  'Coordenador': {
    login: process.env.E2E_COORDENADOR_LOGIN || 'coordenador',
    senha: process.env.E2E_COORDENADOR_PASSWORD || SENHA_PADRAO,
  },
  'Aluno': {
    login: process.env.E2E_ALUNO_LOGIN || 'thiagolima',
    senha: process.env.E2E_ALUNO_PASSWORD || SENHA_PADRAO,
  },
};

Given("que estou na página de login", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.irPara('/login');
  await loginPage.aguardarUrlLogin();
});

Then("devo visualizar o título {string} e o subtítulo {string}", async ({ page }, titulo, subtitulo) => {
  const loginPage = new LoginPage(page);
  expect(await loginPage.obterTituloPrincipal()).toBe(titulo as string);
  expect(await loginPage.obterSubtituloSistema()).toBe(subtitulo as string);
});

Given("que estou autenticado como {string}", async ({ page }, arg) => {
  const role = arg as string;
  const loginPage = new LoginPage(page);
  const cred = CREDENCIAIS[role];

  await loginPage.irPara('/login');
  await loginPage.login(cred.login, cred.senha);
  await loginPage.clickEntrar();
  await loginPage.aguardarRedirecionamentoDashboard();
});

Given("que estou autenticado no sistema", async ({ page }) => {
  const loginPage = new LoginPage(page);
  const cred = CREDENCIAIS['Administrador'];
  await loginPage.irPara('/login');
  await loginPage.login(cred.login, cred.senha);
  await loginPage.clickEntrar();
  await loginPage.aguardarRedirecionamentoDashboard();
});

Given("que informo o usuário {string}", async ({ page }, arg) => {
  const loginPage = new LoginPage(page);
  await loginPage.fillLogin(arg as string);
});

Given("que informo a senha válida do {string}", async ({ page }, arg) => {
  const role = arg as string;
  const loginPage = new LoginPage(page);
  await loginPage.fillPassword(CREDENCIAIS[role].senha);
});

Given("que informo credenciais inválidas", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.fillLogin('invalido');
  await loginPage.clickEntrar();
});

Given("informo o usuário {string}", async ({ page }, arg) => {
  const loginPage = new LoginPage(page);
  await loginPage.fillLogin(arg as string);
});

Given("informo a senha válida do {string}", async ({ page }, arg) => {
  const loginPage = new LoginPage(page);
  await loginPage.fillPassword(CREDENCIAIS[arg as string].senha);
});

Given("informo credenciais inválidas", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.fillLogin('invalido');
  await loginPage.fillPassword('senha-invalida');
});

Given("confirmo o login", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.clickEntrar();
});

Given("encerro a sessão", async ({ page }) => {
  const layoutPage = new LayoutPage(page);
  await layoutPage.clickLogout();
  await layoutPage.isLoggedOut();
});

Given("não devo mais estar autenticado", async ({ page }) => {
  await expect(page).toHaveURL(/\/login/);
});

When("seleciono a opção {string}", async ({ page }, arg) => {
  const label = arg as string;
  const layoutPage = new LayoutPage(page);

  switch (label) {
    case 'Dashboard':
      await layoutPage.clickDashboard();
      break;
    case 'Campus':
      await layoutPage.clickCampus();
      break;
    case 'Cursos':
      await layoutPage.clickCursos();
      break;
    case 'Alunos':
      await layoutPage.clickAlunos();
      break;
    case 'Solicitações':
      await layoutPage.clickSolicitacoes();
      break;
    case 'Tipos de Hora':
      await layoutPage.clickTiposHora();
      break;
    case 'Usuários':
      await layoutPage.clickUsuarios();
      break;
    default:
      throw new Error(`Opção de menu não mapeada: ${label}`);
  }
});

When("acesso o sistema", async () => {});

When("acesso o Dashboard", async ({ page }) => {
  const layoutPage = new LayoutPage(page);
  await layoutPage.clickDashboard();
});

When("acesso as Solicitações", async ({ page }) => {
  const layoutPage = new LayoutPage(page);
  await layoutPage.clickSolicitacoes();
});

When("acesso a administração de {string}", async ({ page }, arg) => {
  const destino = arg as string;

  if (destino === 'campus') {
    const campusAdminsPage = new CampusAdminsPage(page);
    await campusAdminsPage.abrirPagina();
    return;
  }

  const layoutPage = new LayoutPage(page);

  switch (destino) {
    case 'Campus':
      await layoutPage.clickCampus();
      break;
    case 'Cursos':
      await layoutPage.clickCursos();
      break;
    case 'Alunos':
      await layoutPage.clickAlunos();
      break;
    case 'Solicitações':
      await layoutPage.clickSolicitacoes();
      break;
    case 'Tipos de Hora':
      await layoutPage.clickTiposHora();
      break;
    case 'Usuários':
      await layoutPage.clickUsuarios();
      break;
    default:
      throw new Error(`Administração não mapeada: ${destino}`);
  }
});

When("acesso o gerenciamento de {string}", async ({ page }, arg) => {
  const destino = (arg as string).toLowerCase();
  const layoutPage = new LayoutPage(page);

  switch (destino) {
    case 'campus':
      await layoutPage.clickCampus();
      break;
    case 'cursos':
      await layoutPage.clickCursos();
      break;
    case 'alunos':
      await layoutPage.clickAlunos();
      break;
    case 'solicitações':
      await layoutPage.clickSolicitacoes();
      break;
    case 'tipos de hora':
      await layoutPage.clickTiposHora();
      break;
    case 'usuários':
      await layoutPage.clickUsuarios();
      break;
    default:
      throw new Error(`Gerenciamento não mapeado: ${destino}`);
  }
});

Then("devo ser autenticado com sucesso", async ({ page }) => {
  await expect(page).not.toHaveURL(/\/login/);
});

Then("devo ser direcionado para o Dashboard", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.aguardarRedirecionamentoDashboard();
  await expect(page).toHaveURL(/\/dashboard/);
});

Then("devo permanecer na página de login", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.aguardarUrlLogin();
  await expect(page).toHaveURL(/\/login/);
});

Then("não devo ser autenticado", async ({ page }) => {
  await expect(page).toHaveURL(/\/login/);
});

Then("devo visualizar uma mensagem informando que as credenciais são inválidas", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await expect(loginPage.mensagemErro()).toBeVisible();
});

Then("devo visualizar a opção {string} no menu", async ({ page }, arg) => {
  const label = arg as string;
  const layoutPage = new LayoutPage(page);
  expect(await layoutPage.isSidebarItemVisible(label)).toBe(true);
});

Then("não devo visualizar a opção {string} no menu", async ({ page }, arg) => {
  const label = arg as string;
  const layoutPage = new LayoutPage(page);
  expect(await layoutPage.isSidebarItemHidden(label)).toBe(true);
});

Given("estou em uma funcionalidade diferente do Dashboard", async ({ page }) => {
  const layoutPage = new LayoutPage(page);
  await layoutPage.clickSolicitacoes();
});

Then("devo ser direcionado para as Solicitações", async ({ page }) => {
  await expect(page).toHaveURL(/\/solicitacoes/);
});

When("seleciono a opção de encerramento da sessão", async ({ page }) => {
  const layoutPage = new LayoutPage(page);
  await layoutPage.clickLogout();
});

Then("devo ser direcionado para a página de login", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.aguardarUrlLogin();
  await expect(page).toHaveURL(/\/login/);
});

Then("o cadastro não deve ser realizado", async ({ page }) => {
  const layoutPage = new LayoutPage(page);
  await expect(layoutPage.errorBanner()).toBeVisible();
});

When("tento acessar uma página protegida", async ({ page }) => {
  const dashboardPage = new DashboardPage(page);
  await dashboardPage.irPara('/dashboard');
});
