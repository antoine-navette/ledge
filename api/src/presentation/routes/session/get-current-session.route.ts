import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { sessionSchema } from '../../schemas/resources/session.schema.js';
import { userSchema } from '../../schemas/resources/user.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { SessionPresenter } from '../../presenters/session.presenter.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

type Options = {
    authenticateCommand: AuthenticateCommand;
};

export const getCurrentSessionRoute: FastifyPluginAsync<Options> = async (app, { authenticateCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'GET',
        url: '/sessions/current',
        schema: {
            tags: ['Session'],
            response: {
                200: sessionSchema.extend({ user: userSchema }),
                401: unauthorizedSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        // No use case: isAuthenticated already found the session and its user
        handler: async (request, reply) => {
            // Nothing more to say: the session is already in the log's context, set by isAuthenticated
            request.log.debug('Session read');
            return reply.status(200).send({
                ...SessionPresenter.toSchema(request.session),
                user: UserPresenter.toSchema(request.session.user),
            });
        },
    });
};
