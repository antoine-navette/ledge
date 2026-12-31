import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import { emailSchema } from '../../schemas/values/email.schema.js';
import type { RequestRegistrationCommand } from '../../../application/use-cases/registration/request-registration.command.js';
import { localeSchema } from '../../schemas/values/locale.schema.js';
import { EMAIL_SENDING_RATE_LIMIT } from '../../constants/rate-limits.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { registrationCooldownActiveSchema } from '../../schemas/errors/registration-cooldown-active.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';

type Options = {
    requestRegistrationCommand: RequestRegistrationCommand;
};

export const requestRegistrationRoute: FastifyPluginAsync<Options> = async (app, { requestRegistrationCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/registrations',
        config: { rateLimit: EMAIL_SENDING_RATE_LIMIT },
        schema: {
            tags: ['Registration'],
            body: z.strictObject({
                email: emailSchema,
                // Only the locale, taken from the browser: the currency is the euro until changed in the profile
                locale: localeSchema,
            }),
            // The same answer whether the email already has an account or not: only the email sent differs
            response: {
                204: {},
                400: badRequestSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                429: z.union([registrationCooldownActiveSchema, tooManyRequestsSchema]),
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const [registration, code] = await requestRegistrationCommand.execute(
                request.body.email,
                request.body.locale,
            );
            if (code) {
                if (code === 'REGISTRATION_COOLDOWN_ACTIVE') {
                    request.log.warn({ code }, 'Too many requests');
                    return reply.status(429).send({ code: 'REGISTRATION_COOLDOWN_ACTIVE' });
                }
                return code satisfies never;
            }

            request.log.info({ registrationId: registration.id }, 'Registration requested');
            return reply.status(204).send();
        },
    });
};
