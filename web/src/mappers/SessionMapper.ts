import Bowser from 'bowser';
import type { components } from '../../types.gen.ts';
import type { Session } from '../entities/Session.ts';

// The types a device is shown with: anything else (a TV, a bot) as an unknown one
const DEVICE_TYPES = ['desktop', 'mobile', 'tablet'] as const;

export const SessionMapper = {
    toEntity: (schema: components['schemas']['Session']): Session => {
        // Kept raw by the API, so that what is read from it can change without touching the stored sessions
        const userAgent = schema.userAgent ? Bowser.parse(schema.userAgent) : null;

        return {
            id: schema.id,
            userId: schema.userId,
            // Empty rather than missing when Bowser doesn't recognize them
            browser: userAgent?.browser.name || null,
            os: userAgent?.os.name || null,
            deviceType: DEVICE_TYPES.find((type) => type === userAgent?.platform.type) ?? null,
            persistent: schema.persistent,
            expiresAt: new Date(schema.expiresAt),
            createdAt: new Date(schema.createdAt),
            updatedAt: new Date(schema.updatedAt),
        };
    },
};
