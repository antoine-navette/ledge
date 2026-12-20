import type { User } from './User.ts';

// A device signed in to the account: the browser that logged in, until it logs out or stops being used
export type Session = Readonly<{
    id: string;
    userId: User['id'];
    // Raw, as the browser sent it: null when it sent none
    userAgent: string | null;
    // Pushed back as the session is used
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
}>;
