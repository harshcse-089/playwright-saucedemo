import 'dotenv/config';

/**
 * Single place that reads environment variables.
 * Tests never touch process.env directly, so switching environments
 * (local, staging, CI) is a .env or CI-secret change only.
 */
function read(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : fallback;
}

export const env = {
  baseURL: read('BASE_URL', 'https://www.saucedemo.com'),
  standardUser: read('STANDARD_USER', 'standard_user'),
  lockedOutUser: read('LOCKED_OUT_USER', 'locked_out_user'),
  password: read('DEMO_PASSWORD', 'secret_sauce'),
  a11yStrict: read('A11Y_STRICT', 'false') === 'true',
  isCI: !!process.env.CI,
} as const;
