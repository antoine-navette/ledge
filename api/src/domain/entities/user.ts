import type { PasswordHasher } from '../ports/password-hasher.js';

export class User {
    // Never set at runtime: only makes the class nominal, so a plain object can't be passed off as a User without
    // going through its factories
    declare private readonly brand: 'User';

    private constructor(
        // Branded: an ID of another entity, or any string, can't be passed off as this one
        public readonly id: string & { readonly __brand: 'UserId' },
        public readonly email: string,
        public readonly passwordHash: string,
        // Set on the account, so they follow the user from one device to another and serve the emails too. Always set
        // and replaced as a whole
        public readonly preferences: {
            // The language and the regional format (dates, numbers) at once
            readonly locale: 'fr-FR' | 'en-GB' | 'en-US';
            // Only the symbol shown: amounts are stored in cents whatever the currency, so nothing is converted when it
            // changes
            readonly currency: 'EUR' | 'USD' | 'GBP' | 'CHF';
        },
        public readonly createdAt: Date,
        public readonly updatedAt: Date,
    ) {}

    // passwordHasher is injected here (instead of being called by the use case beforehand)
    // so validation and hashing always happen in order, atomically, in a single call — a
    // caller has no way to hash an invalid password by forgetting to validate it first.
    static register = async (
        id: User['id'],
        email: string,
        password: string,
        locale: User['preferences']['locale'],
        passwordHasher: PasswordHasher,
        now: Date,
    ) => {
        const emailCode = User.validateEmail(email);
        if (emailCode) return [null, emailCode] as const;

        const passwordCode = User.validatePassword(password);
        if (passwordCode) return [null, passwordCode] as const;

        const passwordHash = await passwordHasher.hash(password);

        // The euro by default, rather than asked at registration: changed in the profile if needed
        const preferences = { locale, currency: 'EUR' } as const;

        return [new User(id, email, passwordHash, preferences, now, now), null] as const;
    };

    // The hasher injected for the same reason as in register: the new password can't be hashed without being checked
    changePassword = async (password: string, passwordHasher: PasswordHasher, now: Date) => {
        const passwordCode = User.validatePassword(password);
        if (passwordCode) return [null, passwordCode] as const;

        const passwordHash = await passwordHasher.hash(password);

        return [new User(this.id, this.email, passwordHash, this.preferences, this.createdAt, now), null] as const;
    };

    updatePreferences = (preferences: User['preferences'], now: Date) => {
        return new User(this.id, this.email, this.passwordHash, preferences, this.createdAt, now);
    };

    // Public: a registration checks the email too, before the account exists
    static validateEmail = (email: string) => {
        // Strict on purpose: the email must already be lowercase (and the regex rejects any whitespace), so what is stored
        // is exactly what clients send, at registration as well as at login
        if (email !== email.toLowerCase() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return 'EMAIL_INVALID' as const;
        }

        return null;
    };

    private static validatePassword = (password: string) => {
        if (
            password.length < 8 ||
            !/[A-Z]/.test(password) ||
            !/[a-z]/.test(password) ||
            !/\d/.test(password) ||
            // Any character that is neither a letter nor a digit, rather than a fixed list that password managers'
            // generated passwords can miss (a dash, an underscore)
            !/[^\p{L}\p{N}]/u.test(password)
        ) {
            return 'PASSWORD_TOO_WEAK' as const;
        }

        return null;
    };

    static reconstitute = (
        id: User['id'],
        email: string,
        passwordHash: string,
        preferences: User['preferences'],
        createdAt: Date,
        updatedAt: Date,
    ) => {
        return new User(id, email, passwordHash, preferences, createdAt, updatedAt);
    };
}
