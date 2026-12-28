import type { Locator, Page } from '@playwright/test';
import { parsePrice } from '@utils/money';
import { BasePage } from './BasePage';

/** Checkout step two: "Checkout: Overview". */
export class CheckoutOverviewPage extends BasePage {
  protected readonly path = '/checkout-step-two.html';
  readonly itemTitles: Locator;
  readonly itemPrices: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.itemTitles = main
      .getByRole('button', { name: /^View details for / })
      .filter({ hasText: /\S/ });
    this.itemPrices = main.getByText(/^\$\d+\.\d{2}$/);
    this.subtotalLabel = main.getByText(/^Item total: \$/);
    this.taxLabel = main.getByText(/^Tax: \$/);
    this.totalLabel = main.getByText(/^Total: \$/);
    this.finishButton = main.getByRole('button', { name: 'Finish' });
    this.cancelButton = main.getByRole('button', { name: 'Cancel' });
  }

  async summary(): Promise<{ itemPrices: number[]; subtotal: number; tax: number; total: number }> {
    return {
      itemPrices: (await this.itemPrices.allInnerTexts()).map(parsePrice),
      subtotal: parsePrice(await this.subtotalLabel.innerText()),
      tax: parsePrice(await this.taxLabel.innerText()),
      total: parsePrice(await this.totalLabel.innerText()),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
