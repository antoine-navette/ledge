import type { User } from './User.ts';

// A pending registration, as the page its link opens sees it
export type Registration = Readonly<{
    id: string;
    email: string;
    // The browser's when it was requested, which the account starts with
    locale: User['preferences']['locale'];
    expiresAt: Date;
    createdAt: Date;
}>;
