import { Email } from '../../../domain/value-objects/email.js';
import { User } from '../../../domain/entities/user.js';
import type { MongoUserDocument } from '../documents/mongo.user.document.js';
import { ObjectId } from 'mongodb';

export const MongoUserMapper = {
    toInfrastructure: (user: User): MongoUserDocument => ({
        _id: new ObjectId(user.id),
        email: user.email.toString(),
        passwordHash: user.passwordHash,
        preferences: { locale: user.preferences.locale, currency: user.preferences.currency },
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    }),

    toDomain: (document: MongoUserDocument): User =>
        User.reconstitute(
            document._id.toString() as User['id'],
            new Email(document.email),
            document.passwordHash,
            { locale: document.preferences.locale, currency: document.preferences.currency },
            document.createdAt,
            document.updatedAt,
        ),
};
