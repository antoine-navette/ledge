import type { User } from '../../../domain/entities/user.js';
import { ObjectId } from 'mongodb';
import { EmailChange } from '../../../domain/entities/email-change.js';
import { Email } from '../../../domain/value-objects/email.js';
import type { MongoEmailChangeDocument } from '../documents/mongo.email-change.document.js';

export const MongoEmailChangeMapper = {
    toInfrastructure: (emailChange: EmailChange): MongoEmailChangeDocument => ({
        _id: new ObjectId(emailChange.id),
        userId: new ObjectId(emailChange.userId),
        email: emailChange.email.toString(),
        tokenHash: emailChange.tokenHash,
        expiresAt: emailChange.expiresAt,
        createdAt: emailChange.createdAt,
    }),

    toDomain: (document: MongoEmailChangeDocument): EmailChange =>
        EmailChange.reconstitute(
            document._id.toString() as EmailChange['id'],
            document.userId.toString() as User['id'],
            new Email(document.email),
            document.tokenHash,
            document.expiresAt,
            document.createdAt,
        ),
};
