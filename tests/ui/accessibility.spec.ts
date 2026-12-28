import AxeBuilder from '@axe-core/playwright';
import { test, expect, signedOut } from '@fixtures/test';
import { env } from '@config/env';
import type { Page, TestInfo } from '@playwright/test';

/**
 * Accessibility audit with axe-core (WCAG 2.1 A and AA rules).
 * By default the full results are attached to the HTML report and the test
 * only fails if the scan itself breaks. Set A11Y_STRICT=true to fail on
 * serious or critical violations, which is how you would gate a real release.
 */
async function audit(page: Page, testInfo: TestInfo, name: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  await testInfo.attach(`axe-${name}.json`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const blocking = results.violations.filter((v) =>
    ['serious', 'critical'].includes(v.impact ?? ''),
  );
  testInfo.annotations.push({
    type: 'a11y',
    description: `${results.violations.length} violation(s), ${blocking.length} serious or critical`,
  });
  return { results, blocking };
}

test.describe('Accessibility', { tag: ['@a11y', '@regression'] }, () => {
  test.describe('signed out', () => {
    test.use(signedOut);

    test('login page', async ({ page, loginPage }, testInfo) => {
      await loginPage.goto();
      const { results, blocking } = await audit(page, testInfo, 'login');

      expect(results.passes.length).toBeGreaterThan(0);
      expect.soft(env.a11yStrict ? blocking.map((v) => v.id) : []).toEqual([]);
    });
  });

  test('inventory page', async ({ page, inventoryPage }, testInfo) => {
    await inventoryPage.goto();
    const { results, blocking } = await audit(page, testInfo, 'inventory');

    expect(results.passes.length).toBeGreaterThan(0);
    expect.soft(env.a11yStrict ? blocking.map((v) => v.id) : []).toEqual([]);
  });
});
