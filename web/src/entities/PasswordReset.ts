// A pending password reset, as the page its link opens sees it
export type PasswordReset = Readonly<{
    id: string;
    email: string;
    expiresAt: Date;
    createdAt: Date;
}>;
