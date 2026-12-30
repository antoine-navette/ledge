import { emailLayout } from './layouts/email.layout.js';

// Sent to the new email: following its link is what proves control of it, so the account keeps its email until then
export const emailChangeTemplate: Record<'en' | 'fr', (link: string) => { subject: string; html: string }> = {
    en: (link) => ({
        subject: 'Confirm your new email address',
        html: emailLayout({
            language: 'en',
            title: 'Confirm your new email address',
            text: 'Someone asked to use this email address for a Ledge account. Click the button below to confirm it.',
            button: {
                label: 'Confirm my new email',
                link,
                fallback: "If the button doesn't work, copy this link into your browser:",
            },
            note: "This link expires in 1 hour. If you didn't ask for it, you can ignore this email: nothing will change.",
        }),
    }),
    fr: (link) => ({
        subject: 'Confirmez votre nouvelle adresse email',
        html: emailLayout({
            language: 'fr',
            title: 'Confirmez votre nouvelle adresse email',
            text: "Quelqu'un a demandé à utiliser cette adresse email pour un compte Ledge. Cliquez sur le bouton ci-dessous pour la confirmer.",
            button: {
                label: 'Confirmer ma nouvelle adresse',
                link,
                fallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
            },
            note: "Ce lien expire dans 1 heure. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email : rien ne changera.",
        }),
    }),
};
