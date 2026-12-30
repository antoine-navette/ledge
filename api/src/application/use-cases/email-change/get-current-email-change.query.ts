import type { EmailChangeRepository } from '../../../domain/repositories/email-change.repository.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';

// The email change a link leads to, so that its page can show the new email before it is confirmed, or tell right away
// that the link can't be used anymore
export class GetCurrentEmailChangeQuery {
    constructor(
        private emailChangeRepository: EmailChangeRepository,
        private tokenHasher: TokenHasher,
    ) {}

    execute = async (token: string) => {
        const now = new Date();

        const emailChange = await this.emailChangeRepository.findByTokenHash(this.tokenHasher.hash(token));
        if (!emailChange) return [null, 'EMAIL_CHANGE_NOT_FOUND'] as const;
        // Tested here rather than through complete(), which also changes the email: the two checks may diverge
        if (emailChange.isExpired(now)) return [null, 'EMAIL_CHANGE_EXPIRED'] as const;

        return [emailChange, null] as const;
    };
}
