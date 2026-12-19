import type { Registration } from '../../domain/entities/registration.js';
import type { RegistrationSchema } from '../schemas/resources/registration.schema.js';

export const RegistrationPresenter = {
    // Everything but the token's hash
    toSchema: (registration: Registration): RegistrationSchema => ({
        id: registration.id,
        email: registration.email.toString(),
        locale: registration.locale,
        expiresAt: registration.expiresAt.toISOString(),
        createdAt: registration.createdAt.toISOString(),
    }),
};
