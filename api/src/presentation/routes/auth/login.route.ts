import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import { emailSchema } from '../../schemas/email.schema.js';
import type { LoginCommand } from '../../../application/use-cases/auth/login.command.js';
import { userSchema } from '../../schemas/user.schema.js';
import { credentialsInvalidSchema } from '../../schemas/credentials-invalid.schema.js';
import { badRequestSchema } from '../../schemas/bad-request.schema.js';
import { payloadTooLargeSchema } from '../../schemas/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/internal-server-error.schema.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

type Options = {
    loginCommand: LoginCommand;
};

export const loginRoute: FastifyPluginAsync<Options> = async (app, { loginCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/auth/login',
        schema: {
            tags: ['Auth'],
            body: z.object({
                email: emailSchema,
                password: z.string(),
            }),
            response: {
                200: userSchema,
                400: badRequestSchema,
                401: credentialsInvalidSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const { email, password } = request.body;

            const [session, code] = await loginCommand.execute(email, password);
            if (code) {
                if (code === 'USER_NOT_FOUND' || code === 'PASSWORD_WRONG') {
                    request.log.warn({ code }, 'Unauthorized');
                    return reply.status(401).send({ code: 'CREDENTIALS_INVALID' });
                }
                return code satisfies never;
            }

            // Like isAuthenticated: the access log also gets them
            request.log = request.log.child({ sessionId: session.id, userId: session.user.id });
            request.log.info('User logged in');
            reply.setSessionCookie(session);
            return reply.status(200).send(UserPresenter.toSchema(session.user));
        },
    });
};
