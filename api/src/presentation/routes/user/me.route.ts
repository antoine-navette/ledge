import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import type { AuthenticateCommand } from '../../../application/use-cases/auth/authenticate.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { userSchema } from '../../schemas/resources/user.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

type Options = {
    authenticateCommand: AuthenticateCommand;
};

export const meRoute: FastifyPluginAsync<Options> = async (app, { authenticateCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'GET',
        url: '/users/me',
        schema: {
            tags: ['User'],
            response: {
                200: userSchema,
                401: unauthorizedSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            return reply.status(200).send(UserPresenter.toSchema(request.session.user));
        },
    });
};
