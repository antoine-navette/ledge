import { emailLayout } from './layouts/email.layout.js';

// Sent instead of the confirmation link when another account already uses the new email: the form answers the same
// either way, so only the owner of the address learns that it is used
export const emailAlreadyInUseTemplate: Record<'en' | 'fr', (link: string) => { subject: string; html: string }> = {
    en: (link) => ({
        subject: 'Your email address is already in use',
        html: emailLayout({
            language: 'en',
            title: 'Your email address is already in use',
            text: 'Someone asked to move another Ledge account to this email address, but your account already uses it. If it was you, you can simply log in to this one.',
            button: {
                label: 'Log in',
                link,
                fallback: "If the button doesn't work, copy this link into your browser:",
            },
            note: "If you didn't ask for it, you can ignore this email: nothing has changed on your account.",
        }),
    }),
    fr: (link) => ({
        subject: 'Votre adresse email est déjà utilisée',
        html: emailLayout({
            language: 'fr',
            title: 'Votre adresse email est déjà utilisée',
            text: "Quelqu'un a demandé à déplacer un autre compte Ledge vers cette adresse email, mais votre compte l'utilise déjà. Si c'était vous, il vous suffit de vous connecter à celui-ci.",
            button: {
                label: 'Se connecter',
                link,
                fallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
            },
            note: "Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email : rien n'a changé sur votre compte.",
        }),
    }),
};
