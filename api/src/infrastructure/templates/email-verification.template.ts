import { emailLayout } from './layouts/email.layout.js';

// One version per language, so that a missing translation fails the build
export const emailVerificationTemplate: Record<'en' | 'fr', (link: string) => { subject: string; html: string }> = {
    en: (link) => ({
        subject: 'Verify your email address',
        html: emailLayout({
            language: 'en',
            title: 'Verify your email address',
            text: 'Click the button below to confirm that this email address is yours.',
            button: { label: 'Verify my email', link },
            note: "This link expires in 1 hour. If you didn't ask for it, you can ignore this email.",
            fallback: "If the button doesn't work, copy this link into your browser:",
        }),
    }),
    fr: (link) => ({
        subject: 'Vérifiez votre adresse email',
        html: emailLayout({
            language: 'fr',
            title: 'Vérifiez votre adresse email',
            text: 'Cliquez sur le bouton ci-dessous pour confirmer que cette adresse email est bien la vôtre.',
            button: { label: 'Vérifier mon email', link },
            note: "Ce lien expire dans 1 heure. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email.",
            fallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur\u00a0:',
        }),
    }),
};
