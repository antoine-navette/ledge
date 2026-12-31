import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import type { RequestEmailChangeCommand } from '../../../application/use-cases/email-change/request-email-change.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { EMAIL_SENDING_RATE_LIMIT } from '../../constants/rate-limits.js';
import { emailSchema } from '../../schemas/values/email.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { passwordIncorrectSchema } from '../../schemas/errors/password-incorrect.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { unprocessableContentSchema } from '../../schemas/errors/unprocessable-content.schema.js';
import { emailChangeCooldownActiveSchema } from '../../schemas/errors/email-change-cooldown-active.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';

type Options = {
    requestEmailChangeCommand: RequestEmailChangeCommand;
    authenticateCommand: AuthenticateCommand;
};

export const requestEmailChangeRoute: FastifyPluginAsync<Options> = async (
    app,
    { requestEmailChangeCommand, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/email-changes',
        // Both checks a password and sends an email: the email's limit, the tighter one, covers the password too
        config: { rateLimit: EMAIL_SENDING_RATE_LIMIT },
        schema: {
            tags: ['EmailChange'],
            body: z.strictObject({
                email: emailSchema,
                currentPassword: z.string(),
            }),
            // The same answer whether another account uses the new email or not: only the email sent differs
            response: {
                204: {},
                400: badRequestSchema,
                // UNAUTHORIZED when the session is gone, PASSWORD_INCORRECT when the current password is wrong: the
                // client tells them apart by the code, as for a password change
                401: z.union([unauthorizedSchema, passwordIncorrectSchema]),
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                422: unprocessableContentSchema,
                429: z.union([emailChangeCooldownActiveSchema, tooManyRequestsSchema]),
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            const [emailChange, code] = await requestEmailChangeCommand.execute(
                request.session.user,
                request.body.email,
                request.body.currentPassword,
            );
            if (code) {
                if (code === 'PASSWORD_INCORRECT') {
                    request.log.warn({ code }, 'Unauthorized');
                    return reply.status(401).send({ code: 'PASSWORD_INCORRECT' });
                }
                // The client already compares with the account's email before sending
                if (code === 'EMAIL_UNCHANGED') {
                    request.log.warn({ code }, 'Unprocessable content');
                    return reply.status(422).send({ code: 'UNPROCESSABLE_CONTENT' });
                }
                if (code === 'EMAIL_CHANGE_COOLDOWN_ACTIVE') {
                    request.log.warn({ code }, 'Too many requests');
                    return reply.status(429).send({ code: 'EMAIL_CHANGE_COOLDOWN_ACTIVE' });
                }
                return code satisfies never;
            }

            request.log.info({ emailChangeId: emailChange.id }, 'Email change requested');
            return reply.status(204).send();
        },
    });
};
