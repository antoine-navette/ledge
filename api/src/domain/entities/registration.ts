import type { TokenGenerator } from '../ports/token-generator.js';
import type { TokenHasher } from '../ports/token-hasher.js';
import type { PasswordHasher } from '../ports/password-hasher.js';
import { User } from './user.js';
import type { Email } from '../value-objects/email.js';

// A request to create an account, until its link is followed: the account only exists once its email is proven.
// Created whether an account already uses the email or not, so that both cases look alike from outside (same answer,
// same cooldown) and only the email sent differs. One per email: a new request replaces the previous one
export class Registration {
    // Never set at runtime: only makes the class nominal, so a plain object can't be passed off as a Registration
    // without going through its factories
    declare private readonly brand: 'Registration';

    private static readonly TOKEN_LENGTH = 64;
    private static readonly DURATION = 60 * 60 * 1000;
    private static readonly COOLDOWN_DURATION = 5 * 60 * 1000;

    private constructor(
        // Branded: an ID of another entity, or any string, can't be passed off as this one
        public readonly id: string & { readonly __brand: 'RegistrationId' },
        public readonly email: Email,
        // Only the token's hash is stored, like a session's: the token itself only exists in the email's link
        public readonly tokenHash: string,
        // The browser's, kept for the account it creates. The currency isn't asked: the euro until changed
        public readonly locale: User['preferences']['locale'],
        public readonly expiresAt: Date,
        // Also when the cooldown ends: a request is never updated, only replaced by a new one
        public readonly createdAt: Date,
    ) {}

    // The previous request for this email, if any, so that a new one can't follow it too soon: without it, anyone
    // could flood an inbox with emails sent by the app
    static create = (
        id: Registration['id'],
        email: Email,
        locale: Registration['locale'],
        tokenGenerator: TokenGenerator,
        tokenHasher: TokenHasher,
        previous: Registration | null,
        now: Date,
    ) => {
        if (previous && now.getTime() - previous.createdAt.getTime() < Registration.COOLDOWN_DURATION) {
            return [null, 'REGISTRATION_COOLDOWN_ACTIVE'] as const;
        }

        // Generated here, so that its length, a security property, stays the entity's own. It only comes out in clear
        // from here, for the link: the request itself only keeps its hash
        const token = tokenGenerator.generate(Registration.TOKEN_LENGTH);

        return [
            Object.assign(
                new Registration(
                    id,
                    email,
                    tokenHasher.hash(token),
                    locale,
                    new Date(now.getTime() + Registration.DURATION),
                    now,
                ),
                { token },
            ),
            null,
        ] as const;
    };

    isExpired = (now: Date) => this.expiresAt < now;

    // The account, with the password chosen once the link is followed. Whether the caller had the right token is decided
    // by the repository lookup that found this request, by the token's hash: it isn't checked here
    complete = async (userId: User['id'], password: string, passwordHasher: PasswordHasher, now: Date) => {
        if (this.isExpired(now)) return [null, 'REGISTRATION_EXPIRED'] as const;

        return User.register(userId, this.email, password, this.locale, passwordHasher, now);
    };

    static reconstitute = (
        id: Registration['id'],
        email: Email,
        tokenHash: string,
        locale: Registration['locale'],
        expiresAt: Date,
        createdAt: Date,
    ) => {
        return new Registration(id, email, tokenHash, locale, expiresAt, createdAt);
    };
}
