import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { CreateTransactionCommand } from '../../../application/use-cases/transaction/create-transaction.command.js';
import type { AuthenticateCommand } from '../../../application/use-cases/auth/authenticate.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { transactionSchema } from '../../schemas/resources/transaction.schema.js';
import { plainDateSchema } from '../../schemas/values/plain-date.schema.js';
import { transactionKindSchema } from '../../schemas/values/transaction-kind.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { payloadTooLargeSchema } from '../../schemas/errors/payload-too-large.schema.js';
import { unsupportedMediaTypeSchema } from '../../schemas/errors/unsupported-media-type.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { TransactionPresenter } from '../../presenters/transaction.presenter.js';
import { unprocessableContentSchema } from '../../schemas/errors/unprocessable-content.schema.js';

type Options = {
    createTransactionCommand: CreateTransactionCommand;
    authenticateCommand: AuthenticateCommand;
};

export const createTransactionRoute: FastifyPluginAsync<Options> = async (
    app,
    { createTransactionCommand, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'POST',
        url: '/transactions',
        schema: {
            tags: ['Transaction'],
            body: z.strictObject({
                name: z.string(),
                amount: z.int(),
                kind: transactionKindSchema,
                date: plainDateSchema,
            }),
            response: {
                201: transactionSchema,
                400: badRequestSchema,
                401: unauthorizedSchema,
                413: payloadTooLargeSchema,
                415: unsupportedMediaTypeSchema,
                422: unprocessableContentSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            const { name, amount, kind, date } = request.body;

            const [transaction, code] = await createTransactionCommand.execute(
                request.session.userId,
                name,
                amount,
                kind,
                date,
            );
            if (code) {
                if (
                    code === 'TRANSACTION_NAME_INVALID' ||
                    code === 'TRANSACTION_AMOUNT_INVALID' ||
                    code === 'TRANSACTION_DATE_INVALID'
                ) {
                    request.log.warn({ code }, 'Unprocessable content');
                    return reply.status(422).send({ code: 'UNPROCESSABLE_CONTENT' });
                }
                return code satisfies never;
            }

            request.log.info({ transactionId: transaction.id }, 'Transaction created');
            return reply.status(201).send(TransactionPresenter.toSchema(transaction));
        },
    });
};
