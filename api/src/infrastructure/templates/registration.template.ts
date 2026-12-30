import { emailLayout } from './layouts/email.layout.js';

// One version per language, so that a missing translation fails the build
export const registrationTemplate: Record<'en' | 'fr', (link: string) => { subject: string; html: string }> = {
    en: (link) => ({
        subject: 'Finish creating your account',
        html: emailLayout({
            language: 'en',
            title: 'Create your account',
            text: 'Click the button below to choose your password and finish creating your account.',
            button: {
                label: 'Create my account',
                link,
                fallback: "If the button doesn't work, copy this link into your browser:",
            },
            note: "This link expires in 1 hour. If you didn't ask for it, you can ignore this email.",
        }),
    }),
    fr: (link) => ({
        subject: 'Finalisez la création de votre compte',
        html: emailLayout({
            language: 'fr',
            title: 'Créez votre compte',
            text: 'Cliquez sur le bouton ci-dessous pour choisir votre mot de passe et terminer la création de votre compte.',
            button: {
                label: 'Créer mon compte',
                link,
                fallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
            },
            note: "Ce lien expire dans 1 heure. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email.",
        }),
    }),
};
