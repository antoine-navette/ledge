import { writeFile } from 'node:fs/promises';
import { initPino } from '../../src/infrastructure/config/pino.js';
import { loadEnv } from '../../src/infrastructure/config/env.js';
import { createApp } from '../../src/presentation/app.js';
import type { AuthenticateCommand } from '../../src/application/use-cases/session/authenticate.command.js';
import type { LogoutCommand } from '../../src/application/use-cases/session/logout.command.js';
import type { LoginCommand } from '../../src/application/use-cases/session/login.command.js';
import type { GetUserSessionsQuery } from '../../src/application/use-cases/session/get-user-sessions.query.js';
import type { DeleteSessionCommand } from '../../src/application/use-cases/session/delete-session.command.js';
import type { DeleteOtherSessionsCommand } from '../../src/application/use-cases/session/delete-other-sessions.command.js';
import type { GetCurrentRegistrationQuery } from '../../src/application/use-cases/registration/get-current-registration.query.js';
import type { CompleteRegistrationCommand } from '../../src/application/use-cases/registration/complete-registration.command.js';
import type { RequestRegistrationCommand } from '../../src/application/use-cases/registration/request-registration.command.js';
import type { CreateTransactionCommand } from '../../src/application/use-cases/transaction/create-transaction.command.js';
import type { GetUserTransactionsQuery } from '../../src/application/use-cases/transaction/get-user-transactions.query.js';
import type { GetMonthlySummariesQuery } from '../../src/application/use-cases/transaction/get-monthly-summaries.query.js';
import type { UpdateTransactionCommand } from '../../src/application/use-cases/transaction/update-transaction.command.js';
import type { DeleteTransactionCommand } from '../../src/application/use-cases/transaction/delete-transaction.command.js';
import type { CompletePasswordResetCommand } from '../../src/application/use-cases/password-reset/complete-password-reset.command.js';
import type { RequestEmailChangeCommand } from '../../src/application/use-cases/email-change/request-email-change.command.js';
import type { GetCurrentEmailChangeQuery } from '../../src/application/use-cases/email-change/get-current-email-change.query.js';
import type { CompleteEmailChangeCommand } from '../../src/application/use-cases/email-change/complete-email-change.command.js';
import type { GetCurrentPasswordResetQuery } from '../../src/application/use-cases/password-reset/get-current-password-reset.query.js';
import type { RequestPasswordResetCommand } from '../../src/application/use-cases/password-reset/request-password-reset.command.js';
import type { ChangePasswordCommand } from '../../src/application/use-cases/user/change-password.command.js';
import type { UpdatePreferencesCommand } from '../../src/application/use-cases/user/update-preferences.command.js';

// No logger yet: the logs config itself may be what's wrong. A config error is deterministic and also makes the
// migrations fail during deployment, so it doesn't need to reach Better Stack, unlike a startup failure below (e.g.
// Mongo unreachable)
const env = await Promise.try(loadEnv).catch((err: unknown) => {
    console.error('Failed to load the environment', err);
    process.exit(1);
});

const pino = initPino(env.logs);

// Wrapped in an async function (not awaited at the top level) so the pino transport's
// unref'd worker thread can't make Node think the module has nothing left to settle and
// force-exit with "Detected unsettled top-level await" (exit code 13) before flush() resolves.
const generate = async () => {
    try {
        // No route is ever called: only the schemas attached to each route matter for the OpenAPI spec.
        const app = createApp(
            pino.logger,
            {} as AuthenticateCommand,
            {} as LogoutCommand,
            {} as LoginCommand,
            {} as GetUserSessionsQuery,
            {} as DeleteSessionCommand,
            {} as DeleteOtherSessionsCommand,
            {} as RequestRegistrationCommand,
            {} as GetCurrentRegistrationQuery,
            {} as CompleteRegistrationCommand,
            {} as RequestPasswordResetCommand,
            {} as GetCurrentPasswordResetQuery,
            {} as CompletePasswordResetCommand,
            {} as RequestEmailChangeCommand,
            {} as GetCurrentEmailChangeQuery,
            {} as CompleteEmailChangeCommand,
            {} as CreateTransactionCommand,
            {} as GetUserTransactionsQuery,
            {} as GetMonthlySummariesQuery,
            {} as UpdateTransactionCommand,
            {} as DeleteTransactionCommand,
            {} as UpdatePreferencesCommand,
            {} as ChangePasswordCommand,
        );
        await app.ready();

        await writeFile('./openapi.json', JSON.stringify(app.swagger(), null, 4));
        pino.logger.info('OpenAPI spec written to openapi.json');

        await app.close();

        await pino.flush();
        process.exit(0);
    } catch (err) {
        pino.logger.fatal({ err }, 'Failed to generate OpenAPI docs');

        await pino.flush();
        process.exit(1);
    }
};

void generate();
