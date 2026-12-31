import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { CompleteRegistrationCommand } from '../../../application/use-cases/registration/complete-registration.command.js';
import { SessionPresenter } from '../../presenters/session.presenter.js';
import { UserPresenter } from '../../presenters/user.presenter.js';
import { sessionSchema } from '../../schemas/resources/session.schema.js';
import { userSchema } from '../../schemas/resources/user.schema.js';
import { bearerTokenSchema } from '../../schemas/values/bearer-token.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { registrationNotFoundSchema } from '../../schemas/errors/registration-not-found.schema.js';
import { emailAlreadyInUseSchema } from '../../schemas/errors/email-already-in-use.schema.js';
import { registrationExpiredSchema } from '../../schemas/errors/registration-expired.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { unprocessableContentSchema } from '../../schemas/errors/unprocessable-content.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';

type Options = {
    completeRegistrationCommand: CompleteRegistrationCommand;
};

export const completeRegistrationRoute: FastifyPluginAsync<Options> = async (app, { completeRegistrationCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/registrations/current/complete',
        schema: {
            tags: ['Registration'],
            // Loose, unlike every other object: a request carries many headers (host, user-agent, cookie...), only the
            // ones read are declared
            headers: z.object({
                authorization: bearerTokenSchema,
            }),
            body: z.strictObject({
                password: z.string(),
            }),
            response: {
                // The session it opens, with its user, as when logging in
                201: sessionSchema.extend({ user: userSchema }),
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
            const [registration, code] = await completeRegistrationCommand.execute(
                request.headers.authorization,
                request.body.password,
                request.headers['user-agent'] ?? null,
            );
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
                if (code === 'PASSWORD_TOO_WEAK') {
                    request.log.warn({ code }, 'Unprocessable content');
                    return reply.status(422).send({ code: 'UNPROCESSABLE_CONTENT' });
                }
                return code satisfies never;
            }

            const { session } = registration;
            // Like isAuthenticated: the access log also gets it
            request.log = request.log.child({ session: { id: session.id, userId: session.user.id } });
            request.log.info({ registrationId: registration.id }, 'Registration completed');
            reply.setSessionCookie(session);
            return reply
                .status(201)
                .send({ ...SessionPresenter.toSchema(session), user: UserPresenter.toSchema(session.user) });
        },
    });
};
