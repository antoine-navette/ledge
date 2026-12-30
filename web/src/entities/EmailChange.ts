// A pending email change, as the page its link opens sees it
export type EmailChange = Readonly<{
    id: string;
    userId: string;
    // The new email, the one the link was sent to
    email: string;
    expiresAt: Date;
    createdAt: Date;
}>;
