import type { User } from '../../../domain/entities/user.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';

export class UpdatePreferencesCommand {
    constructor(private userRepository: UserRepository) {}

    // Takes the User rather than its id, like RequestEmailVerificationCommand: isAuthenticated already loaded it
    execute = async (user: User, preferences: User['preferences']) => {
        const now = new Date();

        const updated = user.updatePreferences(preferences, now);
        await this.userRepository.save(updated);

        return updated;
    };
}
