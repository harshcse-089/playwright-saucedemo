import type { Locator, Page } from '@playwright/test';

/**
 * Component object for the header that every signed-in page shares.
 * Pages compose it instead of inheriting it, so it is written once.
 */
export class Header {
  readonly menuButton: Locator;
  readonly cartButton: Locator;
  readonly logoutLink: Locator;
  readonly resetAppStateLink: Locator;
  readonly allItemsLink: Locator;
  /** The page heading under the logo, e.g. "Products" or "Your Cart". */
  readonly pageTitle: Locator;

  constructor(page: Page) {
    const banner = page.getByRole('banner');
    this.menuButton = banner.getByRole('button', { name: 'Open Menu' });
    this.cartButton = banner.getByRole('button', { name: /^Cart,/ });
    this.logoutLink = page.getByRole('button', { name: 'Logout' });
    this.resetAppStateLink = page.getByRole('button', { name: 'Reset App State' });
    this.allItemsLink = page.getByRole('button', { name: 'All Items' });
    this.pageTitle = banner.getByText(
      /^(Products|Your Cart|Checkout: Your Information|Checkout: Overview|Checkout: Complete!)$/,
    );
  }

  /** The cart button announces its count, e.g. "Cart, 2 items" or "Cart, empty". */
  static cartLabel(count: number): string {
    return count === 0 ? 'Cart, empty' : `Cart, ${count} items`;
  }

  async openCart(): Promise<void> {
    await this.cartButton.click();
  }

  async logout(): Promise<void> {
    await this.menuButton.click();
    await this.logoutLink.click();
  }

  async resetAppState(): Promise<void> {
    await this.menuButton.click();
    await this.resetAppStateLink.click();
  }
}
