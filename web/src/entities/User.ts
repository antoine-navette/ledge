export type User = Readonly<{
    id: string;
    email: string;
    isEmailVerified: boolean;
    // Set on the account, so they follow the user from one device to another
    preferences: {
        // The language and the regional format (dates, numbers) at once
        readonly locale: 'fr-FR' | 'en-GB' | 'en-US';
        // Only the symbol shown: amounts are in cents whatever the currency, nothing is converted when it changes
        readonly currency: 'EUR' | 'USD' | 'GBP' | 'CHF';
    };
    createdAt: Date;
    updatedAt: Date;
}>;
