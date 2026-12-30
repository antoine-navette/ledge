import { emailLayout } from './layouts/email.layout.js';

// Sent once the password was changed, from the profile or through a reset. Its button starts a reset: whoever didn't
// make the change takes the account back by choosing a new password, once their mailbox is safe again: a reset sends
// its link there
export const passwordChangedTemplate: Record<'en' | 'fr', (link: string) => { subject: string; html: string }> = {
    en: (link) => ({
        subject: 'Your password was changed',
        html: emailLayout({
            language: 'en',
            title: 'Your password was changed',
            text: 'The password of your Ledge account was just changed, and your other devices were logged out.',
            button: {
                label: 'Reset my password',
                link,
                fallback: "If the button doesn't work, copy this link into your browser:",
            },
            note: "If you didn't make this change, someone else knows your password or has access to this mailbox: secure your mailbox first, then reset your password.",
        }),
    }),
    fr: (link) => ({
        subject: 'Votre mot de passe a été modifié',
        html: emailLayout({
            language: 'fr',
            title: 'Votre mot de passe a été modifié',
            text: "Le mot de passe de votre compte Ledge vient d'être modifié, et vos autres appareils ont été déconnectés.",
            button: {
                label: 'Réinitialiser mon mot de passe',
                link,
                fallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
            },
            note: "Si vous n'êtes pas à l'origine de ce changement, quelqu'un d'autre connaît votre mot de passe ou a accès à cette boîte mail : sécurisez d'abord votre boîte mail, puis réinitialisez votre mot de passe.",
        }),
    }),
};
