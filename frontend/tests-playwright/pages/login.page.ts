import { Page } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private get loginInput() {
    return this.page.getByPlaceholder(/Digite seu login/i);
  }

  private get passwordInput() {
    return this.page.getByPlaceholder(/Digite sua senha/i);
  }

  private get entrarButton() {
    return this.page.getByRole('button', { name: /Entrar/i });
  }

  tituloPrincipal() {
    return this.page.locator('h1').first();
  }

  subtituloSistema() {
    return this.page.locator('h1').first().locator('xpath=following-sibling::p[1]');
  }

  mensagemErro() {
    return this.page.locator('.bg-red-50.text-red-600').first();
  }

  async obterTituloPrincipal(): Promise<string> {
    return ((await this.tituloPrincipal().textContent()) ?? '').trim();
  }

  async obterSubtituloSistema(): Promise<string> {
    return ((await this.subtituloSistema().textContent()) ?? '').trim();
  }

  async fillLogin(login: string) {
    await this.loginInput.fill(login);
  }

  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async login(login: string, password: string) {
    await this.fillLogin(login);
    await this.fillPassword(password);
  }

  async clickEntrar() {
    await this.entrarButton.click();
  }

  async aguardarRedirecionamentoDashboard() {
    await this.page.waitForURL(/\/dashboard/);
  }

  async aguardarUrlLogin() {
    await this.page.waitForURL(/\/login/);
  }
}
