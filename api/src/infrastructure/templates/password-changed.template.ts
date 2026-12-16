import { noticeLayout } from './layouts/notice.layout.js';

// Sent once the password was changed from the profile. Nothing to click for now: the way to take the account back, a
// password reset, doesn't exist yet
export const passwordChangedTemplate: Record<'en' | 'fr', () => { subject: string; html: string }> = {
    en: () => ({
        subject: 'Your password was changed',
        html: noticeLayout({
            language: 'en',
            title: 'Your password was changed',
            text: 'The password of your Ledge account was just changed, and your other devices were logged out.',
            note: "If you didn't make this change, someone else knows your password and was signed in to your account.",
        }),
    }),
    fr: () => ({
        subject: 'Votre mot de passe a été modifié',
        html: noticeLayout({
            language: 'fr',
            title: 'Votre mot de passe a été modifié',
            text: "Le mot de passe de votre compte Ledge vient d'être modifié, et vos autres appareils ont été déconnectés.",
            note: "Si vous n'êtes pas à l'origine de ce changement, quelqu'un d'autre connaît votre mot de passe et était connecté à votre compte.",
        }),
    }),
};
