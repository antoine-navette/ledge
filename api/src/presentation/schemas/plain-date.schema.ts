import z from 'zod';

// An ISO date, "2026-12-07", read as a Temporal.PlainDate. Zod checks the day exists (no February 30), so the
// conversion can't throw. Only the format: whether the date is allowed is the entity's rule, answered with a 422
export const plainDateSchema = z.iso.date().transform((date) => Temporal.PlainDate.from(date));
