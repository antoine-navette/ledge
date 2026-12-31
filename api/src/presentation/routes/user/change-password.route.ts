import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import type { ChangePasswordCommand } from '../../../application/use-cases/user/change-password.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { PASSWORD_CHECK_RATE_LIMIT } from '../../constants/rate-limits.js';
import { userSchema } from '../../schemas/resources/user.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { passwordIncorrectSchema } from '../../schemas/errors/password-incorrect.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { unprocessableContentSchema } from '../../schemas/errors/unprocessable-content.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

type Options = {
    changePasswordCommand: ChangePasswordCommand;
    authenticateCommand: AuthenticateCommand;
};

export const changePasswordRoute: FastifyPluginAsync<Options> = async (
    app,
    { changePasswordCommand, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'PUT',
        url: '/users/me/password',
        config: { rateLimit: PASSWORD_CHECK_RATE_LIMIT },
        schema: {
            tags: ['User'],
            body: z.strictObject({
                currentPassword: z.string(),
                newPassword: z.string(),
            }),
            response: {
                200: userSchema,
                400: badRequestSchema,
                // UNAUTHORIZED when the session is gone, PASSWORD_INCORRECT when the current password is wrong: the
                // client tells them apart by the code, as for a login
                401: z.union([unauthorizedSchema, passwordIncorrectSchema]),
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                422: unprocessableContentSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            const [user, code] = await changePasswordCommand.execute(
                request.session,
                request.body.currentPassword,
                request.body.newPassword,
            );
            if (code) {
                if (code === 'PASSWORD_INCORRECT') {
                    request.log.warn({ code }, 'Unauthorized');
                    return reply.status(401).send({ code: 'PASSWORD_INCORRECT' });
                }
                if (code === 'PASSWORD_TOO_WEAK') {
                    request.log.warn({ code }, 'Unprocessable content');
                    return reply.status(422).send({ code: 'UNPROCESSABLE_CONTENT' });
                }
                return code satisfies never;
            }

            request.log.info('Password changed');
            return reply.status(200).send(UserPresenter.toSchema(user));
        },
    });
};
