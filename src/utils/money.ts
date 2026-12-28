/** "$29.99" or "Item total: $29.99" -> 29.99 */
export function parsePrice(text: string): number {
  const match = text.match(/\$(\d+(?:\.\d{1,2})?)/);
  if (!match) throw new Error(`No price found in "${text}"`);
  return Number(match[1]);
}

/** Sum money values without floating-point drift (works in cents). */
export function sumPrices(prices: number[]): number {
  return prices.reduce((cents, p) => cents + Math.round(p * 100), 0) / 100;
}
