import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class TiposHoraPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async abrirPaginaTiposHora() {
    await this.page.goto('/tipos-hora');
    await this.botaoNovoTipo().waitFor();
    await this.primeiraLinhaTabela().waitFor();
  }

  async abrirPaginaConsulta() {
    await this.page.goto('/tipos-hora');
    await this.tabela().waitFor({ state: 'visible' });
    await this.primeiraLinhaTabela().waitFor({ state: 'visible' });
  }

  tabela() {
    return this.page.getByTestId('tabela-tipos-hora');
  }

  linhasTabela() {
    return this.page.locator('tbody tr');
  }

  primeiraLinhaTabela() {
    return this.linhasTabela().first();
  }

  linhaPorTexto(texto: string) {
    return this.linhasTabela().filter({ hasText: texto });
  }

  botaoNovoTipo() {
    return this.page.getByTestId('botao-novo-tipo');
  }

  botoesEditar() {
    return this.page.locator('button[data-testid^="edit-tipo-"]');
  }

  botoesExcluir() {
    return this.page.locator('button[data-testid^="delete-tipo-"]');
  }

  campoBusca() {
    return this.page.getByTestId('input-busca-tipo');
  }

  selectFiltroCampus() {
    return this.page.getByTestId('filtro-campus-tipos');
  }

  selectFiltroCurso() {
    return this.page.getByTestId('filtro-curso-tipos');
  }

  primeiraCelulaDescricao() {
    return this.page.getByTestId('celula-descricao-tipo').first();
  }

  primeiroTooltipDescricao() {
    return this.primeiraCelulaDescricao().getByTestId('tooltip-descricao-tipo');
  }

  tituloModalCadastroEdicao() {
    return this.page.getByRole('heading', { name: /Novo Tipo de Hora|Editar Tipo de Hora/ });
  }

  private modal() {
    return this.page.locator('.fixed.inset-0').filter({ hasText: /Novo Tipo de Hora|Editar Tipo de Hora/ });
  }

  private modalSalvarButton() {
    return this.modal().getByRole('button', { name: /Salvar/ });
  }

  async clickBotaoNovoTipo() {
    await this.botaoNovoTipo().click();
  }

  async clickModalSalvar() {
    await this.modalSalvarButton().click();
  }

  async preencherTipoHora(nome: string) {
    await this.modal().getByTestId('input-nome-tipo').fill(nome);
    await this.modal().locator('input[type="number"]').first().fill('60');
    const sel = this.modal().locator('select').first();
    if (await sel.isEnabled()) {
      await sel.selectOption({ index: 1 });
    }
  }

  async preencherNomeTipoHora(nome: string) {
    await this.modal().getByTestId('input-nome-tipo').fill(nome);
  }

  async getNomeDaPrimeiraLinha(): Promise<string> {
    return (await this.primeiraLinhaTabela().locator('td').nth(0).innerText()).trim();
  }

  async clickEditarPrimeiraLinha() {
    await this.primeiraLinhaTabela().locator('button[data-testid^="edit-tipo-"]').click();
  }

  async clickExcluirPrimeiraLinha() {
    await this.primeiraLinhaTabela().locator('button[data-testid^="delete-tipo-"]').click();
  }

  async confirmarExclusao() {
    await this.page.locator('.fixed.inset-0').getByRole('button', { name: 'Confirmar' }).click();
  }

  async pesquisarTipo(termo: string) {
    await this.campoBusca().fill(termo);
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

  async obterOpcoesFiltroCurso(): Promise<string[]> {
    const textos = await this.selectFiltroCurso().locator('option').allTextContents();
    return textos.map((t) => t.trim()).filter((t) => t && t !== 'Todos os cursos');
  }

  async obterTextosLinhasVisiveis(): Promise<string[]> {
    const textos = await this.linhasTabela().allInnerTexts();
    return textos.map((t) => t.trim());
  }

  async passarMousePrimeiraDescricao() {
    await this.primeiraCelulaDescricao().scrollIntoViewIfNeeded();
    await this.primeiraCelulaDescricao().hover();
  }

  async obterTextoPrimeiroTooltip(): Promise<string> {
    return ((await this.primeiroTooltipDescricao().textContent()) ?? '').replace(/\s+/g, ' ').trim();
  }
}
