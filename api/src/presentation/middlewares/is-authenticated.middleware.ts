import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AuthenticateCommand } from '../../application/use-cases/session/authenticate.command.js';
import { SESSION_COOKIE_NAME } from '../constants/session-cookie.js';
import type { UnauthorizedSchema } from '../schemas/errors/unauthorized.schema.js';

export const isAuthenticated = (authenticateCommand: AuthenticateCommand) => {
    return async (request: FastifyRequest, reply: FastifyReply) => {
        const sessionToken = request.cookies[SESSION_COOKIE_NAME];
        if (!sessionToken) {
            request.log.warn('Unauthorized');
            return reply.status(401).send({ code: 'UNAUTHORIZED' } satisfies UnauthorizedSchema);
        }

        const [session, code] = await authenticateCommand.execute(sessionToken);
        if (code) {
            request.log.warn({ code }, 'Unauthorized');
            return reply.status(401).send({ code: 'UNAUTHORIZED' } satisfies UnauthorizedSchema);
        }

        request.session = session;
        request.log = request.log.child({ session: { id: session.id, userId: session.userId } });
        reply.setSessionCookie(session);
    };
};
