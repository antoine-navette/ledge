import { Collection, ObjectId } from 'mongodb';
import type { SessionRepository } from '../../../domain/repositories/session.repository.js';
import type { Session } from '../../../domain/entities/session.js';
import type { MongoSessionDocument } from '../documents/mongo.session.document.js';
import { MongoSessionMapper } from '../mappers/mongo.session.mapper.js';

export class MongoSessionRepository implements SessionRepository {
    constructor(private sessionCollection: Collection<MongoSessionDocument>) {}

    create = async (session: Session): Promise<void> => {
        const document = MongoSessionMapper.toInfrastructure(session);

        await this.sessionCollection.insertOne(document);
    };

    findById = async (id: Session['id']): Promise<Session | null> => {
        if (!ObjectId.isValid(id)) return null;

        const document = await this.sessionCollection.findOne({ _id: new ObjectId(id) });

        return document ? MongoSessionMapper.toDomain(document) : null;
    };

    findByTokenHash = async (tokenHash: Session['tokenHash']): Promise<Session | null> => {
        const document = await this.sessionCollection.findOne({ tokenHash });

        return document ? MongoSessionMapper.toDomain(document) : null;
    };

    findManyByUserId = async (userId: Session['userId']): Promise<Session[]> => {
        if (!ObjectId.isValid(userId)) return [];

        const documents = await this.sessionCollection.find({ userId: new ObjectId(userId) }).toArray();

        return documents.map(MongoSessionMapper.toDomain);
    };

    save = async (session: Session): Promise<void> => {
        const { _id, ...rest } = MongoSessionMapper.toInfrastructure(session);

        await this.sessionCollection.updateOne({ _id }, { $set: rest });
    };

    delete = async (session: Session): Promise<void> => {
        const { _id } = MongoSessionMapper.toInfrastructure(session);

        await this.sessionCollection.deleteOne({ _id });
    };

    deleteMany = async (sessions: Session[]): Promise<void> => {
        const ids = sessions.map((session) => MongoSessionMapper.toInfrastructure(session)._id);

        await this.sessionCollection.deleteMany({ _id: { $in: ids } });
    };
}
