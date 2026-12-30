import { randomUUID } from 'node:crypto';
import Fastify, { LogController } from 'fastify';
import fastifyCookie from '@fastify/cookie';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import {
    fastifyZodOpenApiPlugin,
    fastifyZodOpenApiTransformers,
    serializerCompiler,
    validatorCompiler,
} from 'fastify-zod-openapi';
import type { Logger } from 'pino';
import type { AuthenticateCommand } from '../application/use-cases/session/authenticate.command.js';
import type { LogoutCommand } from '../application/use-cases/session/logout.command.js';
import type { LoginCommand } from '../application/use-cases/session/login.command.js';
import type { GetUserSessionsQuery } from '../application/use-cases/session/get-user-sessions.query.js';
import type { DeleteSessionCommand } from '../application/use-cases/session/delete-session.command.js';
import type { DeleteOtherSessionsCommand } from '../application/use-cases/session/delete-other-sessions.command.js';
import type { GetCurrentRegistrationQuery } from '../application/use-cases/registration/get-current-registration.query.js';
import type { CompleteRegistrationCommand } from '../application/use-cases/registration/complete-registration.command.js';
import type { RequestRegistrationCommand } from '../application/use-cases/registration/request-registration.command.js';
import type { CompletePasswordResetCommand } from '../application/use-cases/password-reset/complete-password-reset.command.js';
import type { RequestEmailChangeCommand } from '../application/use-cases/email-change/request-email-change.command.js';
import type { GetCurrentEmailChangeQuery } from '../application/use-cases/email-change/get-current-email-change.query.js';
import type { CompleteEmailChangeCommand } from '../application/use-cases/email-change/complete-email-change.command.js';
import type { GetCurrentPasswordResetQuery } from '../application/use-cases/password-reset/get-current-password-reset.query.js';
import type { RequestPasswordResetCommand } from '../application/use-cases/password-reset/request-password-reset.command.js';
import type { ChangePasswordCommand } from '../application/use-cases/user/change-password.command.js';
import type { CreateTransactionCommand } from '../application/use-cases/transaction/create-transaction.command.js';
import type { GetUserTransactionsQuery } from '../application/use-cases/transaction/get-user-transactions.query.js';
import type { GetMonthlySummariesQuery } from '../application/use-cases/transaction/get-monthly-summaries.query.js';
import type { UpdateTransactionCommand } from '../application/use-cases/transaction/update-transaction.command.js';
import type { DeleteTransactionCommand } from '../application/use-cases/transaction/delete-transaction.command.js';
import type { UpdatePreferencesCommand } from '../application/use-cases/user/update-preferences.command.js';
import type { Session } from '../domain/entities/session.js';
import type { User } from '../domain/entities/user.js';
import { GLOBAL_RATE_LIMIT } from './constants/rate-limits.js';
import { SESSION_COOKIE_NAME } from './constants/session-cookie.js';
import { loginRoute } from './routes/session/login.route.js';
import { logoutRoute } from './routes/session/logout.route.js';
import { getCurrentSessionRoute } from './routes/session/get-current-session.route.js';
import { getUserSessionsRoute } from './routes/session/get-user-sessions.route.js';
import { deleteSessionRoute } from './routes/session/delete-session.route.js';
import { deleteOtherSessionsRoute } from './routes/session/delete-other-sessions.route.js';
import { updatePreferencesRoute } from './routes/user/update-preferences.route.js';
import { changePasswordRoute } from './routes/user/change-password.route.js';
import { requestPasswordResetRoute } from './routes/password-reset/request-password-reset.route.js';
import { getCurrentPasswordResetRoute } from './routes/password-reset/get-current-password-reset.route.js';
import { completePasswordResetRoute } from './routes/password-reset/complete-password-reset.route.js';
import { requestEmailChangeRoute } from './routes/email-change/request-email-change.route.js';
import { getCurrentEmailChangeRoute } from './routes/email-change/get-current-email-change.route.js';
import { completeEmailChangeRoute } from './routes/email-change/complete-email-change.route.js';
import { getCurrentRegistrationRoute } from './routes/registration/get-current-registration.route.js';
import { completeRegistrationRoute } from './routes/registration/complete-registration.route.js';
import { requestRegistrationRoute } from './routes/registration/request-registration.route.js';
import { createTransactionRoute } from './routes/transaction/create-transaction.route.js';
import { getUserTransactionsRoute } from './routes/transaction/get-user-transactions.route.js';
import { getMonthlySummariesRoute } from './routes/transaction/get-monthly-summaries.route.js';
import { updateTransactionRoute } from './routes/transaction/update-transaction.route.js';
import { deleteTransactionRoute } from './routes/transaction/delete-transaction.route.js';
import type { RouteNotFoundSchema } from './schemas/errors/route-not-found.schema.js';
import type { BadRequestSchema } from './schemas/errors/bad-request.schema.js';
import type { PayloadTooLargeSchema } from './schemas/errors/payload-too-large.schema.js';
import type { UnsupportedMediaTypeSchema } from './schemas/errors/unsupported-media-type.schema.js';
import type { TooManyRequestsSchema } from './schemas/errors/too-many-requests.schema.js';
import type { InternalServerErrorSchema } from './schemas/errors/internal-server-error.schema.js';

declare module 'fastify' {
    interface FastifyRequest {
        session: Session & { user: User };
    }

    interface FastifyReply {
        setSessionCookie(session: Session & { token: string }): void;
        clearSessionCookie(): void;
    }
}

export const createApp = (
    logger: Logger,
    authenticateCommand: AuthenticateCommand,
    logoutCommand: LogoutCommand,
    loginCommand: LoginCommand,
    getUserSessionsQuery: GetUserSessionsQuery,
    deleteSessionCommand: DeleteSessionCommand,
    deleteOtherSessionsCommand: DeleteOtherSessionsCommand,
    requestRegistrationCommand: RequestRegistrationCommand,
    getCurrentRegistrationQuery: GetCurrentRegistrationQuery,
    completeRegistrationCommand: CompleteRegistrationCommand,
    requestPasswordResetCommand: RequestPasswordResetCommand,
    getCurrentPasswordResetQuery: GetCurrentPasswordResetQuery,
    completePasswordResetCommand: CompletePasswordResetCommand,
    requestEmailChangeCommand: RequestEmailChangeCommand,
    getCurrentEmailChangeQuery: GetCurrentEmailChangeQuery,
    completeEmailChangeCommand: CompleteEmailChangeCommand,
    createTransactionCommand: CreateTransactionCommand,
    getUserTransactionsQuery: GetUserTransactionsQuery,
    getMonthlySummariesQuery: GetMonthlySummariesQuery,
    updateTransactionCommand: UpdateTransactionCommand,
    deleteTransactionCommand: DeleteTransactionCommand,
    updatePreferencesCommand: UpdatePreferencesCommand,
    changePasswordCommand: ChangePasswordCommand,
) => {
    const app = Fastify({
        loggerInstance: logger,
        logController: new LogController({ disableRequestLogging: true }),
        // request.ip is read from X-Forwarded-For, right to left: every proxy appends the address that connected to
        // it, and anything further left was written by the client, who can put any IP there. The private addresses are
        // our own proxies (nginx, the tunnel), so the first public one is the client's, as the outermost proxy saw it.
        // A public proxy in front without a tunnel (a CDN reaching nginx directly) would need its ranges added here
        trustProxy: 'loopback, linklocal, uniquelocal',
        bodyLimit: 100 * 1024,
        genReqId: () => randomUUID(),
    });

    // Request ID
    app.addHook('onSend', async (request, reply) => {
        reply.header('request-id', request.id);
    });
    // Every response is private and may change at any time: without this, a browser may reuse one on its own, by URL
    // only (a GET answered for another token, for instance), and keep it on disk. Unless a route chose otherwise, such
    // as the documentation's static files
    app.addHook('onSend', async (_request, reply) => {
        if (!reply.hasHeader('cache-control')) reply.header('cache-control', 'no-store');
    });

    // Logging
    app.addHook('onResponse', async (request, reply) => {
        request.log.info(
            {
                method: request.method,
                url: request.url,
                route: request.routeOptions.url,
                statusCode: reply.statusCode,
                duration: reply.elapsedTime,
                ip: request.ip,
                userAgent: request.headers['user-agent'],
            },
            'Request completed',
        );
    });

    // Security
    app.register(fastifyRateLimit, GLOBAL_RATE_LIMIT);

    // Parsing
    app.register(fastifyCookie);

    // Session cookie
    app.decorateReply('setSessionCookie', function (session: Session & { token: string }) {
        this.setCookie(SESSION_COOKIE_NAME, session.token, {
            path: '/',
            httpOnly: true,
            // Also works in development: browsers treat http://localhost as a secure context
            secure: true,
            sameSite: 'strict',
            // None for a session that isn't remembered: the browser drops the cookie when it closes, if it doesn't
            // restore it, and the server's shorter expiration covers the rest. Left out on every renewal too, or the
            // first request would make it persistent
            ...(session.persistent && { expires: session.expiresAt }),
        });
    });
    app.decorateReply('clearSessionCookie', function () {
        this.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    });

    // OpenAPI (validation, serialization — needed in every env)
    app.setValidatorCompiler(validatorCompiler);
    app.setSerializerCompiler(serializerCompiler);
    app.register(fastifyZodOpenApiPlugin);
    app.register(fastifySwagger, {
        openapi: {
            openapi: '3.1.0',
            info: {
                title: 'Ledge API',
                version: '1.0.0',
            },
        },
        ...fastifyZodOpenApiTransformers,
    });
    app.register(fastifySwaggerUi, {
        routePrefix: '/docs',
    });

    // Routes
    app.register(requestRegistrationRoute, { requestRegistrationCommand });
    app.register(getCurrentRegistrationRoute, { getCurrentRegistrationQuery });
    app.register(completeRegistrationRoute, { completeRegistrationCommand });
    app.register(requestPasswordResetRoute, { requestPasswordResetCommand });
    app.register(getCurrentPasswordResetRoute, { getCurrentPasswordResetQuery });
    app.register(completePasswordResetRoute, { completePasswordResetCommand });
    app.register(requestEmailChangeRoute, { requestEmailChangeCommand, authenticateCommand });
    app.register(getCurrentEmailChangeRoute, { getCurrentEmailChangeQuery });
    app.register(completeEmailChangeRoute, { completeEmailChangeCommand });
    app.register(loginRoute, { loginCommand });
    app.register(logoutRoute, { authenticateCommand, logoutCommand });
    app.register(getCurrentSessionRoute, { authenticateCommand });
    app.register(getUserSessionsRoute, { getUserSessionsQuery, authenticateCommand });
    app.register(deleteSessionRoute, { deleteSessionCommand, authenticateCommand });
    app.register(deleteOtherSessionsRoute, { deleteOtherSessionsCommand, authenticateCommand });
    app.register(updatePreferencesRoute, { updatePreferencesCommand, authenticateCommand });
    app.register(changePasswordRoute, { changePasswordCommand, authenticateCommand });
    app.register(createTransactionRoute, { createTransactionCommand, authenticateCommand });
    app.register(getUserTransactionsRoute, { getUserTransactionsQuery, authenticateCommand });
    app.register(getMonthlySummariesRoute, { getMonthlySummariesQuery, authenticateCommand });
    app.register(updateTransactionRoute, { updateTransactionCommand, authenticateCommand });
    app.register(deleteTransactionRoute, { deleteTransactionCommand, authenticateCommand });

    // Not found
    app.setNotFoundHandler(async (request, reply) => {
        request.log.warn('Not found');
        return reply.status(404).send({ code: 'ROUTE_NOT_FOUND' } satisfies RouteNotFoundSchema);
    });

    // Error handler
    app.setErrorHandler(async (err, request, reply) => {
        // Malformed/empty JSON body on any bodywith route (POST/PUT/PATCH/DELETE/OPTIONS) even without a body
        // schema, or a zod validation failure (body/params/querystring) on any route with an input schema.
        if (err instanceof Error && 'statusCode' in err && err.statusCode === 400) {
            request.log.warn({ err }, 'Bad request');
            return reply.status(400).send({ code: 'BAD_REQUEST' } satisfies BadRequestSchema);
        }

        // Body over bodyLimit — only possible on bodywith routes (POST/PUT/PATCH/DELETE/OPTIONS); GET/HEAD/TRACE
        // never attempt to parse a body at all, regardless of whether the route declares one.
        if (err instanceof Error && 'statusCode' in err && err.statusCode === 413) {
            request.log.warn({ err }, 'Payload too large');
            return reply.status(413).send({ code: 'PAYLOAD_TOO_LARGE' } satisfies PayloadTooLargeSchema);
        }

        // Body with a Content-Type that has no registered parser (only application/json and text/plain by default,
        // e.g. multipart/form-data or application/x-www-form-urlencoded), a malformed Content-Type, or a body sent
        // without any Content-Type — only possible on bodywith routes (POST/PUT/PATCH/DELETE/OPTIONS), like the 413.
        // Note that text/plain is parsed as a string and then fails the zod validation with a 400 instead.
        if (err instanceof Error && 'statusCode' in err && err.statusCode === 415) {
            request.log.warn({ err }, 'Unsupported media type');
            return reply.status(415).send({ code: 'UNSUPPORTED_MEDIA_TYPE' } satisfies UnsupportedMediaTypeSchema);
        }

        if (err instanceof Error && 'statusCode' in err && err.statusCode === 429) {
            request.log.warn({ err }, 'Too many requests');
            return reply.status(429).send({ code: 'TOO_MANY_REQUESTS' } satisfies TooManyRequestsSchema);
        }

        request.log.error({ err }, 'Internal server error');
        return reply.status(500).send({ code: 'INTERNAL_SERVER_ERROR' } satisfies InternalServerErrorSchema);
    });

    return app;
};
