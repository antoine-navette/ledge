import type { Transporter } from 'nodemailer';
import type { User } from '../../domain/entities/user.js';
import type { EmailSender } from '../../domain/ports/email-sender.js';
import type { Registration } from '../../domain/entities/registration.js';
import type { PasswordReset } from '../../domain/entities/password-reset.js';
import type { EmailChange } from '../../domain/entities/email-change.js';
import type { Email } from '../../domain/value-objects/email.js';
import { registrationTemplate } from '../templates/registration.template.js';
import { accountAlreadyExistsTemplate } from '../templates/account-already-exists.template.js';
import { passwordChangedTemplate } from '../templates/password-changed.template.js';
import { passwordResetTemplate } from '../templates/password-reset.template.js';
import { accountNotFoundTemplate } from '../templates/account-not-found.template.js';
import { emailChangeTemplate } from '../templates/email-change.template.js';
import { emailAlreadyInUseTemplate } from '../templates/email-already-in-use.template.js';
import { emailChangedTemplate } from '../templates/email-changed.template.js';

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

    sendRegistration = async (registration: Registration & { token: string }) => {
        const { subject, html } = registrationTemplate[LANGUAGES[registration.locale]](
            // In the fragment, which browsers never send: the token stays out of every server's logs
            `${this.webUrl}/register/complete#${registration.token}`,
        );

        await this.transporter.sendMail({ from: this.from, to: registration.email.toString(), subject, html });
    };

    sendAccountAlreadyExists = async (user: User) => {
        const { subject, html } = accountAlreadyExistsTemplate[LANGUAGES[user.preferences.locale]](
            `${this.webUrl}/login`,
        );

        await this.transporter.sendMail({ from: this.from, to: user.email.toString(), subject, html });
    };

    sendPasswordReset = async (passwordReset: PasswordReset & { token: string }, user: User) => {
        const { subject, html } = passwordResetTemplate[LANGUAGES[user.preferences.locale]](
            // In the fragment, which browsers never send: the token stays out of every server's logs
            `${this.webUrl}/reset-password#${passwordReset.token}`,
        );

        await this.transporter.sendMail({ from: this.from, to: passwordReset.email.toString(), subject, html });
    };

    sendAccountNotFound = async (email: Email, locale: User['preferences']['locale']) => {
        const { subject, html } = accountNotFoundTemplate[LANGUAGES[locale]](`${this.webUrl}/register`);

        await this.transporter.sendMail({ from: this.from, to: email.toString(), subject, html });
    };

    sendPasswordChanged = async (user: User) => {
        const { subject, html } = passwordChangedTemplate[LANGUAGES[user.preferences.locale]](
            `${this.webUrl}/forgot-password`,
        );

        await this.transporter.sendMail({ from: this.from, to: user.email.toString(), subject, html });
    };

    sendEmailChange = async (emailChange: EmailChange & { token: string }, user: User) => {
        const { subject, html } = emailChangeTemplate[LANGUAGES[user.preferences.locale]](
            // In the fragment, which browsers never send: the token stays out of every server's logs
            `${this.webUrl}/email-change/complete#${emailChange.token}`,
        );

        await this.transporter.sendMail({ from: this.from, to: emailChange.email.toString(), subject, html });
    };

    sendEmailAlreadyInUse = async (user: User) => {
        const { subject, html } = emailAlreadyInUseTemplate[LANGUAGES[user.preferences.locale]](`${this.webUrl}/login`);

        await this.transporter.sendMail({ from: this.from, to: user.email.toString(), subject, html });
    };

    sendEmailChanged = async (user: User, previousEmail: Email) => {
        const { subject, html } = emailChangedTemplate[LANGUAGES[user.preferences.locale]](user.email.toString());

        await this.transporter.sendMail({ from: this.from, to: previousEmail.toString(), subject, html });
    };
}
