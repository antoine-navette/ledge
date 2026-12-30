import type { EmailChange } from '../entities/email-change.js';

export interface EmailChangeRepository {
    // One pending request per account: another one already holds it
    create: (emailChange: EmailChange) => Promise<'EMAIL_CHANGE_ALREADY_EXISTS' | null>;
    findByUserId: (userId: EmailChange['userId']) => Promise<EmailChange | null>;
    findByTokenHash: (tokenHash: EmailChange['tokenHash']) => Promise<EmailChange | null>;
    delete: (emailChange: EmailChange) => Promise<void>;
}
