import { test, expect } from '@fixtures/test';
import { products } from '@data/products';

const { backpack, bikeLight, onesie } = products;

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('cart starts empty', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    await expect(inventoryPage.header.cartButton).toHaveCartCount(0);
  });

  test('adding items updates the cart badge', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(backpack.name);
    await expect(inventoryPage.header.cartButton).toHaveCartCount(1);

    await inventoryPage.addToCart(bikeLight.name, onesie.name);
    await expect(inventoryPage.header.cartButton).toHaveCartCount(3);
  });

  test(
    'removing an item from the inventory updates the badge',
    { tag: ['@regression'] },
    async ({ inventoryPage }) => {
      await inventoryPage.addToCart(backpack.name, bikeLight.name);
      await inventoryPage.removeFromCart(backpack.name);

      await expect(inventoryPage.header.cartButton).toHaveCartCount(1);
      await expect(inventoryPage.addToCartButton(backpack.name)).toBeVisible();
    },
  );

  test(
    'cart page lists the added items',
    { tag: ['@regression'] },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.addToCart(backpack.name, onesie.name);
      await inventoryPage.header.openCart();

      await cartPage.expectOnPage();
      await expect(cartPage.header.pageTitle).toHaveText('Your Cart');
      await cartPage.expectItems([backpack.name, onesie.name]);
    },
  );

  test(
    'item can be removed on the cart page',
    { tag: ['@regression'] },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.addToCart(backpack.name, onesie.name);
      await cartPage.goto();

      await cartPage.remove(backpack.name);

      await cartPage.expectItems([onesie.name]);
      await expect(cartPage.header.cartButton).toHaveCartCount(1);
    },
  );

  test('cart survives a page reload', { tag: ['@regression'] }, async ({ page, inventoryPage }) => {
    await inventoryPage.addToCart(bikeLight.name);
    await page.reload();

    await expect(inventoryPage.header.cartButton).toHaveCartCount(1);
    await expect(inventoryPage.removeButton(bikeLight.name)).toBeVisible();
  });

  test('Reset App State empties the cart', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(backpack.name, bikeLight.name);
    await inventoryPage.header.resetAppState();

    await expect(inventoryPage.header.cartButton).toHaveCartCount(0);
  });

  test(
    'Continue Shopping returns to the inventory',
    { tag: ['@regression'] },
    async ({ cartPage, inventoryPage }) => {
      await cartPage.goto();
      await cartPage.continueShoppingButton.click();

      await inventoryPage.expectOnPage();
    },
  );
});
