import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { RegisterCommand } from '../../../application/use-cases/auth/register.command.js';
import { userSchema } from '../../schemas/user.schema.js';
import { userPreferencesSchema } from '../../schemas/user-preferences.schema.js';
import { emailAlreadyInUseSchema } from '../../schemas/email-already-in-use.schema.js';
import { badRequestSchema } from '../../schemas/bad-request.schema.js';
import { payloadTooLargeSchema } from '../../schemas/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/internal-server-error.schema.js';
import { unprocessableContentSchema } from '../../schemas/unprocessable-content.schema.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

type Options = {
    registerCommand: RegisterCommand;
};

export const registerRoute: FastifyPluginAsync<Options> = async (app, { registerCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/auth/register',
        schema: {
            tags: ['Auth'],
            body: z.object({
                email: z.string(),
                password: z.string(),
                // Only the locale, taken from the browser: the currency is the euro until changed in the profile
                locale: userPreferencesSchema.shape.locale,
            }),
            response: {
                201: userSchema,
                400: badRequestSchema,
                409: emailAlreadyInUseSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                422: unprocessableContentSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const { email, password, locale } = request.body;

            const [session, code] = await registerCommand.execute(email, password, locale);
            if (code) {
                if (code === 'EMAIL_ALREADY_IN_USE') {
                    request.log.warn({ code }, 'Conflict');
                    return reply.status(409).send({ code: 'EMAIL_ALREADY_IN_USE' });
                }
                if (code === 'EMAIL_INVALID' || code === 'PASSWORD_TOO_WEAK') {
                    request.log.warn({ code }, 'Unprocessable content');
                    return reply.status(422).send({ code: 'UNPROCESSABLE_CONTENT' });
                }
                return code satisfies never;
            }

            // Like isAuthenticated: the access log also gets them
            request.log = request.log.child({ sessionId: session.id, userId: session.user.id });
            request.log.info('User registered');
            reply.setSessionCookie(session);
            return reply.status(201).send(UserPresenter.toSchema(session.user));
        },
    });
};
