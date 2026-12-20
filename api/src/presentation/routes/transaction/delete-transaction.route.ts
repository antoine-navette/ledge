import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { DeleteTransactionCommand } from '../../../application/use-cases/transaction/delete-transaction.command.js';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import type { Transaction } from '../../../domain/entities/transaction.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { forbiddenSchema } from '../../schemas/errors/forbidden.schema.js';
import { transactionNotFoundSchema } from '../../schemas/errors/transaction-not-found.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';

type Options = {
    deleteTransactionCommand: DeleteTransactionCommand;
    authenticateCommand: AuthenticateCommand;
};

export const deleteTransactionRoute: FastifyPluginAsync<Options> = async (
    app,
    { deleteTransactionCommand, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'DELETE',
        url: '/transactions/:id',
        schema: {
            tags: ['Transaction'],
            params: z.strictObject({
                id: z.string(),
            }),
            response: {
                204: {},
                400: badRequestSchema,
                401: unauthorizedSchema,
                403: forbiddenSchema,
                404: transactionNotFoundSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            const [transaction, code] = await deleteTransactionCommand.execute(
                request.params.id as Transaction['id'],
                request.session.userId,
            );
            if (code) {
                if (code === 'TRANSACTION_NOT_OWNED') {
                    request.log.warn({ code }, 'Forbidden');
                    return reply.status(403).send({ code: 'FORBIDDEN' });
                }
                if (code === 'TRANSACTION_NOT_FOUND') {
                    request.log.warn({ code }, 'Not found');
                    return reply.status(404).send({ code: 'TRANSACTION_NOT_FOUND' });
                }
                return code satisfies never;
            }

            request.log.info({ transactionId: transaction.id }, 'Transaction deleted');
            return reply.status(204).send();
        },
    });
};
