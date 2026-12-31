import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { GetUserTransactionsQuery } from '../../../application/use-cases/transaction/get-user-transactions.query.js';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { transactionSchema } from '../../schemas/resources/transaction.schema.js';
import { plainYearMonthSchema } from '../../schemas/values/plain-year-month.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { TransactionPresenter } from '../../presenters/transaction.presenter.js';

type Options = {
    getUserTransactionsQuery: GetUserTransactionsQuery;
    authenticateCommand: AuthenticateCommand;
};

export const getUserTransactionsRoute: FastifyPluginAsync<Options> = async (
    app,
    { getUserTransactionsQuery, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'GET',
        url: '/transactions',
        schema: {
            tags: ['Transaction'],
            querystring: z.strictObject({
                month: plainYearMonthSchema,
            }),
            response: {
                200: z.array(transactionSchema),
                400: badRequestSchema,
                401: unauthorizedSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            const transactions = await getUserTransactionsQuery.execute(request.session.userId, request.query.month);

            // The month asked is already in the access log's URL
            request.log.debug({ count: transactions.length }, 'Transactions read');
            return reply.status(200).send(transactions.map(TransactionPresenter.toSchema));
        },
    });
};
