import { createBdd } from 'playwright-bdd';
import { LoginPage } from '../pages/login.page';
import { LayoutPage } from '../pages/layout.page';

const { Before, After } = createBdd();

Before({ tags: '@not-login' }, async () => {});

Before(async ({ page }) => {
  const loginPage = new LoginPage(page);
  await page.goto('/login');
  await loginPage.aguardarUrlLogin();
});

After(async ({ page }) => {
  const layoutPage = new LayoutPage(page);

  if (!page.url().includes('/login')) {
    try {
      await layoutPage.clickLogout();
      await layoutPage.isLoggedOut();
    } catch {
      // Ignora caso a sessao ja esteja encerrada
    }
  }
});
