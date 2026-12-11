import { test as base, expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';

export type QaFixtures = {
  userContext: BrowserContext;
  userPage: Page;
  userApi: APIRequestContext;
  adminContext: BrowserContext;
  adminPage: Page;
  adminApi: APIRequestContext;
};

async function login(page: Page, email: string, password: string, isAdmin = false) {
  await page.goto('/auth/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('#termsCheckbox').check();
  await expect(page.locator('#loginBtn')).toBeEnabled();
  await page.locator('#loginBtn').click();
  await page.waitForLoadState('networkidle');

  if (isAdmin) {
    const passwordChangeForm = page.locator(
      'form:has(input[name="currentPassword"]), form:has(input[name="newPassword"]), form:has(input[name="novaSenha"])'
    );
    if (await passwordChangeForm.count()) {
      const newPassword = 'QorbitQA#A7b9$2026';
      const current = passwordChangeForm.locator('input[name="currentPassword"], input[name="senhaAtual"]');
      if (await current.count()) await current.fill(password);
      const newPass = passwordChangeForm.locator('input[name="newPassword"], input[name="novaSenha"]');
      if (await newPass.count()) await newPass.fill(newPassword);
      const confirmation = passwordChangeForm.locator(
        'input[name="newPasswordConfirm"], input[name="senhaConfirmacao"], input[name="confirmPassword"]'
      );
      if (await confirmation.count()) await confirmation.fill(newPassword);
      await passwordChangeForm.locator('button[type="submit"], input[type="submit"]').first().click();
      await page.waitForLoadState('networkidle');
    }
  }
}

export const test = base.extend<QaFixtures>({
  userContext: async ({ browser }, use) => {
    const context = await browser.newContext({ baseURL: 'http://localhost:18080' });
    await use(context);
    await context.close();
  },
  userPage: async ({ userContext }, use) => {
    const page = await userContext.newPage();
    await login(page, 'user@qorbit.local', 'Qorbit@2025');
    await use(page);
  },
  userApi: async ({ userContext, userPage }, use) => {
    void userPage;
    await use(userContext.request);
  },
  adminContext: async ({ browser }, use) => {
    const context = await browser.newContext({ baseURL: 'http://localhost:18080' });
    await use(context);
    await context.close();
  },
  adminPage: async ({ adminContext }, use) => {
    const page = await adminContext.newPage();
    await login(page, 'admin@qorbit.local', 'Qorbit@Admin#2025!', true);
    await use(page);
  },
  adminApi: async ({ adminContext, adminPage }, use) => {
    void adminPage;
    await use(adminContext.request);
  },
});

export { expect };
