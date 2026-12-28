import { test, expect, signedOut } from '@fixtures/test';
import { users } from '@data/users';
import { messages } from '@data/messages';

test.describe('Login', () => {
  test.use(signedOut);

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can sign in', { tag: ['@smoke'] }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard);

    await inventoryPage.expectOnPage();
    await expect(inventoryPage.header.pageTitle).toHaveText('Products');
  });

  test('locked out user sees an error', { tag: ['@smoke'] }, async ({ loginPage, page }) => {
    await loginPage.login(users.lockedOut);

    await loginPage.expectError(messages.lockedOut);
    await expect(page).not.toHaveURL(/inventory/);
  });

  // Data-driven: one test per row, each with its own name in the report.
  const invalidLogins = [
    {
      title: 'wrong password',
      username: users.standard.username,
      password: 'wrong_password',
      error: messages.badCredentials,
    },
    {
      title: 'unknown user',
      username: 'no_such_user',
      password: users.standard.password,
      error: messages.badCredentials,
    },
    {
      title: 'empty username',
      username: '',
      password: users.standard.password,
      error: messages.usernameRequired,
    },
    {
      title: 'empty password',
      username: users.standard.username,
      password: '',
      error: messages.passwordRequired,
    },
  ];

  for (const { title, username, password, error } of invalidLogins) {
    test(`rejects ${title}`, { tag: ['@regression'] }, async ({ loginPage }) => {
      await loginPage.loginAs(username, password);
      await loginPage.expectError(error);
    });
  }

  test('error message can be dismissed', { tag: ['@regression'] }, async ({ loginPage }) => {
    await loginPage.loginAs('', '');
    await expect(loginPage.errorMessage).toBeVisible();

    await loginPage.dismissErrorButton.click();
    await expect(loginPage.errorMessage).toBeHidden();
  });

  test(
    'signed-out user cannot open the inventory directly',
    { tag: ['@regression'] },
    async ({ page, loginPage }) => {
      await page.goto('/inventory.html');

      await loginPage.expectOnPage();
      await loginPage.expectError(messages.inventoryNeedsLogin);
    },
  );
});

test.describe('Logout', () => {
  test(
    'user can log out from the menu',
    { tag: ['@smoke'] },
    async ({ inventoryPage, loginPage }) => {
      await inventoryPage.goto();
      await inventoryPage.header.logout();

      await loginPage.expectOnPage();
    },
  );
});
