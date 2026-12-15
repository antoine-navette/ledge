import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { RequestRegistrationCommand } from '../../../application/use-cases/registration/request-registration.command.js';
import { userPreferencesSchema } from '../../schemas/user-preferences.schema.js';
import { badRequestSchema } from '../../schemas/bad-request.schema.js';
import { payloadTooLargeSchema } from '../../schemas/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/unsupported-media-type.schema.js';
import { unprocessableContentSchema } from '../../schemas/unprocessable-content.schema.js';
import { registrationCooldownActiveSchema } from '../../schemas/registration-cooldown-active.schema.js';
import { tooManyRequestsSchema } from '../../schemas/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/internal-server-error.schema.js';

type Options = {
    requestRegistrationCommand: RequestRegistrationCommand;
};

export const requestRegistrationRoute: FastifyPluginAsync<Options> = async (app, { requestRegistrationCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/registrations',
        schema: {
            tags: ['Registration'],
            body: z.object({
                email: z.string(),
                // Only the locale, taken from the browser: the currency is the euro until changed in the profile
                locale: userPreferencesSchema.shape.locale,
            }),
            // The same answer whether the email already has an account or not: only the email sent differs
            response: {
                204: {},
                400: badRequestSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                422: unprocessableContentSchema,
                429: z.union([registrationCooldownActiveSchema, tooManyRequestsSchema]),
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const { email, locale } = request.body;

            const code = await requestRegistrationCommand.execute(email, locale);
            if (code) {
                if (code === 'EMAIL_INVALID') {
                    request.log.warn({ code }, 'Unprocessable content');
                    return reply.status(422).send({ code: 'UNPROCESSABLE_CONTENT' });
                }
                if (code === 'REGISTRATION_COOLDOWN_ACTIVE') {
                    request.log.warn({ code }, 'Too many requests');
                    return reply.status(429).send({ code: 'REGISTRATION_COOLDOWN_ACTIVE' });
                }
                return code satisfies never;
            }

            request.log.info('Registration requested');
            return reply.status(204).send();
        },
    });
};
