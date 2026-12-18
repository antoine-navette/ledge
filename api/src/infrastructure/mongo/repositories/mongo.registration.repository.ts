import { Collection, MongoServerError } from 'mongodb';
import type { RegistrationRepository } from '../../../domain/repositories/registration.repository.js';
import type { Registration } from '../../../domain/entities/registration.js';
import type { MongoRegistrationDocument } from '../documents/mongo.registration.document.js';
import { MongoRegistrationMapper } from '../mappers/mongo.registration.mapper.js';

export class MongoRegistrationRepository implements RegistrationRepository {
    constructor(private registrationCollection: Collection<MongoRegistrationDocument>) {}

    create = async (registration: Registration) => {
        const document = MongoRegistrationMapper.toInfrastructure(registration);

        try {
            await this.registrationCollection.insertOne(document);
            return null;
        } catch (err) {
            // Duplicate key on the unique email index: a request for this email was made at the same time
            if (err instanceof MongoServerError && err.code === 11000 && err['keyPattern']?.email) {
                return 'REGISTRATION_COOLDOWN_ACTIVE' as const;
            }
            throw err;
        }
    };

    findByEmail = async (email: Registration['email']): Promise<Registration | null> => {
        const document = await this.registrationCollection.findOne({ email: email.toString() });

        return document ? MongoRegistrationMapper.toDomain(document) : null;
    };

    findByTokenHash = async (tokenHash: Registration['tokenHash']): Promise<Registration | null> => {
        const document = await this.registrationCollection.findOne({ tokenHash });

        return document ? MongoRegistrationMapper.toDomain(document) : null;
    };

    delete = async (registration: Registration): Promise<void> => {
        const { _id } = MongoRegistrationMapper.toInfrastructure(registration);

        await this.registrationCollection.deleteOne({ _id });
    };
}
