import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { GetCurrentEmailChangeQuery } from '../../../application/use-cases/email-change/get-current-email-change.query.js';
import { emailChangeSchema } from '../../schemas/resources/email-change.schema.js';
import { bearerTokenSchema } from '../../schemas/values/bearer-token.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { emailChangeNotFoundSchema } from '../../schemas/errors/email-change-not-found.schema.js';
import { emailChangeExpiredSchema } from '../../schemas/errors/email-change-expired.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { EmailChangePresenter } from '../../presenters/email-change.presenter.js';

type Options = {
    getCurrentEmailChangeQuery: GetCurrentEmailChangeQuery;
};

export const getCurrentEmailChangeRoute: FastifyPluginAsync<Options> = async (app, { getCurrentEmailChangeQuery }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'GET',
        // current: the one the token designates, as /sessions/current is the one the session cookie designates
        url: '/email-changes/current',
        schema: {
            tags: ['EmailChange'],
            // Loose, unlike every other object: a request carries many headers (host, user-agent, cookie...), only the
            // ones read are declared
            headers: z.object({
                authorization: bearerTokenSchema,
            }),
            response: {
                200: emailChangeSchema,
                400: badRequestSchema,
                404: emailChangeNotFoundSchema,
                410: emailChangeExpiredSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const [emailChange, code] = await getCurrentEmailChangeQuery.execute(request.headers.authorization);
            if (code) {
                if (code === 'EMAIL_CHANGE_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'EMAIL_CHANGE_NOT_FOUND' });
                }
                if (code === 'EMAIL_CHANGE_EXPIRED') {
                    request.log.warn({ code }, 'Gone');
                    return reply.status(410).send({ code: 'EMAIL_CHANGE_EXPIRED' });
                }
                return code satisfies never;
            }

            request.log.debug({ emailChangeId: emailChange.id }, 'Email change read');
            return reply.status(200).send(EmailChangePresenter.toSchema(emailChange));
        },
    });
};
