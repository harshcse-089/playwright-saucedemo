import { test, expect } from '@fixtures/test';
import { products } from '@data/products';
import { buildCheckoutInfo } from '@data/checkout';
import { messages } from '@data/messages';
import { sumPrices } from '@utils/money';

const { backpack, fleeceJacket } = products;

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(backpack.name, fleeceJacket.name);
    await cartPage.goto();
    await cartPage.checkout();
  });

  test(
    'user can complete a purchase end to end',
    { tag: ['@smoke', '@e2e'] },
    async ({ checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage }) => {
      await test.step('enter customer details', async () => {
        await checkoutInfoPage.submit(buildCheckoutInfo());
      });

      await test.step('review the order totals', async () => {
        await checkoutOverviewPage.expectOnPage();
        await expect(checkoutOverviewPage.itemTitles).toHaveText([
          backpack.name,
          fleeceJacket.name,
        ]);

        const { itemPrices, subtotal, tax, total } = await checkoutOverviewPage.summary();
        expect(itemPrices).toEqual([backpack.price, fleeceJacket.price]);
        expect(subtotal).toBe(sumPrices([backpack.price, fleeceJacket.price]));
        expect(tax).toBeGreaterThan(0);
        expect(total).toBe(sumPrices([subtotal, tax]));
      });

      await test.step('place the order', async () => {
        await checkoutOverviewPage.finish();
        await checkoutCompletePage.expectOnPage();
        await expect(checkoutCompletePage.confirmationHeading).toHaveText(messages.orderComplete);
        await expect(checkoutCompletePage.header.cartButton).toHaveCartCount(0);
      });

      await test.step('go back to the products', async () => {
        await checkoutCompletePage.backHomeButton.click();
        await expect(checkoutCompletePage.header.pageTitle).toHaveText('Products');
      });
    },
  );

  const missingFieldCases = [
    {
      field: 'first name',
      info: buildCheckoutInfo({ firstName: '' }),
      error: messages.firstNameRequired,
    },
    {
      field: 'last name',
      info: buildCheckoutInfo({ lastName: '' }),
      error: messages.lastNameRequired,
    },
    {
      field: 'postal code',
      info: buildCheckoutInfo({ postalCode: '' }),
      error: messages.postalCodeRequired,
    },
  ];

  for (const { field, info, error } of missingFieldCases) {
    test(`requires ${field}`, { tag: ['@regression'] }, async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.submit(info);

      await checkoutInfoPage.expectError(error);
      await checkoutInfoPage.expectOnPage();
    });
  }

  test(
    'cancelling on the overview keeps the cart',
    { tag: ['@regression'] },
    async ({ checkoutInfoPage, checkoutOverviewPage, inventoryPage }) => {
      await checkoutInfoPage.submit(buildCheckoutInfo());
      await checkoutOverviewPage.cancelButton.click();

      await inventoryPage.expectOnPage();
      await expect(inventoryPage.header.cartButton).toHaveCartCount(2);
    },
  );
});
