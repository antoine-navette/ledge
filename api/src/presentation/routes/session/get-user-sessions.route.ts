import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { GetUserSessionsQuery } from '../../../application/use-cases/session/get-user-sessions.query.js';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { sessionSchema } from '../../schemas/resources/session.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { SessionPresenter } from '../../presenters/session.presenter.js';

type Options = {
    getUserSessionsQuery: GetUserSessionsQuery;
    authenticateCommand: AuthenticateCommand;
};

export const getUserSessionsRoute: FastifyPluginAsync<Options> = async (
    app,
    { getUserSessionsQuery, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'GET',
        url: '/sessions',
        schema: {
            tags: ['Session'],
            // Without their user: the same for all, the one signed in
            response: {
                200: z.array(sessionSchema),
                401: unauthorizedSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            const sessions = await getUserSessionsQuery.execute(request.session.userId);

            request.log.debug({ count: sessions.length }, 'Sessions read');
            return reply.status(200).send(sessions.map(SessionPresenter.toSchema));
        },
    });
};
