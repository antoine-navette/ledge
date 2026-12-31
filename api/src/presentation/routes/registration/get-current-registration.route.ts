import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { GetCurrentRegistrationQuery } from '../../../application/use-cases/registration/get-current-registration.query.js';
import { registrationSchema } from '../../schemas/resources/registration.schema.js';
import { bearerTokenSchema } from '../../schemas/values/bearer-token.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { registrationNotFoundSchema } from '../../schemas/errors/registration-not-found.schema.js';
import { registrationExpiredSchema } from '../../schemas/errors/registration-expired.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { RegistrationPresenter } from '../../presenters/registration.presenter.js';

type Options = {
    getCurrentRegistrationQuery: GetCurrentRegistrationQuery;
};

export const getCurrentRegistrationRoute: FastifyPluginAsync<Options> = async (
    app,
    { getCurrentRegistrationQuery },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'GET',
        // current: the one the token designates, as /sessions/current is the one the session cookie designates
        url: '/registrations/current',
        schema: {
            tags: ['Registration'],
            // Loose, unlike every other object: a request carries many headers (host, user-agent, cookie...), only the
            // ones read are declared
            headers: z.object({
                authorization: bearerTokenSchema,
            }),
            response: {
                200: registrationSchema,
                400: badRequestSchema,
                404: registrationNotFoundSchema,
                410: registrationExpiredSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const [registration, code] = await getCurrentRegistrationQuery.execute(request.headers.authorization);
            if (code) {
                if (code === 'REGISTRATION_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'REGISTRATION_NOT_FOUND' });
                }
                if (code === 'REGISTRATION_EXPIRED') {
                    request.log.warn({ code }, 'Gone');
                    return reply.status(410).send({ code: 'REGISTRATION_EXPIRED' });
                }
                return code satisfies never;
            }

            request.log.debug({ registrationId: registration.id }, 'Registration read');
            return reply.status(200).send(RegistrationPresenter.toSchema(registration));
        },
    });
};
