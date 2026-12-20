import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import type { DeleteOtherSessionsCommand } from '../../../application/use-cases/session/delete-other-sessions.command.js';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';

type Options = {
    deleteOtherSessionsCommand: DeleteOtherSessionsCommand;
    authenticateCommand: AuthenticateCommand;
};

export const deleteOtherSessionsRoute: FastifyPluginAsync<Options> = async (
    app,
    { deleteOtherSessionsCommand, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'DELETE',
        // Static: found before /sessions/:id, which would otherwise take "others" for an ID
        url: '/sessions/others',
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
            const sessions = await deleteOtherSessionsCommand.execute(request.session);

            request.log.info({ count: sessions.length }, 'Other sessions deleted');
            return reply.status(204).send();
        },
    });
};
