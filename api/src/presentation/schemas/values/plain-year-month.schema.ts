import z from 'zod';

// An ISO month, "2026-12", as z.iso.date() is an ISO date: what the responses send. Strict, since Temporal alone would
// also take a full date ("2026-12-07") or a compact one ("202612")
export const plainYearMonthOutputSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

// The same, read as a Temporal.PlainYearMonth: what the requests receive. Built from the output, so that both keep the
// same format
export const plainYearMonthSchema = plainYearMonthOutputSchema.transform((month) =>
    Temporal.PlainYearMonth.from(month),
);
