import { http } from '../config/http.ts';
import type { User } from '../entities/User.ts';
import { PasswordResetMapper } from '../mappers/PasswordResetMapper.ts';
import { UserMapper } from '../mappers/UserMapper.ts';
import { request } from './helpers/request.ts';

// The link's token is a credential: sent in the Authorization header, never in the URL nor in the body
const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

// The locale is only used when no account has the email, for the email saying so: an account's own is used otherwise
export const requestPasswordReset = async (email: string, locale: User['preferences']['locale']) => {
    const [, code] = await request(http.POST('/password-resets', { body: { email, locale } }));
    return code;
};

export const getCurrentPasswordReset = async (token: string) => {
    const [data, code] = await request(http.GET('/password-resets/current', { params: { header: bearer(token) } }));
    if (code) return [null, code] as const;

    return [PasswordResetMapper.toEntity(data), null] as const;
};

export const completePasswordReset = async (token: string, password: string) => {
    const [data, code] = await request(
        http.POST('/password-resets/current/complete', { params: { header: bearer(token) }, body: { password } }),
    );
    if (code) return [null, code] as const;

    return [UserMapper.toEntity(data), null] as const;
};
