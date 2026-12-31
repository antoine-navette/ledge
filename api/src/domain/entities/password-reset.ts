import type { TokenGenerator } from '../ports/token-generator.js';
import type { TokenHasher } from '../ports/token-hasher.js';
import type { PasswordHasher } from '../ports/password-hasher.js';
import type { User } from './user.js';
import type { Email } from '../value-objects/email.js';

// A request to choose a new password, until its link is followed. Kept by email rather than by account: created whether
// an account uses the email or not, so that both cases look alike from outside (same answer, same cooldown) and only
// the email sent differs. The link proves control of the inbox, so it acts on the account holding the email when it is
// followed. One per email: a new request replaces the previous one
export class PasswordReset {
    // Never set at runtime: only makes the class nominal, so a plain object can't be passed off as a PasswordReset
    // without going through its factories
    declare private readonly brand: 'PasswordReset';

    private static readonly TOKEN_LENGTH = 64;
    private static readonly DURATION = 60 * 60 * 1000;
    private static readonly COOLDOWN_DURATION = 5 * 60 * 1000;

    private constructor(
        // Branded: an ID of another entity, or any string, can't be passed off as this one
        public readonly id: string & { readonly __brand: 'PasswordResetId' },
        public readonly email: Email,
        // Only the token's hash is stored, like a session's: the token itself only exists in the email's link
        public readonly tokenHash: string,
        public readonly expiresAt: Date,
        // Also when the cooldown ends: a request is never updated, only replaced by a new one
        public readonly createdAt: Date,
    ) {}

    // The previous request for this email, if any, so that a new one can't follow it too soon: without it, anyone
    // could flood an inbox with emails sent by the app
    static create = (
        id: PasswordReset['id'],
        email: Email,
        tokenGenerator: TokenGenerator,
        tokenHasher: TokenHasher,
        previous: PasswordReset | null,
        now: Date,
    ) => {
        if (previous && now.getTime() - previous.createdAt.getTime() < PasswordReset.COOLDOWN_DURATION) {
            return [null, 'PASSWORD_RESET_COOLDOWN_ACTIVE'] as const;
        }

        // Generated here, so that its length, a security property, stays the entity's own. It only comes out in clear
        // from here, for the link: the request itself only keeps its hash
        const token = tokenGenerator.generate(PasswordReset.TOKEN_LENGTH);

        return [
            Object.assign(
                new PasswordReset(
                    id,
                    email,
                    tokenHasher.hash(token),
                    new Date(now.getTime() + PasswordReset.DURATION),
                    now,
                ),
                { token },
            ),
            null,
        ] as const;
    };

    isExpired = (now: Date) => this.expiresAt < now;

    // The account's new password, chosen once the link is followed. Whether the caller had the right token is decided by
    // the repository lookup that found this request, by the token's hash: it isn't checked here
    complete = async (user: User, password: string, passwordHasher: PasswordHasher, now: Date) => {
        // The account holding this request's email, found by the caller: any other one means a bug
        if (!user.email.equals(this.email)) {
            throw new Error(`PasswordReset.complete called with another account than the one of its email`);
        }

        if (this.isExpired(now)) return [null, 'PASSWORD_RESET_EXPIRED'] as const;

        return user.changePassword(password, passwordHasher, now);
    };

    static reconstitute = (
        id: PasswordReset['id'],
        email: Email,
        tokenHash: string,
        expiresAt: Date,
        createdAt: Date,
    ) => {
        return new PasswordReset(id, email, tokenHash, expiresAt, createdAt);
    };
}
