import type { FastifyPluginAsync } from 'fastify';
import type { FastifyZodOpenApiSchema, FastifyZodOpenApiTypeProvider } from 'fastify-zod-openapi';
import z from 'zod';
import type { GetMonthlySummariesQuery } from '../../../application/use-cases/transaction/get-monthly-summaries.query.js';
import type { AuthenticateCommand } from '../../../application/use-cases/session/authenticate.command.js';
import { isAuthenticated } from '../../middlewares/is-authenticated.middleware.js';
import { monthlySummarySchema } from '../../schemas/resources/monthly-summary.schema.js';
import { plainYearMonthSchema } from '../../schemas/values/plain-year-month.schema.js';
import { badRequestSchema } from '../../schemas/errors/bad-request.schema.js';
import { unauthorizedSchema } from '../../schemas/errors/unauthorized.schema.js';
import { unprocessableContentSchema } from '../../schemas/errors/unprocessable-content.schema.js';
import { tooManyRequestsSchema } from '../../schemas/errors/too-many-requests.schema.js';
import { internalServerErrorSchema } from '../../schemas/errors/internal-server-error.schema.js';
import { MonthlySummaryPresenter } from '../../presenters/monthly-summary.presenter.js';

type Options = {
    getMonthlySummariesQuery: GetMonthlySummariesQuery;
    authenticateCommand: AuthenticateCommand;
};

export const getMonthlySummariesRoute: FastifyPluginAsync<Options> = async (
    app,
    { getMonthlySummariesQuery, authenticateCommand },
) => {
    app.withTypeProvider<FastifyZodOpenApiTypeProvider>().route({
        method: 'GET',
        url: '/transactions/monthly-summaries',
        schema: {
            tags: ['Transaction'],
            // Both months included. Only their format: whether the range can be asked is the query's rule, answered
            // with a 422
            querystring: z.strictObject({
                from: plainYearMonthSchema,
                to: plainYearMonthSchema,
            }),
            response: {
                // Only the months with at least one transaction, in order
                200: z.array(monthlySummarySchema),
                400: badRequestSchema,
                401: unauthorizedSchema,
                422: unprocessableContentSchema,
                429: tooManyRequestsSchema,
                500: internalServerErrorSchema,
            },
        } satisfies FastifyZodOpenApiSchema,
        preHandler: isAuthenticated(authenticateCommand),
        handler: async (request, reply) => {
            const [summaries, code] = await getMonthlySummariesQuery.execute(
                request.session.userId,
                request.query.from,
                request.query.to,
            );
            if (code) {
                if (code === 'MONTH_RANGE_INVALID') {
                    request.log.warn({ code }, 'Unprocessable content');
                    return reply.status(422).send({ code: 'UNPROCESSABLE_CONTENT' });
                }
                return code satisfies never;
            }

            // The range asked is already in the access log's URL
            request.log.debug({ count: summaries.length }, 'Monthly summaries read');
            return reply.status(200).send(summaries.map(MonthlySummaryPresenter.toSchema));
        },
    });
};
