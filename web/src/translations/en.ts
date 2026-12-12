import type { ErrorCode } from '../services/types/ErrorCode.ts';
import type { User } from '../entities/User.ts';
import type { Transaction, TransactionCategory } from '../entities/Transaction.ts';

// A Record over every code, so that a new API code without a message fails the build
const errorMessages: Record<ErrorCode, string> = {
    NETWORK_ERROR: "Can't reach the server. Check your internet connection.",
    INTERNAL_SERVER_ERROR: 'Something went wrong on our side. Please try again later.',
    ROUTE_NOT_FOUND: "This page doesn't exist.",
    TOO_MANY_REQUESTS: 'Too many attempts in a short time. Please wait a moment.',
    PAYLOAD_TOO_LARGE: 'The data sent is too large.',
    UNSUPPORTED_MEDIA_TYPE: "The format of the data sent isn't supported.",
    BAD_REQUEST: 'The data sent is invalid.',
    UNPROCESSABLE_CONTENT: "The data sent doesn't follow the expected rules.",
    UNAUTHORIZED: 'You need to be logged in to do this.',
    FORBIDDEN: "You don't have access to this.",

    CREDENTIALS_INVALID: 'Wrong email or password.',
    EMAIL_ALREADY_IN_USE: 'An account already exists with this email address.',

    EMAIL_ALREADY_VERIFIED: 'Your email address is already verified.',
    EMAIL_VERIFICATION_COOLDOWN_ACTIVE: 'A verification email was sent recently. Please wait a few minutes.',
    EMAIL_VERIFICATION_EXPIRED: 'This verification link has expired. Request a new one from your profile.',
    EMAIL_VERIFICATION_NOT_FOUND: "This verification link isn't valid, or was already used.",

    TRANSACTION_NOT_FOUND: "This transaction doesn't exist, or was deleted.",
};

// Only the codes worth a title of their own: the others get the default one
const errorTitles: Partial<Record<ErrorCode, string>> = {
    NETWORK_ERROR: 'Connection lost',
    INTERNAL_SERVER_ERROR: 'Server error',
    ROUTE_NOT_FOUND: 'Page not found',
    TOO_MANY_REQUESTS: 'Too many requests',
    FORBIDDEN: 'Access denied',
};

// A Record over every currency too, so that a new one without a label fails the build
const currencyLabels: Record<User['preferences']['currency'], string> = {
    EUR: 'Euro (€)',
    USD: 'US dollar ($)',
    GBP: 'Pound sterling (£)',
    CHF: 'Swiss franc (CHF)',
};

// Records over every type and category too: a new one without its texts fails the build. Whole sentences per type
// rather than one word slotted in, since other languages agree them with its gender (un revenu, une dépense)
const transactionTypes: Record<
    Transaction['kind']['type'],
    { title: string; add: string; empty: string; addTitle: string; editTitle: string }
> = {
    income: {
        title: 'Income',
        add: 'Income',
        empty: 'No income for this month.',
        addTitle: 'Add income',
        editTitle: 'Edit income',
    },
    expense: {
        title: 'Expenses',
        add: 'Expense',
        empty: 'No expense for this month.',
        addTitle: 'Add expense',
        editTitle: 'Edit expense',
    },
    investment: {
        title: 'Investments',
        add: 'Investment',
        empty: 'No investment for this month.',
        addTitle: 'Add investment',
        editTitle: 'Edit investment',
    },
};
// Singular for one transaction (its badge, its choice in the modal), plural for totals (a breakdown, a chart, a table)
const categoryLabels: Record<TransactionCategory, string> = {
    need: 'Need',
    want: 'Want',
};
const categoryTotalLabels: Record<TransactionCategory, string> = {
    need: 'Needs',
    want: 'Wants',
};

// The reference language: its shape is the type every other language must follow, so that a missing text fails the
// build. Grouped by screen, with what comes back everywhere in common
export const en = {
    common: {
        loading: 'Loading...',
        back: 'Back',
        retry: 'Retry',
        email: 'Email',
        password: 'Password',
        saving: 'Saving...',
        cancel: 'Cancel',
        close: 'Close',
    },
    login: {
        title: 'Login',
        submit: 'Login',
        submitting: 'Logging in...',
        noAccount: "Don't have an account?",
        register: 'Register',
    },
    register: {
        title: 'Create an Account',
        submit: 'Register',
        submitting: 'Registering...',
        hasAccount: 'Already have an account?',
        login: 'Login',
    },
    navigation: {
        home: 'Home',
        statistics: 'Statistics',
        profile: 'Profile',
    },
    dateNavigator: {
        previous: 'Previous',
        today: 'Today',
        next: 'Next',
    },
    profile: {
        title: 'Profile',
        logout: 'Log out',
        loggingOut: 'Logging out...',
        logoutFailed: (error: string) => `Logout failed, you are still signed in. ${error}`,
        account: 'Account',
        emailVerified: 'Email verified',
        yes: 'Yes',
        notYet: 'Not yet',
        memberSince: 'Member since',
        requestVerification: 'Request email verification',
        sending: 'Sending...',
        verificationSent: 'Email sent successfully!',
        preferences: 'Preferences',
        preferencesHint: 'Saved to your account, on all your devices.',
        locale: 'Language and format',
        currency: 'Currency',
        currencyHint: 'Only changes the symbol shown: amounts are not converted.',
        currencies: currencyLabels,
        preferencesSaved: 'Preferences saved.',
        save: 'Save',
    },
    transaction: {
        types: transactionTypes,
        categories: categoryLabels,
        categoryTotals: categoryTotalLabels,
    },
    home: {
        thisMonth: 'This month',
        thisYear: 'This year',
        savingsSinceJanuary: 'Savings since January',
        noTransactions: 'No transactions yet.',
    },
    month: {
        savings: 'Savings',
        edit: 'Edit',
        delete: 'Delete',
        toast: {
            added: 'Added',
            updated: 'Updated',
            deleted: 'Deleted',
            date: (date: string) => `on ${date}`,
        },
    },
    statistics: {
        lastTwelveMonths: 'Last 12 months',
        byYear: 'By year',
        average: (amount: string) => `${amount} a month on average`,
        // Months without transactions are left out of the averages: an empty month is one that wasn't entered yet
        averagesHint: (count: number) =>
            count === 1
                ? 'Averages over the only month with transactions.'
                : `Averages over the ${count} months with transactions.`,
        breakdown: 'Where the incomes go',
        byMonth: 'Month by month',
        month: 'Month',
        savingsRate: 'Savings rate',
        empty: 'No transaction over this period.',
    },
    upsertTransaction: {
        day: 'Day',
        selectDay: 'Select a day',
        name: 'Name',
        amount: (currencySymbol: string) => `Amount (${currencySymbol})`,
        category: 'Category',
        add: 'Add',
        update: 'Update',
    },
    deleteTransaction: {
        title: 'Delete transaction',
        // Around the name, which is shown in bold
        confirmBefore: 'Are you sure you want to delete',
        confirmAfter: (amount: string) => `(${amount})?`,
        irreversible: 'This action cannot be undone.',
        delete: 'Delete',
        deleting: 'Deleting...',
    },
    verifyEmail: {
        title: 'Verify your email',
        instructions: 'Click the button below to verify your email address.',
        submit: 'Verify Email',
        submitting: 'Verifying...',
        verified: 'Email verified successfully!',
        canLeave: 'You can now leave this page.',
    },
    errors: {
        messages: errorMessages,
        titles: errorTitles,
        defaultTitle: 'Something went wrong',
    },
};

export type Translations = typeof en;
