import { http } from '../config/http.ts';
import type { User } from '../entities/User.ts';
import { RegistrationMapper } from '../mappers/RegistrationMapper.ts';
import { UserMapper } from '../mappers/UserMapper.ts';
import { request } from './helpers/request.ts';

// The link's token is a credential: sent in the Authorization header, never in the URL nor in the body
const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

export const requestRegistration = async (email: string, locale: User['preferences']['locale']) => {
    const [, code] = await request(http.POST('/registrations', { body: { email, locale } }));
    return code;
};

export const getCurrentRegistration = async (token: string) => {
    const [data, code] = await request(http.GET('/registrations/current', { params: { header: bearer(token) } }));
    if (code) return [null, code] as const;

    return [RegistrationMapper.toEntity(data), null] as const;
};

export const completeRegistration = async (token: string, password: string) => {
    const [data, code] = await request(
        http.POST('/registrations/current/complete', { params: { header: bearer(token) }, body: { password } }),
    );
    if (code) return [null, code] as const;

    return [UserMapper.toEntity(data), null] as const;
};
