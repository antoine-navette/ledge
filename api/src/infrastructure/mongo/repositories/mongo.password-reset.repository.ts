import { Collection, MongoServerError } from 'mongodb';
import type { PasswordResetRepository } from '../../../domain/repositories/password-reset.repository.js';
import type { PasswordReset } from '../../../domain/entities/password-reset.js';
import type { MongoPasswordResetDocument } from '../documents/mongo.password-reset.document.js';
import { MongoPasswordResetMapper } from '../mappers/mongo.password-reset.mapper.js';

export class MongoPasswordResetRepository implements PasswordResetRepository {
    constructor(private passwordResetCollection: Collection<MongoPasswordResetDocument>) {}

    create = async (passwordReset: PasswordReset) => {
        const document = MongoPasswordResetMapper.toInfrastructure(passwordReset);

        try {
            await this.passwordResetCollection.insertOne(document);
            return null;
        } catch (err) {
            // Duplicate key on the unique email index: a request for this email was made at the same time
            if (err instanceof MongoServerError && err.code === 11000 && err['keyPattern']?.email) {
                return 'PASSWORD_RESET_COOLDOWN_ACTIVE' as const;
            }
            throw err;
        }
    };

    findByEmail = async (email: PasswordReset['email']): Promise<PasswordReset | null> => {
        const document = await this.passwordResetCollection.findOne({ email: email.toString() });

        return document ? MongoPasswordResetMapper.toDomain(document) : null;
    };

    findByTokenHash = async (tokenHash: PasswordReset['tokenHash']): Promise<PasswordReset | null> => {
        const document = await this.passwordResetCollection.findOne({ tokenHash });

        return document ? MongoPasswordResetMapper.toDomain(document) : null;
    };

    delete = async (passwordReset: PasswordReset): Promise<void> => {
        const { _id } = MongoPasswordResetMapper.toInfrastructure(passwordReset);

        await this.passwordResetCollection.deleteOne({ _id });
    };
}
