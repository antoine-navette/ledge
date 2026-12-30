import { loadEnv } from './infrastructure/config/env.js';
import { initPino } from './infrastructure/config/pino.js';
import { connectToMongo } from './infrastructure/config/mongo.js';
import { connectToSmtp } from './infrastructure/config/nodemailer.js';
import { createApp } from './presentation/app.js';
import { startServer } from './presentation/server.js';
import { MongoUserRepository } from './infrastructure/mongo/repositories/mongo.user.repository.js';
import { MongoSessionRepository } from './infrastructure/mongo/repositories/mongo.session.repository.js';
import { NodemailerEmailSender } from './infrastructure/adapters/nodemailer.email-sender.js';
import { MongoIdGenerator } from './infrastructure/adapters/mongo.id-generator.js';
import { CryptoTokenGenerator } from './infrastructure/adapters/crypto.token-generator.js';
import { CryptoTokenHasher } from './infrastructure/adapters/crypto.token-hasher.js';
import { BcryptPasswordHasher } from './infrastructure/adapters/bcrypt.password-hasher.js';
import { AuthenticateCommand } from './application/use-cases/session/authenticate.command.js';
import { LogoutCommand } from './application/use-cases/session/logout.command.js';
import { LoginCommand } from './application/use-cases/session/login.command.js';
import { GetUserSessionsQuery } from './application/use-cases/session/get-user-sessions.query.js';
import { DeleteSessionCommand } from './application/use-cases/session/delete-session.command.js';
import { DeleteOtherSessionsCommand } from './application/use-cases/session/delete-other-sessions.command.js';
import { GetCurrentRegistrationQuery } from './application/use-cases/registration/get-current-registration.query.js';
import { CompleteRegistrationCommand } from './application/use-cases/registration/complete-registration.command.js';
import { RequestRegistrationCommand } from './application/use-cases/registration/request-registration.command.js';
import { MongoRegistrationRepository } from './infrastructure/mongo/repositories/mongo.registration.repository.js';
import { MongoTransactionRepository } from './infrastructure/mongo/repositories/mongo.transaction.repository.js';
import { CreateTransactionCommand } from './application/use-cases/transaction/create-transaction.command.js';
import { GetUserTransactionsQuery } from './application/use-cases/transaction/get-user-transactions.query.js';
import { GetMonthlySummariesQuery } from './application/use-cases/transaction/get-monthly-summaries.query.js';
import { MongoMonthlySummariesReader } from './infrastructure/mongo/readers/mongo.monthly-summaries.reader.js';
import { UpdateTransactionCommand } from './application/use-cases/transaction/update-transaction.command.js';
import { DeleteTransactionCommand } from './application/use-cases/transaction/delete-transaction.command.js';
import { CompletePasswordResetCommand } from './application/use-cases/password-reset/complete-password-reset.command.js';
import { RequestEmailChangeCommand } from './application/use-cases/email-change/request-email-change.command.js';
import { GetCurrentEmailChangeQuery } from './application/use-cases/email-change/get-current-email-change.query.js';
import { CompleteEmailChangeCommand } from './application/use-cases/email-change/complete-email-change.command.js';
import { GetCurrentPasswordResetQuery } from './application/use-cases/password-reset/get-current-password-reset.query.js';
import { RequestPasswordResetCommand } from './application/use-cases/password-reset/request-password-reset.command.js';
import { MongoPasswordResetRepository } from './infrastructure/mongo/repositories/mongo.password-reset.repository.js';
import { MongoEmailChangeRepository } from './infrastructure/mongo/repositories/mongo.email-change.repository.js';
import { ChangePasswordCommand } from './application/use-cases/user/change-password.command.js';
import { UpdatePreferencesCommand } from './application/use-cases/user/update-preferences.command.js';

// No logger yet: the logs config itself may be what's wrong. A config error is deterministic and also makes the
// migrations fail during deployment, so it doesn't need to reach Better Stack, unlike a startup failure below (e.g.
// Mongo unreachable)
const env = await Promise.try(loadEnv).catch((err: unknown) => {
    console.error('Failed to load the environment', err);
    process.exit(1);
});

const pino = initPino(env.logs);

try {
    const mongo = await connectToMongo(env.mongoUrl);
    pino.logger.info('Mongo connected');

    const smtp = await connectToSmtp(env.smtpUrl);
    pino.logger.info('SMTP connected');

    const userRepository = new MongoUserRepository(mongo.db.collection('users'));
    const sessionRepository = new MongoSessionRepository(mongo.db.collection('sessions'));
    const transactionRepository = new MongoTransactionRepository(mongo.db.collection('transactions'));
    const registrationRepository = new MongoRegistrationRepository(mongo.db.collection('registrations'));
    const passwordResetRepository = new MongoPasswordResetRepository(mongo.db.collection('passwordResets'));
    const emailChangeRepository = new MongoEmailChangeRepository(mongo.db.collection('emailChanges'));

    const monthlySummariesReader = new MongoMonthlySummariesReader(mongo.db.collection('transactions'));

    const emailSender = new NodemailerEmailSender(smtp.transporter, env.emailFrom, env.webUrl);
    const idGenerator = new MongoIdGenerator();
    const tokenGenerator = new CryptoTokenGenerator();
    const tokenHasher = new CryptoTokenHasher();
    const passwordHasher = new BcryptPasswordHasher();

    const authenticateCommand = new AuthenticateCommand(sessionRepository, userRepository, tokenHasher);
    const logoutCommand = new LogoutCommand(sessionRepository);
    const loginCommand = new LoginCommand(
        userRepository,
        sessionRepository,
        passwordHasher,
        idGenerator,
        tokenGenerator,
        tokenHasher,
    );
    const requestRegistrationCommand = new RequestRegistrationCommand(
        registrationRepository,
        userRepository,
        emailSender,
        idGenerator,
        tokenGenerator,
        tokenHasher,
    );
    const getCurrentRegistrationQuery = new GetCurrentRegistrationQuery(registrationRepository, tokenHasher);
    const completeRegistrationCommand = new CompleteRegistrationCommand(
        registrationRepository,
        userRepository,
        sessionRepository,
        passwordHasher,
        idGenerator,
        tokenGenerator,
        tokenHasher,
    );
    const getCurrentPasswordResetQuery = new GetCurrentPasswordResetQuery(passwordResetRepository, tokenHasher);
    const completePasswordResetCommand = new CompletePasswordResetCommand(
        passwordResetRepository,
        userRepository,
        sessionRepository,
        passwordHasher,
        tokenHasher,
        emailSender,
    );
    const requestPasswordResetCommand = new RequestPasswordResetCommand(
        passwordResetRepository,
        userRepository,
        emailSender,
        idGenerator,
        tokenGenerator,
        tokenHasher,
    );
    const requestEmailChangeCommand = new RequestEmailChangeCommand(
        emailChangeRepository,
        userRepository,
        passwordHasher,
        emailSender,
        idGenerator,
        tokenGenerator,
        tokenHasher,
    );
    const getCurrentEmailChangeQuery = new GetCurrentEmailChangeQuery(emailChangeRepository, tokenHasher);
    const completeEmailChangeCommand = new CompleteEmailChangeCommand(
        emailChangeRepository,
        userRepository,
        tokenHasher,
        emailSender,
    );
    const getUserSessionsQuery = new GetUserSessionsQuery(sessionRepository);
    const deleteSessionCommand = new DeleteSessionCommand(sessionRepository);
    const deleteOtherSessionsCommand = new DeleteOtherSessionsCommand(sessionRepository);
    const createTransactionCommand = new CreateTransactionCommand(transactionRepository, idGenerator);
    const getUserTransactionsQuery = new GetUserTransactionsQuery(transactionRepository);
    const getMonthlySummariesQuery = new GetMonthlySummariesQuery(monthlySummariesReader);
    const updateTransactionCommand = new UpdateTransactionCommand(transactionRepository);
    const deleteTransactionCommand = new DeleteTransactionCommand(transactionRepository);
    const updatePreferencesCommand = new UpdatePreferencesCommand(userRepository);
    const changePasswordCommand = new ChangePasswordCommand(
        userRepository,
        sessionRepository,
        passwordHasher,
        emailSender,
    );

    const app = createApp(
        pino.logger,
        authenticateCommand,
        logoutCommand,
        loginCommand,
        getUserSessionsQuery,
        deleteSessionCommand,
        deleteOtherSessionsCommand,
        requestRegistrationCommand,
        getCurrentRegistrationQuery,
        completeRegistrationCommand,
        requestPasswordResetCommand,
        getCurrentPasswordResetQuery,
        completePasswordResetCommand,
        requestEmailChangeCommand,
        getCurrentEmailChangeQuery,
        completeEmailChangeCommand,
        createTransactionCommand,
        getUserTransactionsQuery,
        getMonthlySummariesQuery,
        updateTransactionCommand,
        deleteTransactionCommand,
        updatePreferencesCommand,
        changePasswordCommand,
    );

    await startServer(app);
    pino.logger.info('Server started');

    const gracefulShutdown = async (signal: NodeJS.Signals) => {
        pino.logger.info(`Received ${signal}. Starting graceful shutdown...`);

        try {
            await app.close();
            pino.logger.info('Server closed');

            smtp.transporter.close();
            pino.logger.info('SMTP disconnected');

            await mongo.client.close();
            pino.logger.info('Mongo disconnected');

            pino.logger.info('Graceful shutdown completed successfully. Exiting.');

            await pino.flush();
            process.exit(0);
        } catch (err) {
            pino.logger.fatal({ err }, 'Failed to shut down gracefully');

            await pino.flush();
            process.exit(1);
        }
    };
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
} catch (err) {
    pino.logger.fatal({ err }, 'Failed to start server');

    await pino.flush();
    process.exit(1);
}
