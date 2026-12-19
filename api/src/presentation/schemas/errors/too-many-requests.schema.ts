import z from 'zod';

export const tooManyRequestsSchema = z
    .strictObject({
        code: z.literal('TOO_MANY_REQUESTS'),
    })
    .meta({ id: 'TooManyRequests' });

export type TooManyRequestsSchema = z.output<typeof tooManyRequestsSchema>;
