import { emailLayout } from './layouts/email.layout.js';

// Sent instead of the registration link when the email already has an account: the form answers the same either way,
// so only the owner of the address learns that it is used
export const accountAlreadyExistsTemplate: Record<'en' | 'fr', (link: string) => { subject: string; html: string }> = {
    en: (link) => ({
        subject: 'You already have an account',
        html: emailLayout({
            language: 'en',
            title: 'You already have an account',
            text: 'Someone asked to create an account with this email address, but you already have one. If it was you, you can simply log in.',
            button: {
                label: 'Log in',
                link,
                fallback: "If the button doesn't work, copy this link into your browser:",
            },
            note: "If you didn't ask for it, you can ignore this email: nothing has changed on your account.",
        }),
    }),
    fr: (link) => ({
        subject: 'Vous avez déjà un compte',
        html: emailLayout({
            language: 'fr',
            title: 'Vous avez déjà un compte',
            text: "Quelqu'un a demandé à créer un compte avec cette adresse email, mais vous en avez déjà un. Si c'était vous, il vous suffit de vous connecter.",
            button: {
                label: 'Se connecter',
                link,
                fallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
            },
            note: "Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email : rien n'a changé sur votre compte.",
        }),
    }),
};
