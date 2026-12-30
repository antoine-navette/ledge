import { emailLayout } from './layouts/email.layout.js';

// Sent instead of the password reset link when no account uses the email: the form answers the same either way, so
// only the owner of the address learns that it has no account. Also helps whoever typed another address of theirs
export const accountNotFoundTemplate: Record<'en' | 'fr', (link: string) => { subject: string; html: string }> = {
    en: (link) => ({
        subject: 'No account with this address',
        html: emailLayout({
            language: 'en',
            title: 'No account with this address',
            text: 'Someone asked to reset the password of a Ledge account with this email address, but no account uses it. If it was you, you may have signed up with another address, or you can create an account.',
            button: {
                label: 'Create an account',
                link,
                fallback: "If the button doesn't work, copy this link into your browser:",
            },
            note: "If you didn't ask for it, you can ignore this email.",
        }),
    }),
    fr: (link) => ({
        subject: 'Aucun compte avec cette adresse',
        html: emailLayout({
            language: 'fr',
            title: 'Aucun compte avec cette adresse',
            text: "Une réinitialisation du mot de passe d'un compte Ledge a été demandée avec cette adresse email, mais aucun compte ne l'utilise. Si c'était vous, vous vous êtes peut-être inscrit avec une autre adresse, ou vous pouvez créer un compte.",
            button: {
                label: 'Créer un compte',
                link,
                fallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
            },
            note: "Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email.",
        }),
    }),
};
