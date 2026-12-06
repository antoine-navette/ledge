import { http } from '../config/http.ts';
import { request } from './helpers/request.ts';

export const requestEmailVerification = async () => {
    const [, code] = await request(http.POST('/email-verifications'));
    return code;
};

export const verifyEmail = async (token: string) => {
    const [, code] = await request(http.POST('/email-verifications/{token}/verify', { params: { path: { token } } }));
    return code;
};
