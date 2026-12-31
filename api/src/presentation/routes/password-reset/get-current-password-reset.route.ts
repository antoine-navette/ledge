import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { GetCurrentPasswordResetQuery } from '../../../application/use-cases/password-reset/get-current-password-reset.query.js';
import { passwordResetSchema } from '../../schemas/resources/password-reset.schema.js';
import { bearerTokenSchema } from '../../schemas/values/bearer-token.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { passwordResetNotFoundSchema } from '../../schemas/errors/password-reset-not-found.schema.js';
import { passwordResetExpiredSchema } from '../../schemas/errors/password-reset-expired.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { PasswordResetPresenter } from '../../presenters/password-reset.presenter.js';

type Options = {
    getCurrentPasswordResetQuery: GetCurrentPasswordResetQuery;
};

export const getCurrentPasswordResetRoute: FastifyPluginAsync<Options> = async (
    app,
    { getCurrentPasswordResetQuery },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'GET',
        // current: the one the token designates, as /sessions/current is the one the session cookie designates
        url: '/password-resets/current',
        schema: {
            tags: ['PasswordReset'],
            // Loose, unlike every other object: a request carries many headers (host, user-agent, cookie...), only the
            // ones read are declared
            headers: z.object({
                authorization: bearerTokenSchema,
            }),
            response: {
                200: passwordResetSchema,
                400: badRequestSchema,
                404: passwordResetNotFoundSchema,
                410: passwordResetExpiredSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const [passwordReset, code] = await getCurrentPasswordResetQuery.execute(request.headers.authorization);
            if (code) {
                if (code === 'PASSWORD_RESET_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'PASSWORD_RESET_NOT_FOUND' });
                }
                if (code === 'PASSWORD_RESET_EXPIRED') {
                    request.log.warn({ code }, 'Gone');
                    return reply.status(410).send({ code: 'PASSWORD_RESET_EXPIRED' });
                }
                return code satisfies never;
            }

            request.log.debug({ passwordResetId: passwordReset.id }, 'Password reset read');
            return reply.status(200).send(PasswordResetPresenter.toSchema(passwordReset));
        },
    });
};
