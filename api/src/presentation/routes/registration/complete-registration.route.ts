import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { CompleteRegistrationCommand } from '../../../application/use-cases/registration/complete-registration.command.js';
import { UserPresenter } from '../../presenters/user.presenter.js';
import { userSchema } from '../../schemas/user.schema.js';
import { badRequestSchema } from '../../schemas/bad-request.schema.js';
import { registrationNotFoundSchema } from '../../schemas/registration-not-found.schema.js';
import { emailAlreadyInUseSchema } from '../../schemas/email-already-in-use.schema.js';
import { registrationExpiredSchema } from '../../schemas/registration-expired.schema.js';
import { payloadTooLargeSchema } from '../../schemas/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/unsupported-media-type.schema.js';
import { unprocessableContentSchema } from '../../schemas/unprocessable-content.schema.js';
import { tooManyRequestsSchema } from '../../schemas/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/internal-server-error.schema.js';

type Options = {
    completeRegistrationCommand: CompleteRegistrationCommand;
};

export const completeRegistrationRoute: FastifyPluginAsync<Options> = async (app, { completeRegistrationCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/registrations/complete',
        schema: {
            tags: ['Registration'],
            // The token in the body rather than in the URL, which the logs keep
            body: z.object({
                token: z.string(),
                password: z.string(),
            }),
            response: {
                201: userSchema,
                400: badRequestSchema,
                404: registrationNotFoundSchema,
                409: emailAlreadyInUseSchema,
                410: registrationExpiredSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                422: unprocessableContentSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const { token, password } = request.body;

            const [session, code] = await completeRegistrationCommand.execute(token, password);
            if (code) {
                if (code === 'REGISTRATION_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'REGISTRATION_NOT_FOUND' });
                }
                if (code === 'EMAIL_ALREADY_IN_USE') {
                    request.log.warn({ code }, 'Conflict');
                    return reply.status(409).send({ code: 'EMAIL_ALREADY_IN_USE' });
                }
                if (code === 'REGISTRATION_EXPIRED') {
                    request.log.warn({ code }, 'Gone');
                    return reply.status(410).send({ code: 'REGISTRATION_EXPIRED' });
                }
                if (code === 'EMAIL_INVALID' || code === 'PASSWORD_TOO_WEAK') {
                    request.log.warn({ code }, 'Unprocessable content');
                    return reply.status(422).send({ code: 'UNPROCESSABLE_CONTENT' });
                }
                return code satisfies never;
            }

            // Like isAuthenticated: the access log also gets them
            request.log = request.log.child({ sessionId: session.id, userId: session.user.id });
            request.log.info('Registration completed');
            reply.setSessionCookie(session);
            return reply.status(201).send(UserPresenter.toSchema(session.user));
        },
    });
};
