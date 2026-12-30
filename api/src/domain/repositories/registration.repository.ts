import type { Registration } from '../entities/registration.js';

export interface RegistrationRepository {
    // One pending request per email: another one already holds it
    create: (registration: Registration) => Promise<'REGISTRATION_ALREADY_EXISTS' | null>;
    findByEmail: (email: Registration['email']) => Promise<Registration | null>;
    findByTokenHash: (tokenHash: Registration['tokenHash']) => Promise<Registration | null>;
    delete: (registration: Registration) => Promise<void>;
}
