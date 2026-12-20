import type { RateLimitOptions } from '@fastify/rate-limit';

// Per IP, each route counting apart

// Every route without a limit of its own
export const GLOBAL_RATE_LIMIT = { max: 60, timeWindow: '1 minute' } satisfies RateLimitOptions;

// The routes below replace the global limit with a tighter one. Only the routes that check a password or send an email:
// the ones behind a link's token don't need one, as a random token can't be guessed

// A password check: someone can mistype a few times in a row, and should be able to try again soon
export const PASSWORD_CHECK_RATE_LIMIT = { max: 6, timeWindow: '1 minute' } satisfies RateLimitOptions;

// An email sent to any address: the per-email cooldown protects one mailbox, this keeps one IP from writing to many
export const EMAIL_SENDING_RATE_LIMIT = { max: 6, timeWindow: '1 hour' } satisfies RateLimitOptions;
