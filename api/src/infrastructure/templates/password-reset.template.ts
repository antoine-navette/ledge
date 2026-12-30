import { emailLayout } from './layouts/email.layout.js';

export const passwordResetTemplate: Record<'en' | 'fr', (link: string) => { subject: string; html: string }> = {
    en: (link) => ({
        subject: 'Choose a new password',
        html: emailLayout({
            language: 'en',
            title: 'Choose a new password',
            text: 'Someone asked to reset the password of your Ledge account. Click the button below to choose a new one.',
            button: {
                label: 'Choose a new password',
                link,
                fallback: "If the button doesn't work, copy this link into your browser:",
            },
            note: "This link expires in 1 hour. If you didn't ask for it, you can ignore this email: your password hasn't changed.",
        }),
    }),
    fr: (link) => ({
        subject: 'Choisissez un nouveau mot de passe',
        html: emailLayout({
            language: 'fr',
            title: 'Choisissez un nouveau mot de passe',
            text: 'Une réinitialisation du mot de passe de votre compte Ledge a été demandée. Cliquez sur le bouton ci-dessous pour en choisir un nouveau.',
            button: {
                label: 'Choisir un nouveau mot de passe',
                link,
                fallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
            },
            note: "Ce lien expire dans 1 heure. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email : votre mot de passe n'a pas changé.",
        }),
    }),
};
