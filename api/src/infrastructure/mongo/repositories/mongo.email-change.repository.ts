import { Collection, MongoServerError, ObjectId } from 'mongodb';
import type { EmailChangeRepository } from '../../../domain/repositories/email-change.repository.js';
import type { EmailChange } from '../../../domain/entities/email-change.js';
import type { MongoEmailChangeDocument } from '../documents/mongo.email-change.document.js';
import { MongoEmailChangeMapper } from '../mappers/mongo.email-change.mapper.js';

export class MongoEmailChangeRepository implements EmailChangeRepository {
    constructor(private emailChangeCollection: Collection<MongoEmailChangeDocument>) {}

    create = async (emailChange: EmailChange) => {
        const document = MongoEmailChangeMapper.toInfrastructure(emailChange);

        try {
            await this.emailChangeCollection.insertOne(document);
            return null;
        } catch (err) {
            // Duplicate key on the unique userId index: a request for this account already exists
            if (err instanceof MongoServerError && err.code === 11000 && err['keyPattern']?.userId) {
                return 'EMAIL_CHANGE_ALREADY_EXISTS' as const;
            }
            throw err;
        }
    };

    findByUserId = async (userId: EmailChange['userId']) => {
        if (!ObjectId.isValid(userId)) return null;

        const document = await this.emailChangeCollection.findOne({ userId: new ObjectId(userId) });

        return document ? MongoEmailChangeMapper.toDomain(document) : null;
    };

    findByTokenHash = async (tokenHash: EmailChange['tokenHash']) => {
        const document = await this.emailChangeCollection.findOne({ tokenHash });

        return document ? MongoEmailChangeMapper.toDomain(document) : null;
    };

    delete = async (emailChange: EmailChange) => {
        const { _id } = MongoEmailChangeMapper.toInfrastructure(emailChange);

        await this.emailChangeCollection.deleteOne({ _id });
    };
}
