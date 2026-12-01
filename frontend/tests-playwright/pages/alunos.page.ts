import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class AlunosPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async abrirPagina() {
    await this.page.goto('/alunos');
    await this.buscaInput().waitFor();
    await this.primeiraLinhaTabela().waitFor();
  }

  linhasTabela() {
    return this.page.locator('tbody tr');
  }

  primeiraLinhaTabela() {
    return this.linhasTabela().first();
  }

  botaoNovoAluno() {
    return this.page.getByRole('button', { name: 'Novo Aluno' });
  }

  buscaInput() {
    return this.page.getByTestId('input-busca-aluno');
  }

  selectFiltroCampus() {
    return this.page.getByTestId('select-campus');
  }

  selectFiltroCurso() {
    return this.page.getByTestId('select-curso-aluno');
  }

  async pesquisar(termo: string) {
    await this.buscaInput().fill(termo);
  }

  async nomePrimeiroAluno(): Promise<string> {
    const texto = await this.primeiraLinhaTabela().locator('td').first().innerText();
    return texto.split('\n')[0].trim();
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

  async filtrarPorCampus(siglaCampus: string) {
    await this.selecionarPorTrecho(this.selectFiltroCampus(), siglaCampus);
  }

  async filtrarPorCurso(trechoCurso: string) {
    await this.selecionarPorTrecho(this.selectFiltroCurso(), trechoCurso);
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
