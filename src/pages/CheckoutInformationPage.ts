import { expect, type Locator, type Page } from '@playwright/test';
import type { CheckoutInfo } from '@data/checkout';
import { BasePage } from './BasePage';

/** Checkout step one: "Checkout: Your Information". */
export class CheckoutInformationPage extends BasePage {
  protected readonly path = '/checkout-step-one.html';
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    const form = page.getByRole('form', { name: 'Checkout information' });
    this.firstNameInput = form.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = form.getByRole('textbox', { name: 'Last Name' });
    this.postalCodeInput = form.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.continueButton = form.getByRole('button', { name: 'Continue' });
    this.cancelButton = form.getByRole('button', { name: 'Cancel' });
    this.errorMessage = form.getByRole('alert');
  }

  async fill(info: Partial<CheckoutInfo>): Promise<void> {
    if (info.firstName !== undefined) await this.firstNameInput.fill(info.firstName);
    if (info.lastName !== undefined) await this.lastNameInput.fill(info.lastName);
    if (info.postalCode !== undefined) await this.postalCodeInput.fill(info.postalCode);
  }

  async submit(info: Partial<CheckoutInfo>): Promise<void> {
    await this.fill(info);
    await this.continueButton.click();
  }

  async expectError(message: string): Promise<void> {
    await expect(this.errorMessage).toHaveText(message);
  }
}
