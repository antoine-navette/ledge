import type { User } from './User.ts';

// A device signed in to the account: the browser that logged in, until it logs out or stops being used
export type Session = Readonly<{
    id: string;
    userId: User['id'];
    // Read from the User-Agent the browser sent when logging in: null when it sent none, or one that isn't recognized
    browser: string | null;
    os: string | null;
    deviceType: 'desktop' | 'mobile' | 'tablet' | null;
    // Pushed back as the session is used
    expiresAt: Date;
    createdAt: Date;
    // When it was last pushed back, at most once an hour: the last activity, to the hour
    updatedAt: Date;
}>;
