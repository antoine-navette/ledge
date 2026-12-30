import { emailLayout } from './layouts/email.layout.js';

// Sent to the previous email once the account moved to a new one, which it shows: its owner learns where the account
// went. No button: a reset would now go to the new email, so there is nothing this address can do
export const emailChangedTemplate: Record<'en' | 'fr', (email: string) => { subject: string; html: string }> = {
    en: (email) => ({
        subject: 'Your email address was changed',
        html: emailLayout({
            language: 'en',
            title: 'Your email address was changed',
            text: `Your Ledge account now uses the email address ${email}: this one will no longer receive its emails.`,
            note: "If you didn't make this change, someone else knows your password and has taken over your account.",
        }),
    }),
    fr: (email) => ({
        subject: 'Votre adresse email a été modifiée',
        html: emailLayout({
            language: 'fr',
            title: 'Votre adresse email a été modifiée',
            text: `Votre compte Ledge utilise désormais l'adresse email ${email} : celle-ci n'en recevra plus les emails.`,
            note: "Si vous n'êtes pas à l'origine de ce changement, quelqu'un d'autre connaît votre mot de passe et a pris le contrôle de votre compte.",
        }),
    }),
};
