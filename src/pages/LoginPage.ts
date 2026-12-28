import { expect, type Locator, type Page } from '@playwright/test';
import type { User } from '@data/users';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  protected readonly path = '/';
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly dismissErrorButton: Locator;

  constructor(page: Page) {
    super(page);
    const form = page.getByRole('form', { name: 'Login' });
    this.usernameInput = form.getByRole('textbox', { name: 'Username' });
    // A password input has no ARIA role, so fall back from label to placeholder.
    this.passwordInput = form.getByLabel('Password').or(form.getByPlaceholder('Password'));
    this.loginButton = form.getByRole('button', { name: 'Login' });
    this.errorMessage = page.getByRole('alert');
    this.dismissErrorButton = page.getByRole('button', { name: 'Dismiss error' });
  }

  override async expectOnPage(): Promise<void> {
    await expect(this.loginButton).toBeVisible();
  }

  async login(user: User): Promise<void> {
    await this.loginAs(user.username, user.password);
  }

  async loginAs(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async expectError(message: string): Promise<void> {
    await expect(this.errorMessage).toHaveText(message);
  }
}
