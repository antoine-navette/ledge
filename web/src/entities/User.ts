export type User = Readonly<{
    id: string;
    email: string;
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

// The rules of a new password, as in the API, which stays the reference: one by one, so that the form can tick them off
// as the password is typed. Only when one is chosen: logging in checks nothing, an older password may not follow them
const PASSWORD_RULES = [
    { id: 'length', test: (password: string) => password.length >= 8 },
    { id: 'uppercase', test: (password: string) => /[A-Z]/.test(password) },
    { id: 'lowercase', test: (password: string) => /[a-z]/.test(password) },
    { id: 'digit', test: (password: string) => /\d/.test(password) },
    // Neither a letter nor a digit, rather than a fixed list that generated passwords can miss (a dash, an underscore)
    { id: 'special', test: (password: string) => /[^\p{L}\p{N}]/u.test(password) },
] as const;

export const User = {
    PASSWORD_RULES,

    // Empty too: the rules, all unmet, say what is expected better than a message would
    validatePassword: (password: string) =>
        PASSWORD_RULES.every((rule) => rule.test(password)) ? null : ('PASSWORD_TOO_WEAK' as const),
};
