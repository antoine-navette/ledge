import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import type { UpdatePreferencesCommand } from '../../../application/use-cases/user/update-preferences.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { userSchema } from '../../schemas/resources/user.schema.js';
import { userPreferencesSchema } from '../../schemas/values/user-preferences.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

type Options = {
    updatePreferencesCommand: UpdatePreferencesCommand;
    authenticateCommand: AuthenticateCommand;
};

export const updatePreferencesRoute: FastifyPluginAsync<Options> = async (
    app,
    { updatePreferencesCommand, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'PUT',
        url: '/users/me/preferences',
        schema: {
            tags: ['User'],
            body: userPreferencesSchema,
            response: {
                200: userSchema,
                400: badRequestSchema,
                401: unauthorizedSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            const user = await updatePreferencesCommand.execute(request.session.user, request.body);

            request.log.info('Preferences updated');
            return reply.status(200).send(UserPresenter.toSchema(user));
        },
    });
};
