import { test, expect, signedOut } from '@fixtures/test';

/**
 * Visual regression with toHaveScreenshot().
 * Baselines are OS- and browser-specific, so this suite runs in its own
 * Chromium-only project. Create or refresh baselines with:
 *   npm run test:visual:update
 */
test.describe('Visual', { tag: ['@visual'] }, () => {
  test.describe('signed out', () => {
    test.use(signedOut);

    test('login page', async ({ page, loginPage }) => {
      await loginPage.goto();
      await expect(page).toHaveScreenshot('login-page.png', { fullPage: true });
    });

    test('login error state', async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.loginAs('', '');
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(page).toHaveScreenshot('login-error.png');
    });
  });

  test('inventory page', async ({ page, inventoryPage }) => {
    await inventoryPage.goto();
    // Mask the footer: its copyright year changes every January.
    await expect(page).toHaveScreenshot('inventory-page.png', {
      fullPage: true,
      mask: [page.getByRole('contentinfo')],
    });
  });

  test('cart badge', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await expect(inventoryPage.header.cartButton).toHaveScreenshot('cart-badge-1.png');
  });
});
