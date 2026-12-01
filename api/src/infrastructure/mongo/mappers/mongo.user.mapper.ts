import { User } from '../../../domain/entities/user.js';
import type { MongoUserDocument } from '../documents/mongo.user.document.js';
import { ObjectId } from 'mongodb';

export const MongoUserMapper = {
    toInfrastructure: (user: User): MongoUserDocument => ({
        _id: new ObjectId(user.id),
        email: user.email,
        passwordHash: user.passwordHash,
        isEmailVerified: user.isEmailVerified,
        emailVerification: user.emailVerification
            ? {
                  tokenHash: user.emailVerification.tokenHash,
                  expiresAt: user.emailVerification.expiresAt,
                  createdAt: user.emailVerification.createdAt,
              }
            : null,
        preferences: { locale: user.preferences.locale, currency: user.preferences.currency },
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    }),

    toDomain: (document: MongoUserDocument): User =>
        User.reconstitute(
            document._id.toString() as User['id'],
            document.email,
            document.passwordHash,
            document.isEmailVerified,
            document.emailVerification
                ? User.reconstituteEmailVerification(
                      document.emailVerification.tokenHash,
                      document.emailVerification.expiresAt,
                      document.emailVerification.createdAt,
                  )
                : null,
            { locale: document.preferences.locale, currency: document.preferences.currency },
            document.createdAt,
            document.updatedAt,
        ),
};
