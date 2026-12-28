import { expect, type Locator, type Page } from '@playwright/test';
import { parsePrice } from '@utils/money';
import { BasePage } from './BasePage';

export type SortOption =
  'Name (A to Z)' | 'Name (Z to A)' | 'Price (low to high)' | 'Price (high to low)';

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';
  readonly sortDropdown: Locator;
  /** Each product's title is a button named "View details for <product>". */
  readonly productTitleButtons: Locator;
  readonly prices: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.sortDropdown = page.getByRole('combobox', { name: 'Sort products' });
    this.productTitleButtons = main.getByRole('button', { name: /^View details for / });
    this.prices = main.getByText(/^\$\d+\.\d{2}$/);
  }

  /**
   * The card for one product: the innermost block that holds both its title
   * and its Add to cart / Remove button. Scoping by card keeps the "Add to cart"
   * locator unique even though every card has one.
   */
  productCard(productName: string): Locator {
    return this.page
      .getByRole('main')
      .locator('div')
      .filter({
        has: this.page.getByRole('button', {
          name: `View details for ${productName}`,
          exact: true,
        }),
      })
      .filter({ has: this.page.getByRole('button', { name: /^(Add to cart|Remove)$/ }) })
      .last();
  }

  addToCartButton(productName: string): Locator {
    return this.productCard(productName).getByRole('button', { name: 'Add to cart' });
  }

  removeButton(productName: string): Locator {
    return this.productCard(productName).getByRole('button', { name: 'Remove' });
  }

  async addToCart(...productNames: string[]): Promise<void> {
    for (const name of productNames) {
      await this.addToCartButton(name).click();
      await expect(this.removeButton(name)).toBeVisible();
    }
  }

  async removeFromCart(...productNames: string[]): Promise<void> {
    for (const name of productNames) {
      await this.removeButton(name).click();
      await expect(this.addToCartButton(name)).toBeVisible();
    }
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption({ label: option });
  }

  /** Product names in on-screen order. Image and title share a name, so keep the ones with text. */
  async productNames(): Promise<string[]> {
    const texts = await this.productTitleButtons.allInnerTexts();
    return texts.map((t) => t.trim()).filter(Boolean);
  }

  async productPrices(): Promise<number[]> {
    return (await this.prices.allInnerTexts()).map(parsePrice);
  }

  async openProduct(productName: string): Promise<void> {
    await this.page
      .getByRole('main')
      .getByRole('button', { name: `View details for ${productName}`, exact: true })
      .filter({ hasText: productName })
      .click();
  }
}
