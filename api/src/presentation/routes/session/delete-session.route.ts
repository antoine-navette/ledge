import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { DeleteSessionCommand } from '../../../application/use-cases/session/delete-session.command.js';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import type { Session } from '../../../domain/entities/session.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { forbiddenSchema } from '../../schemas/errors/forbidden.schema.js';
import { sessionNotFoundSchema } from '../../schemas/errors/session-not-found.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';

type Options = {
    deleteSessionCommand: DeleteSessionCommand;
    authenticateCommand: AuthenticateCommand;
};

export const deleteSessionRoute: FastifyPluginAsync<Options> = async (
    app,
    { deleteSessionCommand, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'DELETE',
        url: '/sessions/:id',
        schema: {
            tags: ['Session'],
            params: z.strictObject({
                id: z.string(),
            }),
            response: {
                204: {},
                400: badRequestSchema,
                401: unauthorizedSchema,
                403: forbiddenSchema,
                404: sessionNotFoundSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            const [session, code] = await deleteSessionCommand.execute(
                request.params.id as Session['id'],
                request.session.userId,
            );
            if (code) {
                if (code === 'SESSION_NOT_OWNED') {
                    request.log.warn({ code }, 'Forbidden');
                    return reply.status(403).send({ code: 'FORBIDDEN' });
                }
                if (code === 'SESSION_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'SESSION_NOT_FOUND' });
                }
                return code satisfies never;
            }

            // Not sessionId: the access log already has it, for the session that asked
            request.log.info({ deletedSessionId: session.id }, 'Session deleted');
            return reply.status(204).send();
        },
    });
};
