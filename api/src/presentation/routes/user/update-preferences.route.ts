import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import type { AuthenticateUseCase } from '../../../application/auth/authenticate.use-case.js';
import type { UpdatePreferencesUseCase } from '../../../application/user/update-preferences.use-case.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { userSchema } from '../../schemas/user.schema.js';
import { userPreferencesSchema } from '../../schemas/user-preferences.schema.js';
import { badRequestSchema } from '../../schemas/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/unauthorized.schema.js';
import { payloadTooLargeSchema } from '../../schemas/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/internal-server-error.schema.js';
import { UserPresenter } from '../../presenters/user.presenter.js';

type Options = {
    updatePreferencesUseCase: UpdatePreferencesUseCase;
    authenticateUseCase: AuthenticateUseCase;
};

export const updatePreferencesRoute: FastifyPluginAsync<Options> = async (
    app,
    { updatePreferencesUseCase, authenticateUseCase },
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
        preHandler: isAuthenticated(authenticateUseCase),
        handler: async (request, reply) => {
            const user = await updatePreferencesUseCase.execute(request.session.user, request.body);

            request.log.info('Preferences updated');
            return reply.status(200).send(UserPresenter.toSchema(user));
        },
    });
};
