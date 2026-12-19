import z from 'zod';

export const internalServerErrorSchema = z
    .strictObject({
        code: z.literal('INTERNAL_SERVER_ERROR'),
    })
    .meta({ id: 'InternalServerError' });

export type InternalServerErrorSchema = z.output<typeof internalServerErrorSchema>;
