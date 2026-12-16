import type { User } from '../entities/user.js';
import type { Registration } from '../entities/registration.js';

// One method per email, named after its intent: the content, the language and the sender are the implementation's
// concern
export interface EmailSender {
    // The link to finish creating the account, in the language of the browser that asked for it. The token comes with
    // its registration, which only stores its hash
    sendRegistration: (registration: Registration & { token: string }) => Promise<void>;
    // Instead of the link, when the email already has an account: in the language of that account, its owner being the
    // one reading
    sendAccountAlreadyExists: (user: User) => Promise<void>;
    // After the password was changed, so that its owner learns it if it wasn't them
    sendPasswordChanged: (user: User) => Promise<void>;
}
