import z from 'zod';

// An ISO month, "2026-12", read as a Temporal.PlainYearMonth. Strict, since Temporal alone would also take a full date
// ("2026-12-07") or a compact one ("202612")
export const plainYearMonthSchema = z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .transform((month) => Temporal.PlainYearMonth.from(month));
