import { test, expect } from '@fixtures/test';
import { products } from '@data/products';

/**
 * Network interception with page.route():
 * the app should stay usable when product images fail, and we can stub assets
 * to make tests faster and independent of a CDN.
 */
test.describe('Network resilience', () => {
  test(
    'shop still works when every image request fails',
    { tag: ['@regression', '@network'] },
    async ({ page, inventoryPage }) => {
      const blocked: string[] = [];
      await page.route(/\.(png|jpe?g|webp|svg)(\?.*)?$/, (route) => {
        blocked.push(route.request().url());
        return route.abort('failed');
      });

      await inventoryPage.goto();
      await inventoryPage.addToCart(products.backpack.name);

      await expect(inventoryPage.header.cartButton).toHaveCartCount(1);
      expect(blocked.length, 'expected image requests to be intercepted').toBeGreaterThan(0);
    },
  );

  test(
    'product images can be stubbed with a local placeholder',
    { tag: ['@regression', '@network'] },
    async ({ page, inventoryPage }) => {
      // 1x1 transparent PNG
      const pixel = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
        'base64',
      );
      let stubbed = 0;
      await page.route(/\.(jpe?g|png|webp)(\?.*)?$/, (route) => {
        stubbed++;
        return route.fulfill({ status: 200, contentType: 'image/png', body: pixel });
      });

      await inventoryPage.goto();

      expect(await inventoryPage.productNames()).toHaveLength(6);
      expect(stubbed).toBeGreaterThan(0);
    },
  );
});
