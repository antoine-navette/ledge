import { http } from '../config/http.ts';
import type { User } from '../entities/User.ts';
import { UserMapper } from '../mappers/UserMapper.ts';
import { request } from './helpers/request.ts';

export const register = async (email: string, password: string, locale: User['preferences']['locale']) => {
    const [data, code] = await request(http.POST('/auth/register', { body: { email, password, locale } }));
    if (code) return [null, code] as const;

    return [UserMapper.toEntity(data), null] as const;
};

export const login = async (email: string, password: string) => {
    const [data, code] = await request(http.POST('/auth/login', { body: { email, password } }));
    if (code) return [null, code] as const;

    return [UserMapper.toEntity(data), null] as const;
};

export const logout = async () => {
    const [, code] = await request(http.POST('/auth/logout'));
    return code;
};
