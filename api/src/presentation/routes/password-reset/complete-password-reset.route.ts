import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { CompletePasswordResetCommand } from '../../../application/use-cases/password-reset/complete-password-reset.command.js';
import { userSchema } from '../../schemas/resources/user.schema.js';
import { bearerTokenSchema } from '../../schemas/values/bearer-token.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { passwordResetNotFoundSchema } from '../../schemas/errors/password-reset-not-found.schema.js';
import { userNotFoundSchema } from '../../schemas/errors/user-not-found.schema.js';
import { passwordResetExpiredSchema } from '../../schemas/errors/password-reset-expired.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { unprocessableContentSchema } from '../../schemas/errors/unprocessable-content.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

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
            // Loose, unlike every other object: a request carries many headers (host, user-agent, cookie...), only the
            // ones read are declared
            headers: z.object({
                authorization: bearerTokenSchema,
            }),
            body: z.strictObject({
                password: z.string(),
            }),
            // The account with its new password. No session is opened: the user signs in afterwards, like anyone else
            response: {
                200: userSchema,
                400: badRequestSchema,
                404: z.union([passwordResetNotFoundSchema, userNotFoundSchema]),
                410: passwordResetExpiredSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                422: unprocessableContentSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const [passwordReset, code] = await completePasswordResetCommand.execute(
                request.headers.authorization,
                request.body.password,
            );
            if (code) {
                if (code === 'PASSWORD_RESET_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'PASSWORD_RESET_NOT_FOUND' });
                }
                if (code === 'USER_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'USER_NOT_FOUND' });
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

            request.log.info(
                { passwordResetId: passwordReset.id, userId: passwordReset.user.id },
                'Password reset completed',
            );
            return reply.status(200).send(UserPresenter.toSchema(passwordReset.user));
        },
    });
};
