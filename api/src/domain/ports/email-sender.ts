import type { User } from '../entities/user.js';
import type { Registration } from '../entities/registration.js';
import type { PasswordReset } from '../entities/password-reset.js';
import type { Email } from '../value-objects/email.js';

// One method per email, named after its intent: the content, the language and the sender are the implementation's
// concern
export interface EmailSender {
    // The link to finish creating the account, in the language of the browser that asked for it. The token comes with
    // its registration, which only stores its hash
    sendRegistration: (registration: Registration & { token: string }) => Promise<void>;
    // Instead of the link, when the email already has an account: in the language of that account, its owner being the
    // one reading
    sendAccountAlreadyExists: (user: User) => Promise<void>;
    // The link to choose a new password, in the language of the account it resets. The token comes with its request,
    // which only stores its hash
    sendPasswordReset: (passwordReset: PasswordReset & { token: string }, user: User) => Promise<void>;
    // Instead of the link, when no account uses the email: in the language of the browser that asked, as there is no
    // account to take it from
    sendAccountNotFound: (email: Email, locale: User['preferences']['locale']) => Promise<void>;
    // After the password was changed, so that its owner learns it if it wasn't them
    sendPasswordChanged: (user: User) => Promise<void>;
}
