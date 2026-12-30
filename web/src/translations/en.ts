import type { ErrorCode } from '../services/types/ErrorCode.ts';
import type { User } from '../entities/User.ts';
import type { Transaction, TransactionCategory } from '../entities/Transaction.ts';

// A Record over every code, so that a new API code without a message fails the build
const errorMessages: Record<ErrorCode, string> = {
    NETWORK_ERROR: "Can't reach the server. Check your internet connection.",
    INTERNAL_SERVER_ERROR: 'Something went wrong on our side. Please try again later.',
    ROUTE_NOT_FOUND: "This page doesn't exist.",
    TOO_MANY_REQUESTS: 'Too many attempts in a short time. Please try again later.',
    PAYLOAD_TOO_LARGE: 'The data sent is too large.',
    UNSUPPORTED_MEDIA_TYPE: "The format of the data sent isn't supported.",
    BAD_REQUEST: 'The data sent is invalid.',
    UNPROCESSABLE_CONTENT: "The data sent doesn't follow the expected rules.",
    UNAUTHORIZED: 'You need to be logged in to do this.',
    FORBIDDEN: "You don't have access to this.",

    CREDENTIALS_INVALID: 'Wrong email or password.',
    PASSWORD_INCORRECT: 'The current password is incorrect.',
    EMAIL_ALREADY_IN_USE: 'An account already exists with this email address.',

    REGISTRATION_COOLDOWN_ACTIVE: 'An email was sent to this address recently. Please wait a few minutes.',
    REGISTRATION_NOT_FOUND: "This link isn't valid, or was already used.",
    REGISTRATION_EXPIRED: 'This link has expired.',

    PASSWORD_RESET_COOLDOWN_ACTIVE: 'An email was sent to this address recently. Please wait a few minutes.',
    PASSWORD_RESET_NOT_FOUND: "This link isn't valid, or was already used.",
    PASSWORD_RESET_EXPIRED: 'This link has expired.',
    USER_NOT_FOUND: "This account doesn't exist anymore.",

    EMAIL_CHANGE_COOLDOWN_ACTIVE: 'You asked for an email change recently. Please wait a few minutes.',
    EMAIL_CHANGE_NOT_FOUND: "This link isn't valid, or was already used.",
    EMAIL_CHANGE_EXPIRED: 'This link has expired.',

    SESSION_NOT_FOUND: 'This device is already signed out.',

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
        showPassword: 'Show password',
        hidePassword: 'Hide password',
    },
    login: {
        title: 'Login',
        submit: 'Login',
        submitting: 'Logging in...',
        noAccount: "Don't have an account?",
        register: 'Register',
        forgotPassword: 'Forgot your password?',
        remember: 'Remember me',
        passwordReset: 'Password changed. You can now log in with your new password.',
    },
    register: {
        title: 'Create an Account',
        instructions: "Enter your email: we'll send you a link to choose your password.",
        submit: 'Send the link',
        submitting: 'Sending...',
        checkInbox: 'Check your inbox',
        sentTo: 'An email was just sent to',
        linkValidity: 'The link it holds is valid for one hour. Not there? Check your spam.',
        hasAccount: 'Already have an account?',
        login: 'Login',
    },
    completeRegistration: {
        title: 'Choose your password',
        submit: 'Create my account',
        submitting: 'Creating...',
        requestNewLink: 'Request a new link',
    },
    // Sharing the register page's confirmation and submit button: the same request, for another link
    forgotPassword: {
        title: 'Forgot your password?',
        instructions: "Enter your email: we'll send you a link to choose a new password.",
        backToLogin: 'Back to login',
    },
    resetPassword: {
        title: 'Choose a new password',
        submit: 'Change my password',
    },
    completeEmailChange: {
        title: 'Confirm your new email',
        description: 'Your account will now use the email address',
        submit: 'Confirm',
        changed: (email: string) => `Your account now uses ${email}.`,
        goToProfile: 'Go to my profile',
        requestNewLink: 'Ask for a new link from my profile',
    },
    // A visitor's page opened signed in
    alreadySignedIn: {
        signedInAs: "You're already signed in as",
        home: 'Go to home',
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
    monthPicker: {
        previousYear: 'Previous year',
        nextYear: 'Next year',
    },
    profile: {
        title: 'Profile',
        logout: 'Log out',
        loggingOut: 'Logging out...',
        logoutFailed: (error: string) => `Logout failed, you are still signed in. ${error}`,
        account: 'Account',
        memberSince: 'Member since',
        preferences: 'Preferences',
        preferencesHint: 'Saved to your account, on all your devices.',
        locale: 'Language and format',
        currency: 'Currency',
        currencyHint: 'Only changes the symbol shown: amounts are not converted.',
        currencies: currencyLabels,
        preferencesSaved: 'Preferences saved.',
        save: 'Save',
        password: 'Password',
        currentPassword: 'Current password',
        newPassword: 'New password',
        changePassword: 'Change password',
        passwordChanged: 'Password changed. Your other devices were logged out.',
        passwordResetSent: (email: string) =>
            `An email was just sent to ${email}, with a link to choose a new password. It is valid for one hour.`,
        sessions: 'Signed-in devices',
        email: 'Email address',
        newEmail: 'New email address',
        changeEmail: 'Change email address',
        emailChangeSent: (email: string) =>
            `An email was just sent to ${email}, with a link to confirm it. It is valid for one hour: your current address is kept until then.`,
    },
    sessions: {
        title: 'Signed-in devices',
        backToProfile: 'Profile',
        // Each part only when recognized
        device: (browser: string | null, os: string | null) =>
            browser && os ? `${browser} on ${os}` : (browser ?? os ?? 'Unknown device'),
        signedInOn: (date: string) => `Signed in on ${date}`,
        lastActiveOn: (date: string) => `Last active on ${date}`,
        thisDevice: 'This device',
        logout: 'Log out',
        logoutOthers: 'Log out all other devices',
    },
    transaction: {
        types: transactionTypes,
        categories: categoryLabels,
        categoryTotals: categoryTotalLabels,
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
    // Under every field where a password is chosen, ticked off as it is typed
    passwordRules: {
        length: 'At least 8 characters',
        uppercase: 'An uppercase letter',
        lowercase: 'A lowercase letter',
        digit: 'A digit',
        special: 'A special character (neither a letter nor a digit)',
    },
    // The messages under the fields a form refuses, before sending
    validation: {
        TRANSACTION_DATE_REQUIRED: 'Choose a day.',
        TRANSACTION_NAME_REQUIRED: 'Enter a name.',
        TRANSACTION_AMOUNT_REQUIRED: 'Enter an amount.',
        TRANSACTION_AMOUNT_TOO_SMALL: 'The amount must be greater than zero.',
        TRANSACTION_CATEGORY_REQUIRED: 'Choose a category.',
        EMAIL_REQUIRED: 'Enter your email.',
        EMAIL_INVALID: 'Enter a valid email, such as name@example.com.',
        PASSWORD_REQUIRED: 'Enter your password.',
        EMAIL_UNCHANGED: 'This is already your email address.',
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
    errors: {
        messages: errorMessages,
        titles: errorTitles,
        defaultTitle: 'Something went wrong',
    },
};

export type Translations = typeof en;
