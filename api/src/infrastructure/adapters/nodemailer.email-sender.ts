import type { Transporter } from 'nodemailer';
import type { User } from '../../domain/entities/user.js';
import type { EmailSender } from '../../domain/ports/email-sender.js';
import { emailVerificationTemplate } from '../templates/email-verification.template.js';

// The language of each locale: a Record, so that a new locale without one fails the build
const LANGUAGES: Record<User['preferences']['locale'], 'en' | 'fr'> = {
    'fr-FR': 'fr',
    'en-GB': 'en',
    'en-US': 'en',
};

export class NodemailerEmailSender implements EmailSender {
    constructor(
        private transporter: Transporter,
        private from: string,
        private webUrl: string,
    ) {}

    sendEmailVerification = async (user: User, token: string) => {
        const { subject, html } = emailVerificationTemplate[LANGUAGES[user.preferences.locale]](
            `${this.webUrl}/verify-email/${token}`,
        );

        await this.transporter.sendMail({ from: this.from, to: user.email, subject, html });
    };
}
