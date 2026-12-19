import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { CompletePasswordResetCommand } from '../../../application/use-cases/password-reset/complete-password-reset.command.js';
import { badRequestSchema } from '../../schemas/bad-request.schema.js';
import { passwordResetNotFoundSchema } from '../../schemas/password-reset-not-found.schema.js';
import { passwordResetExpiredSchema } from '../../schemas/password-reset-expired.schema.js';
import { payloadTooLargeSchema } from '../../schemas/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/unsupported-media-type.schema.js';
import { unprocessableContentSchema } from '../../schemas/unprocessable-content.schema.js';
import { tooManyRequestsSchema } from '../../schemas/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/internal-server-error.schema.js';

type Options = {
    completePasswordResetCommand: CompletePasswordResetCommand;
};

export const completePasswordResetRoute: FastifyPluginAsync<Options> = async (
    app,
    { completePasswordResetCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/password-resets/current/complete',
        schema: {
            tags: ['PasswordReset'],
            // The link's token is a credential: in the Authorization header, which no log keeps, never in the URL (the
            // access logs keep it) nor in the body. Only the shape is checked here, the token itself by the use case
            headers: z.object({
                authorization: z.string().startsWith('Bearer '),
            }),
            body: z.object({
                password: z.string(),
            }),
            // No session is opened: the user signs in afterwards, like anyone else
            response: {
                204: {},
                400: badRequestSchema,
                404: passwordResetNotFoundSchema,
                410: passwordResetExpiredSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                422: unprocessableContentSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const [user, code] = await completePasswordResetCommand.execute(
                request.headers.authorization.slice('Bearer '.length),
                request.body.password,
            );
            if (code) {
                if (code === 'PASSWORD_RESET_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'PASSWORD_RESET_NOT_FOUND' });
                }
                if (code === 'PASSWORD_RESET_EXPIRED') {
                    request.log.warn({ code }, 'Gone');
                    return reply.status(410).send({ code: 'PASSWORD_RESET_EXPIRED' });
                }
                if (code === 'PASSWORD_TOO_WEAK') {
                    request.log.warn({ code }, 'Unprocessable content');
                    return reply.status(422).send({ code: 'UNPROCESSABLE_CONTENT' });
                }
                return code satisfies never;
            }

            request.log.info({ userId: user.id }, 'Password reset completed');
            return reply.status(204).send();
        },
    });
};
