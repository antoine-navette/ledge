import type { User } from '../entities/user.js';

export interface UserRepository {
    create: (user: User) => Promise<'EMAIL_ALREADY_IN_USE' | null>;
    findById: (id: User['id']) => Promise<User | null>;
    findByEmail: (email: User['email']) => Promise<User | null>;
    // The email may have changed since the account was read: another account can hold it by now
    save: (user: User) => Promise<'EMAIL_ALREADY_IN_USE' | null>;
}
