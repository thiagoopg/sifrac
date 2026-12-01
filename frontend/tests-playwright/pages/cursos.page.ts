import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CursosPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async abrirPaginaCursos() {
    await this.page.goto('/cursos');
    await this.novoCursoButton().waitFor();
    await this.primeiraLinhaTabela().waitFor();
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

  novoCursoButton() {
    return this.page.getByRole('button', { name: 'Novo Curso' });
  }

  async clickNovoCurso() {
    await this.novoCursoButton().click();
  }

  campoBusca() {
    return this.page.getByTestId('input-busca-curso');
  }

  selectFiltroCampus() {
    return this.page.getByTestId('filtro-campus-cursos');
  }

  tituloModalCadastroEdicao() {
    return this.page.getByRole('heading', { name: /Novo Curso|Editar Curso/ });
  }

  private modal() {
    return this.page.locator('.fixed.inset-0').filter({ hasText: /Novo Curso|Editar Curso/ });
  }

  private modalSalvarButton() {
    return this.modal().getByRole('button', { name: /Salvar/ });
  }

  async clickModalSalvar() {
    await this.modalSalvarButton().click();
  }

  async preencherNovoCurso(nome: string) {
    await this.modal().locator('input[type="text"]').first().fill(nome);
    await this.modal().getByTestId('select-campus').selectOption({ index: 1 });
    await this.modal().getByTestId('select-grau').selectOption({ index: 1 });
    const sufixo = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    await this.modal().locator('input[type="email"]').fill(`coordenacao.${sufixo}@ifrs.edu.br`);
    await this.modal().locator('input[type="number"]').fill('120');
  }

  async preencherNomeCurso(nome: string) {
    await this.modal().locator('input[type="text"]').first().fill(nome);
  }

  async getNomeDaPrimeiraLinha(): Promise<string> {
    return (await this.primeiraLinhaTabela().locator('td').nth(0).innerText()).trim();
  }

  async clickEditarPrimeiraLinha() {
    await this.primeiraLinhaTabela().locator('button[data-testid^="edit-curso-"]').click();
  }

  async clickExcluirPrimeiraLinha() {
    await this.primeiraLinhaTabela().locator('button[data-testid^="delete-curso-"]').click();
  }

  async clickExcluirCursoPorNome(nome: string) {
    await this.page.getByTestId(`delete-curso-${nome}`).click();
  }

  async confirmarExclusao() {
    await this.page.locator('.fixed.inset-0').getByRole('button', { name: 'Confirmar' }).click();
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

  async pesquisarCurso(termo: string) {
    await this.campoBusca().fill(termo);
  }

  async obterTextosLinhasVisiveis(): Promise<string[]> {
    if ((await this.linhasTabela().count()) === 0) return [];
    const textos = await this.linhasTabela().allInnerTexts();
    return textos.map((t) => t.trim());
  }
}
