import { env } from '@config/env';

/** Public demo accounts listed on the Sauce Demo login page. */
export const users = {
  standard: { username: env.standardUser, password: env.password },
  lockedOut: { username: env.lockedOutUser, password: env.password },
} as const;

export type User = { username: string; password: string };
