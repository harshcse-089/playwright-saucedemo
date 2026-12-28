import { expect as baseExpect, type Locator } from '@playwright/test';
import { Header } from '@components/Header';

/**
 * Custom web-first matcher: `await expect(header.cartButton).toHaveCartCount(2)`.
 * It retries like built-in matchers because it delegates to toHaveAccessibleName.
 */
export const expect = baseExpect.extend({
  async toHaveCartCount(cartButton: Locator, count: number, options?: { timeout?: number }) {
    const expected = Header.cartLabel(count);
    let pass: boolean;
    let actual: string | undefined;
    try {
      await baseExpect(cartButton).toHaveAccessibleName(expected, options);
      pass = true;
    } catch {
      pass = false;
      actual = (await cartButton.getAttribute('aria-label')) ?? undefined;
    }
    return {
      name: 'toHaveCartCount',
      pass,
      expected,
      actual,
      message: () =>
        pass
          ? `Expected cart not to show ${count} item(s)`
          : `Expected cart to read "${expected}", but it read "${actual ?? 'unknown'}"`,
    };
  },
});
