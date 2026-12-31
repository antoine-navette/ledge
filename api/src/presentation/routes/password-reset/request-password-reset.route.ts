import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import { emailSchema } from '../../schemas/values/email.schema.js';
import type { RequestPasswordResetCommand } from '../../../application/use-cases/password-reset/request-password-reset.command.js';
import { localeSchema } from '../../schemas/values/locale.schema.js';
import { EMAIL_SENDING_RATE_LIMIT } from '../../constants/rate-limits.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { passwordResetCooldownActiveSchema } from '../../schemas/errors/password-reset-cooldown-active.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';

type Options = {
    requestPasswordResetCommand: RequestPasswordResetCommand;
};

export const requestPasswordResetRoute: FastifyPluginAsync<Options> = async (app, { requestPasswordResetCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/password-resets',
        config: { rateLimit: EMAIL_SENDING_RATE_LIMIT },
        schema: {
            tags: ['PasswordReset'],
            body: z.strictObject({
                email: emailSchema,
                // The browser's, for the email sent when no account uses the address
                locale: localeSchema,
            }),
            // The same answer whether the email has an account or not: only the email sent differs
            response: {
                204: {},
                400: badRequestSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                429: z.union([passwordResetCooldownActiveSchema, tooManyRequestsSchema]),
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const [passwordReset, code] = await requestPasswordResetCommand.execute(
                request.body.email,
                request.body.locale,
            );
            if (code) {
                if (code === 'PASSWORD_RESET_COOLDOWN_ACTIVE') {
                    request.log.warn({ code }, 'Too many requests');
                    return reply.status(429).send({ code: 'PASSWORD_RESET_COOLDOWN_ACTIVE' });
                }
                return code satisfies never;
            }

            request.log.info({ passwordResetId: passwordReset.id }, 'Password reset requested');
            return reply.status(204).send();
        },
    });
};
