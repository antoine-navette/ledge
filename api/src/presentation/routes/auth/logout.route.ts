import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import type { AuthenticateCommand } from '../../../application/use-cases/auth/authenticate.command.js';
import type { LogoutCommand } from '../../../application/use-cases/auth/logout.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { unauthorizedSchema } from '../../schemas/unauthorized.schema.js';
import { badRequestSchema } from '../../schemas/bad-request.schema.js';
import { payloadTooLargeSchema } from '../../schemas/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/internal-server-error.schema.js';

type Options = {
    authenticateCommand: AuthenticateCommand;
    logoutCommand: LogoutCommand;
};

export const logoutRoute: FastifyPluginAsync<Options> = async (app, { authenticateCommand, logoutCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/auth/logout',
        schema: {
            tags: ['Auth'],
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
