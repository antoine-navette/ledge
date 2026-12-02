import type { User } from '../entities/user.js';

// One method per email, named after its intent: the content, the language and the sender are the implementation's
// concern
export interface EmailSender {
    sendEmailVerification: (user: User, token: string) => Promise<void>;
}
