import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import { emailSchema } from '../../schemas/values/email.schema.js';
import type { LoginCommand } from '../../../application/use-cases/session/login.command.js';
import { sessionSchema } from '../../schemas/resources/session.schema.js';
import { userSchema } from '../../schemas/resources/user.schema.js';
import { credentialsInvalidSchema } from '../../schemas/errors/credentials-invalid.schema.js';
import { PASSWORD_CHECK_RATE_LIMIT } from '../../constants/rate-limits.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { SessionPresenter } from '../../presenters/session.presenter.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

type Options = {
    loginCommand: LoginCommand;
};

export const loginRoute: FastifyPluginAsync<Options> = async (app, { loginCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/sessions',
        config: { rateLimit: PASSWORD_CHECK_RATE_LIMIT },
        schema: {
            tags: ['Session'],
            body: z.strictObject({
                email: emailSchema,
                password: z.string(),
                // Required: the client always says, the server doesn't guess
                remember: z.boolean(),
            }),
            response: {
                // With its user: the client then knows who is signed in without asking
                201: sessionSchema.extend({ user: userSchema }),
                400: badRequestSchema,
                401: credentialsInvalidSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const [session, code] = await loginCommand.execute(
                request.body.email,
                request.body.password,
                request.body.remember,
                request.headers['user-agent'] ?? null,
            );
            if (code) {
                if (code === 'USER_NOT_FOUND' || code === 'PASSWORD_WRONG') {
                    request.log.warn({ code }, 'Unauthorized');
                    return reply.status(401).send({ code: 'CREDENTIALS_INVALID' });
                }
                return code satisfies never;
            }

            // Like isAuthenticated: the access log also gets it
            request.log = request.log.child({ session: { id: session.id, userId: session.user.id } });
            request.log.info('User logged in');
            reply.setSessionCookie(session);
            return reply
                .status(201)
                .send({ ...SessionPresenter.toSchema(session), user: UserPresenter.toSchema(session.user) });
        },
    });
};
