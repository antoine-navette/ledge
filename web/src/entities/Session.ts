import type { User } from './User.ts';

// A device signed in to the account: the browser that logged in, until it logs out or stops being used
export type Session = Readonly<{
    id: string;
    userId: User['id'];
    // Read from the User-Agent the browser sent when logging in: null when it sent none, or one that isn't recognized
    browser: string | null;
    os: string | null;
    deviceType: 'desktop' | 'mobile' | 'tablet' | null;
    // Remembered ("Remember me"): a month rather than an hour without activity
    persistent: boolean;
    // Pushed back as the session is used
    expiresAt: Date;
    createdAt: Date;
    // When it was last pushed back, at most every 5 minutes: the last activity, to 5 minutes
    updatedAt: Date;
}>;
