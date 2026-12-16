import { http } from '../config/http.ts';
import type { User } from '../entities/User.ts';
import { UserMapper } from '../mappers/UserMapper.ts';
import { request } from './helpers/request.ts';

export const me = async () => {
    const [data, code] = await request(http.GET('/users/me'));
    if (code) return [null, code] as const;

    return [UserMapper.toEntity(data), null] as const;
};

export const changePassword = async (currentPassword: string, newPassword: string) => {
    const [, code] = await request(http.PUT('/users/me/password', { body: { currentPassword, newPassword } }));
    return code;
};

export const updatePreferences = async (preferences: User['preferences']) => {
    const [data, code] = await request(http.PUT('/users/me/preferences', { body: preferences }));
    if (code) return [null, code] as const;

    return [UserMapper.toEntity(data), null] as const;
};
