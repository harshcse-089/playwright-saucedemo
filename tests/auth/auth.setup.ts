import { test as setup, expect } from '@fixtures/test';
import { users } from '@data/users';
import { STORAGE_STATE } from '@config/paths';

/**
 * Logs in once through the real UI and saves cookies + localStorage.
 * Browser projects load this file, so most tests start already signed in.
 */
setup('sign in as standard_user', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(users.standard);
  await inventoryPage.expectOnPage();
  await expect(inventoryPage.header.pageTitle).toHaveText('Products');
  await page.context().storageState({ path: STORAGE_STATE });
});
