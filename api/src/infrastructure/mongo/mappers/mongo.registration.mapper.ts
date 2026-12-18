import { Email } from '../../../domain/value-objects/email.js';
import { ObjectId } from 'mongodb';
import { Registration } from '../../../domain/entities/registration.js';
import type { MongoRegistrationDocument } from '../documents/mongo.registration.document.js';

export const MongoRegistrationMapper = {
    toInfrastructure: (registration: Registration): MongoRegistrationDocument => ({
        _id: new ObjectId(registration.id),
        email: registration.email.toString(),
        tokenHash: registration.tokenHash,
        locale: registration.locale,
        expiresAt: registration.expiresAt,
        createdAt: registration.createdAt,
    }),

    toDomain: (document: MongoRegistrationDocument): Registration =>
        Registration.reconstitute(
            document._id.toString() as Registration['id'],
            new Email(document.email),
            document.tokenHash,
            document.locale,
            document.expiresAt,
            document.createdAt,
        ),
};
