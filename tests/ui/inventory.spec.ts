import { test, expect } from '@fixtures/test';
import { allProducts } from '@data/products';
import type { SortOption } from '@pages/index';
import { isSortedAsc, isSortedDesc } from '@utils/sorting';

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('lists every product with its price', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    const names = await inventoryPage.productNames();
    const prices = await inventoryPage.productPrices();

    expect(names).toHaveLength(allProducts.length);
    expect(new Set(names)).toEqual(new Set(allProducts.map((p) => p.name)));
    expect(prices).toHaveLength(allProducts.length);
  });

  test(
    'defaults to sorting by name A to Z',
    { tag: ['@regression'] },
    async ({ inventoryPage }) => {
      await expect(inventoryPage.sortDropdown.locator('option:checked')).toHaveText(
        'Name (A to Z)',
      );
      expect(isSortedAsc(await inventoryPage.productNames())).toBe(true);
    },
  );

  // Each sort option maps to a check, so adding an option is one line.
  const sortCases: {
    option: SortOption;
    check: (p: { names: string[]; prices: number[] }) => boolean;
  }[] = [
    { option: 'Name (A to Z)', check: ({ names }) => isSortedAsc(names) },
    { option: 'Name (Z to A)', check: ({ names }) => isSortedDesc(names) },
    { option: 'Price (low to high)', check: ({ prices }) => isSortedAsc(prices) },
    { option: 'Price (high to low)', check: ({ prices }) => isSortedDesc(prices) },
  ];

  for (const { option, check } of sortCases) {
    test(`sorts by ${option}`, { tag: ['@regression'] }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      const result = {
        names: await inventoryPage.productNames(),
        prices: await inventoryPage.productPrices(),
      };
      expect(check(result), `products not sorted by ${option}: ${JSON.stringify(result)}`).toBe(
        true,
      );
    });
  }
});
