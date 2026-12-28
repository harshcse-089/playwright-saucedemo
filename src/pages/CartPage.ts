import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly itemTitles: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.checkoutButton = main.getByRole('button', { name: 'Checkout' });
    this.continueShoppingButton = main.getByRole('button', { name: 'Continue Shopping' });
    this.itemTitles = main
      .getByRole('button', { name: /^View details for / })
      .filter({ hasText: /\S/ });
  }

  cartItem(productName: string): Locator {
    return this.page
      .getByRole('main')
      .locator('div')
      .filter({
        has: this.page.getByRole('button', {
          name: `View details for ${productName}`,
          exact: true,
        }),
      })
      .filter({ has: this.page.getByRole('button', { name: 'Remove' }) })
      .last();
  }

  async remove(productName: string): Promise<void> {
    await this.cartItem(productName).getByRole('button', { name: 'Remove' }).click();
  }

  async expectItems(productNames: string[]): Promise<void> {
    await expect(this.itemTitles).toHaveText(productNames);
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
