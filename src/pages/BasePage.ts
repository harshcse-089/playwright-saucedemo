import { expect, type Page } from '@playwright/test';
import { Header } from '@components/Header';

/** Shared behaviour for every page object: a path, navigation and the header. */
export abstract class BasePage {
  readonly header: Header;
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {
    this.header = new Header(page);
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  async expectOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${this.path.replace('.', '\\.')}$`));
  }
}
