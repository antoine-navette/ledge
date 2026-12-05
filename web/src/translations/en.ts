import type { ErrorCode } from '../constants/errors.ts';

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

// The reference language: its shape is the type every other language must follow, so that a missing text fails the
// build. Grouped by screen, with what comes back everywhere in common
export const en = {
    common: {
        loading: 'Loading...',
        back: 'Back',
        retry: 'Retry',
        email: 'Email',
        password: 'Password',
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
        profile: 'Profile',
        logout: 'Logout',
        loggingOut: 'Logging out...',
    },
    dateNavigator: {
        previous: 'Previous',
        today: 'Today',
        next: 'Next',
    },
    errors: {
        messages: errorMessages,
        titles: errorTitles,
        defaultTitle: 'Something went wrong',
    },
};

export type Translations = typeof en;
