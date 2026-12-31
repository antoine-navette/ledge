import type { TokenGenerator } from '../ports/token-generator.js';
import type { TokenHasher } from '../ports/token-hasher.js';
import type { User } from './user.js';
import type { Email } from '../value-objects/email.js';

// A request to move an account to another email, until the link sent to that email is followed: the account keeps its
// email until then. Created whether another account already uses the new email or not, so that both cases look alike
// from outside (same answer, same cooldown) and only the email sent differs. One per account: a new request replaces
// the previous one
export class EmailChange {
    // Never set at runtime: only makes the class nominal, so a plain object can't be passed off as an EmailChange
    // without going through its factories
    declare private readonly brand: 'EmailChange';

    private static readonly TOKEN_LENGTH = 64;
    private static readonly DURATION = 60 * 60 * 1000;
    private static readonly COOLDOWN_DURATION = 5 * 60 * 1000;

    private constructor(
        // Branded: an ID of another entity, or any string, can't be passed off as this one
        public readonly id: string & { readonly __brand: 'EmailChangeId' },
        public readonly userId: User['id'],
        // The new email, the one the link is sent to
        public readonly email: Email,
        // Only the token's hash is stored, like a session's: the token itself only exists in the email's link
        public readonly tokenHash: string,
        public readonly expiresAt: Date,
        // Also when the cooldown ends: a request is never updated, only replaced by a new one
        public readonly createdAt: Date,
    ) {}

    // Takes the account rather than its ID, to compare the emails. Its password is checked by the caller beforehand,
    // like for a password change. The previous request of this account, if any, so that a new one can't follow it too
    // soon: without it, anyone signed in could flood an inbox with emails sent by the app
    static create = (
        id: EmailChange['id'],
        user: User,
        email: Email,
        tokenGenerator: TokenGenerator,
        tokenHasher: TokenHasher,
        previous: EmailChange | null,
        now: Date,
    ) => {
        // Tells nothing about other accounts: the account's own email is already known to whoever is signed in
        if (user.email.equals(email)) return [null, 'EMAIL_UNCHANGED'] as const;

        if (previous && now.getTime() - previous.createdAt.getTime() < EmailChange.COOLDOWN_DURATION) {
            return [null, 'EMAIL_CHANGE_COOLDOWN_ACTIVE'] as const;
        }

        // Generated here, so that its length, a security property, stays the entity's own. It only comes out in clear
        // from here, for the link: the request itself only keeps its hash
        const token = tokenGenerator.generate(EmailChange.TOKEN_LENGTH);

        return [
            Object.assign(
                new EmailChange(
                    id,
                    user.id,
                    email,
                    tokenHasher.hash(token),
                    new Date(now.getTime() + EmailChange.DURATION),
                    now,
                ),
                { token },
            ),
            null,
        ] as const;
    };

    isExpired = (now: Date) => this.expiresAt < now;

    // The account with its new email, once the link is followed. Whether the caller had the right token is decided by
    // the repository lookup that found this request, by the token's hash: it isn't checked here. Neither is whether the
    // new email is still free, which only the repository can tell when saving
    complete = (user: User, now: Date) => {
        // The account of this request, found by the caller: any other one means a bug
        if (user.id !== this.userId) {
            throw new Error(`EmailChange.complete called with another account than the one of the request`);
        }

        if (this.isExpired(now)) return [null, 'EMAIL_CHANGE_EXPIRED'] as const;

        return [user.changeEmail(this.email, now), null] as const;
    };

    static reconstitute = (
        id: EmailChange['id'],
        userId: User['id'],
        email: Email,
        tokenHash: string,
        expiresAt: Date,
        createdAt: Date,
    ) => {
        return new EmailChange(id, userId, email, tokenHash, expiresAt, createdAt);
    };
}
