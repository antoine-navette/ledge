import { http } from '../config/http.ts';
import { EmailChangeMapper } from '../mappers/EmailChangeMapper.ts';
import { UserMapper } from '../mappers/UserMapper.ts';
import { request } from './helpers/request.ts';

// The link's token is a credential: sent in the Authorization header, never in the URL nor in the body
const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

export const requestEmailChange = async (email: string, currentPassword: string) => {
    const [, code] = await request(http.POST('/email-changes', { body: { email, currentPassword } }));
    return code;
};

export const getCurrentEmailChange = async (token: string) => {
    const [data, code] = await request(http.GET('/email-changes/current', { params: { header: bearer(token) } }));
    if (code) return [null, code] as const;

    return [EmailChangeMapper.toEntity(data), null] as const;
};

export const completeEmailChange = async (token: string) => {
    const [data, code] = await request(
        http.POST('/email-changes/current/complete', { params: { header: bearer(token) } }),
    );
    if (code) return [null, code] as const;

    return [UserMapper.toEntity(data), null] as const;
};
