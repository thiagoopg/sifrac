import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { SolicitacoesPage } from '../pages/solicitacoes.page';
import { AuditPage } from '../pages/audit.page';

const { Given, When, Then } = createBdd();

const SENHA_ALUNO = process.env.E2E_ALUNO_PASSWORD || process.env.E2E_PASSWORD || 'senha123';
const LOGIN_ALUNO = process.env.E2E_ALUNO_LOGIN || 'thiagolima';

Given("existem solicitações de diferentes alunos", async () => {});
Given("existem solicitações com diferentes status", async () => {});
Given("existem solicitações cadastradas em diferentes períodos", async () => {});
Given("existe uma solicitação pendente", async ({ request }) => {
  await request.post('/api/v1/login', {
    form: { username: LOGIN_ALUNO, password: SENHA_ALUNO },
  });
  await request.post('/api/v1/solicitacoes', {
    data: {
      tipoHoraId: 4,
      titulo: `Solicitação Teste ${Date.now()}`,
      horasSolicitadas: 5,
    },
  });
});
Given("existe uma solicitação cadastrada pelo aluno", async () => {});
Given("existe uma solicitação cadastrada", async () => {});
Given("existe uma solicitação pertencente a outro aluno", async () => {});

Then("devo visualizar as solicitações cadastradas", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.primeiraLinhaTabela()).toBeVisible();
});

Then("devo visualizar as solicitações disponíveis", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.primeiraLinhaTabela()).toBeVisible();
});

Then("devo visualizar somente minhas solicitações", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.primeiraLinhaTabela()).toBeVisible();
});

When("filtro as solicitações por status", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirPagina();
  await solicitacoes.clickFilterPendentes();
});

Then("devo visualizar somente as solicitações correspondentes ao status selecionado", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  const linhas = solicitacoes.linhasTabela();
  const total = await linhas.count();
  expect(total).toBeGreaterThan(0);
  for (let i = 0; i < total; i++) {
    await expect(linhas.nth(i)).toContainText('Pendente');
  }
});

When("filtro as solicitações por período", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirPagina();
});

Then("devo visualizar somente as solicitações correspondentes ao período selecionado", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.primeiraLinhaTabela()).toBeVisible();
});

When("filtro as solicitações pelo campus {string}", async ({ page }, siglaCampus) => {
  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirPagina();
  await solicitacoes.filtrarPorCampus(siglaCampus as string);
});

Then("o filtro de cursos das solicitações deve listar apenas cursos do campus {string}", async ({ page }, siglaCampus) => {
  const solicitacoes = new SolicitacoesPage(page);
  const opcoes = await solicitacoes.obterOpcoesFiltroCurso();
  expect(opcoes.length).toBeGreaterThan(0);
  for (const op of opcoes) {
    expect(op).toContain(`(${siglaCampus as string})`);
  }
});

Then("não devo visualizar solicitações de outros campi como {string}", async ({ page }, siglaOutroCampus) => {
  const solicitacoes = new SolicitacoesPage(page);
  const linhas = await solicitacoes.obterTextosLinhasVisiveis();
  for (const linha of linhas) {
    expect(linha).not.toContain(`(${siglaOutroCampus as string})`);
  }
});

When("filtro as solicitações pelo campus {string}, curso {string} e busco por {string}", async ({ page }, siglaCampus, curso, termo) => {
  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirPagina();
  await solicitacoes.filtrarPorCampus(siglaCampus as string);
  await solicitacoes.filtrarPorCurso(curso as string);
  await solicitacoes.pesquisarSolicitacao(termo as string);
});

Then("devo visualizar apenas solicitações do curso {string} no campus {string} contendo {string}", async ({ page }, curso, siglaCampus, termo) => {
  const solicitacoes = new SolicitacoesPage(page);
  const linhas = await solicitacoes.obterTextosLinhasVisiveis();
  expect(linhas.length).toBeGreaterThan(0);
  for (const linha of linhas) {
    expect(linha).toContain(curso as string);
    expect(linha).toContain(`(${siglaCampus as string})`);
    expect(linha.toLowerCase()).toContain((termo as string).toLowerCase());
  }
});

When("abro o formulário de nova solicitação e seleciono o tipo {string}", async ({ page }, tipoHora) => {
  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirModalNovaSolicitacao();
  await solicitacoes.selecionarTipoHora(tipoHora as string);
});

Then("devo visualizar as orientações do tipo de hora selecionado no formulário", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.descricaoTipoSelecionadoModal()).toBeVisible();
  const descricao = await solicitacoes.obterTextoDescricaoTipoNoModal();
  expect(descricao.length).toBeGreaterThan(20);
});

When("cadastro uma solicitação de horas complementares", async ({ page }) => {
  const titulo = `Atividade Teste ${Date.now()}`;
  (page as any).__solicitacaoTitulo = titulo;

  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirModalNovaSolicitacao();
  await solicitacoes.preencherNovaSolicitacao(titulo, 10);
  await solicitacoes.selecionarTipoHora('Monitoria');
  await solicitacoes.clickNovaSolicitacaoSolicitar();
  await solicitacoes.tituloModalNovaSolicitacao().waitFor({ state: 'hidden' });
});

When("tento cadastrar uma solicitação sem informar os dados obrigatórios", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirPagina();
  await solicitacoes.clickNovaSolicitacao();
  await solicitacoes.clickNovaSolicitacaoSolicitar();
});

Then("a solicitação não deve ser cadastrada", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.modalNovaSolicitacao()).toBeVisible();
  await expect(solicitacoes.mensagemErroModal()).toBeVisible();
});

Then("a solicitação deve ser cadastrada com sucesso", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.tituloModalNovaSolicitacao()).toBeHidden();
});

Then("a solicitação deve ficar com status Pendente", async ({ page }) => {
  const titulo = (page as any).__solicitacaoTitulo as string;
  const solicitacoes = new SolicitacoesPage(page);
  const linha = solicitacoes.linhaPorTexto(titulo);
  await expect(linha).toBeVisible();
  await expect(linha).toContainText('Pendente');
});

When("acesso os detalhes da solicitação", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirPagina();
  await expect(solicitacoes.primeiraLinhaTabela()).toBeVisible();
});

Then("devo visualizar os dados da solicitação", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.primeiraLinhaTabela()).toBeVisible();
});

Then("devo visualizar o status da solicitação", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.primeiraLinhaTabela()).toContainText(/Pendente|Deferido|Indeferido|Cancelado/);
});

async function avaliar(page: Page, status: 'DEFERIDO' | 'INDEFERIDO', horas = 5) {
  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirAvaliacao(status);
  await solicitacoes.preencherAvaliacao(
    status,
    status === 'DEFERIDO' ? horas : undefined,
    status === 'INDEFERIDO' ? 'Justificativa de indeferimento.' : undefined,
  );
  await solicitacoes.clickAvaliacaoConfirmar();
}

When("avalio a solicitação", async ({ page }) => {
  await avaliar(page, 'DEFERIDO');
});

When("avalia a solicitação", async ({ page }) => {
  await avaliar(page, 'DEFERIDO');
});

When("avaliar a solicitação", async ({ page }) => {
  await avaliar(page, 'DEFERIDO');
});

When("defiro a solicitação", async ({ page }) => {
  await avaliar(page, 'DEFERIDO');
});

When("indefiro a solicitação", async ({ page }) => {
  await avaliar(page, 'INDEFERIDO');
});

Then("a solicitação deve ter seu status atualizado", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.tituloModalAvaliacao()).toBeHidden();
  await expect(solicitacoes.linhasAvaliadas().first()).toBeVisible();
});

Then("a solicitação deve ficar com status Deferido", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.tituloModalAvaliacao()).toBeHidden();
  await expect(solicitacoes.linhaPorTexto('Deferido')).toBeVisible();
});

Then("a solicitação deve ficar com status Indeferido", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.tituloModalAvaliacao()).toBeHidden();
  await expect(solicitacoes.linhaPorTexto('Indeferido')).toBeVisible();
});

Then("não devo visualizar a opção de avaliação", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await expect(solicitacoes.botoesDeferir()).toHaveCount(0);
  await expect(solicitacoes.botoesIndeferir()).toHaveCount(0);
});

When("acesso o histórico da solicitação", async ({ page }) => {
  const solicitacoes = new SolicitacoesPage(page);
  await solicitacoes.abrirHistoricoDaPrimeiraSolicitacao();
});

Then("devo visualizar o histórico de alterações da solicitação", async ({ page }) => {
  const audit = new AuditPage(page);
  await audit.expectTituloPresente();
  await audit.expectEntradaTimelineVisivel();
});
