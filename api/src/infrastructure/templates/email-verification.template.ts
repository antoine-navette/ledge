// One version per language, so that a missing translation fails the build
export const emailVerificationTemplate: Record<'en' | 'fr', (link: string) => { subject: string; html: string }> = {
    en: (link) => ({
        subject: 'Please verify your email address',
        html: `Click here to verify your email address: <a href="${link}">verify email</a>. This link will expire in 1 hour.`,
    }),
    fr: (link) => ({
        subject: 'Veuillez vérifier votre adresse email',
        html: `Cliquez ici pour vérifier votre adresse email : <a href="${link}">vérifier l'email</a>. Ce lien expire dans 1 heure.`,
    }),
};
