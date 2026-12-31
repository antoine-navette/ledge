import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { CompleteEmailChangeCommand } from '../../../application/use-cases/email-change/complete-email-change.command.js';
import { userSchema } from '../../schemas/resources/user.schema.js';
import { bearerTokenSchema } from '../../schemas/values/bearer-token.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { emailChangeNotFoundSchema } from '../../schemas/errors/email-change-not-found.schema.js';
import { userNotFoundSchema } from '../../schemas/errors/user-not-found.schema.js';
import { emailAlreadyInUseSchema } from '../../schemas/errors/email-already-in-use.schema.js';
import { emailChangeExpiredSchema } from '../../schemas/errors/email-change-expired.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

type Options = {
    completeEmailChangeCommand: CompleteEmailChangeCommand;
};

export const completeEmailChangeRoute: FastifyPluginAsync<Options> = async (app, { completeEmailChangeCommand }) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/email-changes/current/complete',
        schema: {
            tags: ['EmailChange'],
            // Loose, unlike every other object: a request carries many headers (host, user-agent, cookie...), only the
            // ones read are declared
            headers: z.object({
                authorization: bearerTokenSchema,
            }),
            // The account with its new email: a client signed in to it updates its session's user. No body, nothing
            // else is asked
            response: {
                200: userSchema,
                400: badRequestSchema,
                404: z.union([emailChangeNotFoundSchema, userNotFoundSchema]),
                409: emailAlreadyInUseSchema,
                410: emailChangeExpiredSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        handler: async (request, reply) => {
            const [emailChange, code] = await completeEmailChangeCommand.execute(request.headers.authorization);
            if (code) {
                if (code === 'EMAIL_CHANGE_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'EMAIL_CHANGE_NOT_FOUND' });
                }
                if (code === 'USER_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'USER_NOT_FOUND' });
                }
                if (code === 'EMAIL_ALREADY_IN_USE') {
                    request.log.warn({ code }, 'Conflict');
                    return reply.status(409).send({ code: 'EMAIL_ALREADY_IN_USE' });
                }
                if (code === 'EMAIL_CHANGE_EXPIRED') {
                    request.log.warn({ code }, 'Gone');
                    return reply.status(410).send({ code: 'EMAIL_CHANGE_EXPIRED' });
                }
                return code satisfies never;
            }

            request.log.info({ emailChangeId: emailChange.id, userId: emailChange.user.id }, 'Email change completed');
            return reply.status(200).send(UserPresenter.toSchema(emailChange.user));
        },
    });
};
