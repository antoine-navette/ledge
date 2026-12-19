import { ObjectId } from 'mongodb';
import { PasswordReset } from '../../../domain/entities/password-reset.js';
import { Email } from '../../../domain/value-objects/email.js';
import type { MongoPasswordResetDocument } from '../documents/mongo.password-reset.document.js';

export const MongoPasswordResetMapper = {
    toInfrastructure: (passwordReset: PasswordReset): MongoPasswordResetDocument => ({
        _id: new ObjectId(passwordReset.id),
        email: passwordReset.email.toString(),
        tokenHash: passwordReset.tokenHash,
        expiresAt: passwordReset.expiresAt,
        createdAt: passwordReset.createdAt,
    }),

    toDomain: (document: MongoPasswordResetDocument): PasswordReset =>
        PasswordReset.reconstitute(
            document._id.toString() as PasswordReset['id'],
            new Email(document.email),
            document.tokenHash,
            document.expiresAt,
            document.createdAt,
        ),
};
