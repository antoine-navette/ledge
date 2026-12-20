import type { TokenHasher } from '../ports/token-hasher.js';
import type { User } from './user.js';

export class Session {
    // Never set at runtime: only makes the class nominal, so a plain object can't be passed off as a Session without
    // going through its factories
    declare private readonly brand: 'Session';

    static readonly TOKEN_LENGTH = 64;
    // Remembered ("Remember me"), or for an hour of inactivity only, against a device left signed in, a shared one
    // above all. The cookie's lifetime can't do it alone: a browser restoring its tabs keeps it as long as it likes
    private static readonly PERSISTENT_DURATION = 30 * 24 * 60 * 60 * 1000;
    private static readonly TEMPORARY_DURATION = 60 * 60 * 1000;
    // The same for both, well under the shortest duration, or a temporary session would never slide
    private static readonly EXTENSION_INTERVAL = 5 * 60 * 1000;
    // Real browsers stay well under it (about 100 to 300 characters): only a forged header reaches it
    private static readonly USER_AGENT_MAX_LENGTH = 512;

    private constructor(
        // Branded: an ID of another entity, or any string, can't be passed off as this one
        public readonly id: string & { readonly __brand: 'SessionId' },
        public readonly userId: User['id'],
        // Only the token's hash is stored: a copy of the database then can't be used to act as anyone
        public readonly tokenHash: string,
        // The User-Agent of the browser that logged in, kept raw so that the frontend reads what it needs from it. null
        // when the browser didn't send one
        public readonly userAgent: string | null,
        // Remembered: its cookie outlives the browser, and its duration is a month rather than an hour. Kept, as the
        // cookie a request sends doesn't tell how long it was set for
        public readonly persistent: boolean,
        public readonly expiresAt: Date,
        public readonly createdAt: Date,
        public readonly updatedAt: Date,
    ) {}

    static create = (
        id: Session['id'],
        userId: User['id'],
        token: string,
        tokenHasher: TokenHasher,
        userAgent: string | null,
        persistent: boolean,
        now: Date,
    ) => {
        // Token length is a security property, not an incidental format detail: a token of
        // the wrong length means the caller's TokenGenerator wiring is broken, which could
        // silently weaken every session lookup (sessions are found by their token's hash alone, with no
        // other authentication). That's a programmer error, not a legitimate outcome to
        // report as a 4xx — let it throw and surface as a 500.
        if (token.length !== Session.TOKEN_LENGTH) {
            throw new Error(
                `Session.create called with a token of length ${token.length}, expected ${Session.TOKEN_LENGTH}`,
            );
        }

        return new Session(
            id,
            userId,
            tokenHasher.hash(token),
            // Declared by the browser rather than typed by the user: cut rather than refused, as a login can't fail
            // over it
            userAgent ? userAgent.slice(0, Session.USER_AGENT_MAX_LENGTH) : null,
            persistent,
            new Date(now.getTime() + Session.durationOf(persistent)),
            now,
            now,
        );
    };

    private static durationOf = (persistent: boolean) =>
        persistent ? Session.PERSISTENT_DURATION : Session.TEMPORARY_DURATION;

    isExpired = (now: Date) => this.expiresAt < now;

    // Sliding expiration: a session in use never expires, but an expired one can't be brought back. At most every 5
    // minutes, so that it is saved that often rather than on every request (parallel ones included): it then expires a
    // month or an hour after the last one, 5 minutes early at most. Its updatedAt tells the last activity to 5 minutes,
    // which the devices list shows
    extend = (now: Date) => {
        if (this.isExpired(now)) return [null, 'SESSION_EXPIRED'] as const;
        // Extended less than 5 minutes ago: the same instance comes back, telling the caller there is nothing to save
        const duration = Session.durationOf(this.persistent);
        if (this.expiresAt.getTime() - now.getTime() > duration - Session.EXTENSION_INTERVAL) {
            return [this, null] as const;
        }

        return [
            new Session(
                this.id,
                this.userId,
                this.tokenHash,
                this.userAgent,
                this.persistent,
                new Date(now.getTime() + duration),
                this.createdAt,
                now,
            ),
            null,
        ] as const;
    };

    static reconstitute = (
        id: Session['id'],
        userId: User['id'],
        tokenHash: string,
        userAgent: string | null,
        persistent: boolean,
        expiresAt: Date,
        createdAt: Date,
        updatedAt: Date,
    ) => {
        return new Session(id, userId, tokenHash, userAgent, persistent, expiresAt, createdAt, updatedAt);
    };
}
