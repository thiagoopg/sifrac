import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class SolicitacoesPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async abrirPagina() {
    await this.page.goto('/solicitacoes');
    await this.page.locator('table').waitFor({ state: 'visible' });
  }

  private modal(titulo: string) {
    return this.page.locator('.fixed.inset-0').filter({ hasText: titulo });
  }

  linhasTabela() {
    return this.page.locator('tbody tr');
  }

  primeiraLinhaTabela() {
    return this.linhasTabela().first();
  }

  linhaPorTexto(texto: string) {
    return this.linhasTabela().filter({ hasText: texto }).first();
  }

  linhasAvaliadas() {
    return this.linhasTabela().filter({ hasText: /Deferido|Indeferido/ });
  }

  mensagemListaVazia() {
    return this.page.getByText('Nenhuma solicitação encontrada.');
  }

  filterStatus(status: string) {
    return this.page.getByRole('button', { name: status, exact: true });
  }

  async clickFilterPendentes() {
    await this.filterStatus('Pendentes').click();
  }

  campoBusca() {
    return this.page.getByTestId('input-busca-solicitacao');
  }

  selectFiltroCampus() {
    return this.page.getByTestId('filtro-campus-solicitacoes');
  }

  selectFiltroCurso() {
    return this.page.getByTestId('filtro-curso-solicitacoes');
  }

  novaSolicitacaoButton() {
    return this.page.getByRole('button', { name: 'Nova Solicitação' });
  }

  async clickNovaSolicitacao() {
    await this.novaSolicitacaoButton().click();
  }

  botoesDeferir() {
    return this.page.locator('button[title="Deferir"]');
  }

  botoesIndeferir() {
    return this.page.locator('button[title="Indeferir"]');
  }

  primeiroBotaoDeferir() {
    return this.botoesDeferir().first();
  }

  async abrirHistorico(status?: string) {
    await this.abrirPagina();

    const linhas = this.linhasTabela();
    const tituloRecemCriado = (this.page as any).__solicitacaoTitulo as string | undefined;
    let alvo;
    if (tituloRecemCriado) {
      alvo = linhas.filter({ hasText: tituloRecemCriado }).first();
    } else if (status) {
      const comAuditoria = linhas
        .filter({ hasText: status })
        .filter({ hasNotText: 'Curso de Extensao em Desenvolvimento Web' });
      alvo = (await comAuditoria.count()) > 0 ? comAuditoria.first() : linhas.filter({ hasText: status }).first();
    } else {
      const avaliadasComAuditoria = this.linhasAvaliadas().filter({
        hasNotText: 'Curso de Extensao em Desenvolvimento Web',
      });
      if ((await avaliadasComAuditoria.count()) > 0) {
        alvo = avaliadasComAuditoria.first();
      } else {
        const avaliadas = this.linhasAvaliadas();
        alvo = (await avaliadas.count()) > 0 ? avaliadas.first() : linhas.first();
      }
    }

    await alvo.getByTestId('ver-historico').click();
    await this.page.waitForURL(/\/audit/);
  }

  async abrirHistoricoDaPrimeiraSolicitacao() {
    await this.abrirPagina();
    await this.primeiraLinhaTabela().getByTestId('ver-historico').click();
    await this.page.waitForURL(/\/audit/);
  }

  modalAvaliacao() {
    return this.modal('Avaliar Solicitação');
  }

  tituloModalAvaliacao() {
    return this.page.getByRole('heading', { name: 'Avaliar Solicitação' });
  }

  avaliacaoStatusSelect() {
    return this.modalAvaliacao().locator('select').first();
  }

  avaliacaoHorasInput() {
    return this.modalAvaliacao().locator('input[type="number"]').first();
  }

  avaliacaoJustificativaTextarea() {
    return this.modalAvaliacao().locator('textarea').first();
  }

  avaliacaoConfirmarButton() {
    return this.modalAvaliacao().getByRole('button', { name: 'Confirmar' });
  }

  async preencherAvaliacao(status: 'DEFERIDO' | 'INDEFERIDO', horas?: number, justificativa?: string) {
    await this.avaliacaoStatusSelect().selectOption(status);
    if (status === 'DEFERIDO' && horas !== undefined) {
      await this.avaliacaoHorasInput().fill(String(horas));
    }
    if (status === 'INDEFERIDO' && justificativa) {
      await this.avaliacaoJustificativaTextarea().fill(justificativa);
    }
  }

  async clickAvaliacaoConfirmar() {
    await this.avaliacaoConfirmarButton().click();
  }

  async abrirAvaliacao(status: 'DEFERIDO' | 'INDEFERIDO') {
    await this.abrirPagina();
    const linha = this.linhasTabela().filter({ hasText: 'Pendente' }).first();
    const botao = status === 'DEFERIDO' ? 'button[title="Deferir"]' : 'button[title="Indeferir"]';
    await linha.locator(botao).click();
    await this.modalAvaliacao().waitFor({ state: 'visible' });
  }

  modalNovaSolicitacao() {
    return this.modal('Nova Solicitação');
  }

  tituloModalNovaSolicitacao() {
    return this.page.getByRole('heading', { name: 'Nova Solicitação' });
  }

  novaSolicitacaoTituloInput() {
    return this.modalNovaSolicitacao().locator('input[type="text"]').first();
  }

  novaSolicitacaoTipoSelect() {
    return this.modalNovaSolicitacao().locator('select').first();
  }

  descricaoTipoSelecionadoModal() {
    return this.modalNovaSolicitacao().getByTestId('descricao-tipo-selecionado');
  }

  novaSolicitacaoHorasInput() {
    return this.modalNovaSolicitacao().locator('input[type="number"]').first();
  }

  novaSolicitacaoSolicitarButton() {
    return this.modalNovaSolicitacao().getByRole('button', { name: 'Solicitar' });
  }

  mensagemErroModal() {
    return this.page.locator('.fixed.inset-0 .bg-red-50.text-red-600').first();
  }

  async abrirModalNovaSolicitacao() {
    await this.abrirPagina();
    await this.clickNovaSolicitacao();
    await this.modalNovaSolicitacao().waitFor({ state: 'visible' });
  }

  async preencherNovaSolicitacao(titulo: string, horas: number) {
    await this.novaSolicitacaoTituloInput().fill(titulo);
    await this.novaSolicitacaoHorasInput().fill(String(horas));
  }

  async selecionarTipoHora(tipoHora: string) {
    const select = this.novaSolicitacaoTipoSelect();
    await select.waitFor({ state: 'visible' });
    await this.page.waitForFunction(
      () => {
        const modalEl = Array.from(document.querySelectorAll('.fixed.inset-0')).find((el) =>
          (el.textContent || '').includes('Nova Solicitação')
        );
        const sel = modalEl?.querySelector('select') as HTMLSelectElement | null;
        if (!sel) return false;
        return Array.from(sel.options).some((o) => (o.text || '').trim() !== '' && !o.disabled);
      },
      undefined,
      { timeout: 10000 },
    );

    const options = await select.locator('option:not([disabled])').all();
    if (options.length > 0) {
      const texts = await Promise.all(options.map(async (o) => (await o.textContent()) ?? ''));
      const idx = texts.findIndex((t) => t.includes(tipoHora));
      if (idx >= 0) {
        const value = await options[idx].getAttribute('value');
        await select.selectOption(value ?? { label: texts[idx] });
        return;
      }
      const value = await options[0].getAttribute('value');
      await select.selectOption(value ?? { index: 0 });
      return;
    }
    await select.selectOption({ label: tipoHora });
  }

  async obterTextoDescricaoTipoNoModal(): Promise<string> {
    await this.descricaoTipoSelecionadoModal().waitFor({ state: 'visible' });
    return ((await this.descricaoTipoSelecionadoModal().textContent()) ?? '').replace(/\s+/g, ' ').trim();
  }

  async clickNovaSolicitacaoSolicitar() {
    await this.novaSolicitacaoSolicitarButton().click();
  }

  private async selecionarPorTrecho(select: Locator, trecho: string) {
    await select.waitFor({ state: 'visible' });
    const opcoes = await select.locator('option').all();
    for (const op of opcoes) {
      const texto = ((await op.textContent()) ?? '').trim();
      if (texto.includes(trecho)) {
        const valor = await op.getAttribute('value');
        await select.selectOption(valor ?? { label: texto });
        return;
      }
    }
    throw new Error(`Opção contendo "${trecho}" não encontrada no filtro.`);
  }

  async filtrarPorCampus(trechoCampus: string) {
    await this.selecionarPorTrecho(this.selectFiltroCampus(), trechoCampus);
  }

  async filtrarPorCurso(trechoCurso: string) {
    await this.selecionarPorTrecho(this.selectFiltroCurso(), trechoCurso);
  }

  async pesquisarSolicitacao(termo: string) {
    await this.campoBusca().fill(termo);
  }

  async obterOpcoesFiltroCurso(): Promise<string[]> {
    const textos = await this.selectFiltroCurso().locator('option').allTextContents();
    return textos.map((t) => t.trim()).filter((t) => t && t !== 'Todos os cursos');
  }

  async obterTextosLinhasVisiveis(): Promise<string[]> {
    if ((await this.linhasTabela().count()) === 0) return [];
    const textos = await this.linhasTabela().allInnerTexts();
    return textos.map((t) => t.trim());
  }
}
