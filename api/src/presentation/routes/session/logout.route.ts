import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import type { LogoutCommand } from '../../../application/use-cases/session/logout.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';

type Options = {
    authenticateCommand: AuthenticateCommand;
    logoutCommand: LogoutCommand;
};

export const logoutRoute: FastifyPluginAsync<Options> = async (app, { authenticateCommand, logoutCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'DELETE',
        url: '/sessions/current',
        schema: {
            tags: ['Session'],
            response: {
                204: {},
                400: badRequestSchema,
                401: unauthorizedSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            await logoutCommand.execute(request.session);

            request.log.info('User logged out');
            reply.clearSessionCookie();
            return reply.status(204).send();
        },
    });
};
