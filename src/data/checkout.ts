export type CheckoutInfo = { firstName: string; lastName: string; postalCode: string };

/**
 * Test-data builder: sensible defaults, override only what a test cares about.
 * A unique suffix keeps parallel runs from looking identical in traces.
 */
export function buildCheckoutInfo(overrides: Partial<CheckoutInfo> = {}): CheckoutInfo {
  const suffix = Math.random().toString(36).slice(2, 7);
  return {
    firstName: `Test${suffix}`,
    lastName: 'Automation',
    postalCode: '560001',
    ...overrides,
  };
}
