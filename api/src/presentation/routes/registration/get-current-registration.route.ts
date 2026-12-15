import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { GetCurrentRegistrationQuery } from '../../../application/use-cases/registration/get-current-registration.query.js';
import { registrationSchema } from '../../schemas/registration.schema.js';
import { badRequestSchema } from '../../schemas/bad-request.schema.js';
import { registrationNotFoundSchema } from '../../schemas/registration-not-found.schema.js';
import { registrationExpiredSchema } from '../../schemas/registration-expired.schema.js';
import { tooManyRequestsSchema } from '../../schemas/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/internal-server-error.schema.js';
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
        // current: the one the token designates, as /users/me is the one the session cookie designates
        url: '/registrations/current',
        schema: {
            tags: ['Registration'],
            // The link's token is a credential: in the Authorization header, which no log keeps, never in the URL (the
            // access logs keep it) nor in the body. Only the shape is checked here, the token itself by the use case
            headers: z.object({
                authorization: z.string().startsWith('Bearer '),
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
            const [registration, code] = await getCurrentRegistrationQuery.execute(
                request.headers.authorization.slice('Bearer '.length),
            );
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

            return reply.status(200).send(RegistrationPresenter.toSchema(registration));
        },
    });
};
