import type { Registration } from '../entities/registration.js';

export interface RegistrationRepository {
    // A request made at the same time for the same email already took its place: the previous one is always deleted
    // first, so only a concurrent request gets there
    create: (registration: Registration) => Promise<'REGISTRATION_COOLDOWN_ACTIVE' | null>;
    findByEmail: (email: Registration['email']) => Promise<Registration | null>;
    findByTokenHash: (tokenHash: Registration['tokenHash']) => Promise<Registration | null>;
    delete: (registration: Registration) => Promise<void>;
}
