import { http } from '../config/http.ts';
import type { User } from '../entities/User.ts';
import { UserMapper } from '../mappers/UserMapper.ts';
import { request } from './helpers/request.ts';

export const requestRegistration = async (email: string, locale: User['preferences']['locale']) => {
    const [, code] = await request(http.POST('/registrations', { body: { email, locale } }));
    return code;
};

export const completeRegistration = async (token: string, password: string) => {
    const [data, code] = await request(http.POST('/registrations/complete', { body: { token, password } }));
    if (code) return [null, code] as const;

    return [UserMapper.toEntity(data), null] as const;
};
