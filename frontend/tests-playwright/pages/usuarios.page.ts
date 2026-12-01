import { Page } from '@playwright/test';
import { BasePage } from './base.page';

export class UsuariosPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async abrirPagina() {
    await this.page.goto('/usuarios');
    await this.buscaInput().waitFor();
    await this.primeiraLinhaTabela().waitFor();
  }

  linhasTabela() {
    return this.page.locator('tbody tr');
  }

  primeiraLinhaTabela() {
    return this.linhasTabela().first();
  }

  linhaPorLogin(loginLdap: string) {
    return this.page.getByTestId(`usuario-${loginLdap}`);
  }

  buscaInput() {
    return this.page.getByTestId('busca-usuario');
  }

  async pesquisar(termo: string) {
    await this.buscaInput().fill(termo);
  }

  async nomePrimeiroUsuario(): Promise<string> {
    const texto = await this.primeiraLinhaTabela().locator('td').first().innerText();
    return texto.trim();
  }

  botaoEditarPorLogin(loginLdap: string) {
    return this.page.getByTestId(`edit-usuario-${loginLdap}`);
  }

  modalEdicao() {
    return this.page.locator('.fixed.inset-0').filter({ hasText: /Novo Usuário|Editar Usuário/ });
  }

  selectPerfilModal() {
    return this.modalEdicao().getByTestId('select-perfil');
  }

  selectCampusModal() {
    return this.modalEdicao().getByTestId('select-campus-usuario');
  }

  async abrirEdicaoPorLogin(loginLdap: string) {
    await this.botaoEditarPorLogin(loginLdap).click();
    await this.modalEdicao().waitFor({ state: 'visible' });
  }

  async obterValorPerfilModal(): Promise<string> {
    return this.selectPerfilModal().inputValue();
  }
}
