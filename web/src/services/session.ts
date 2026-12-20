import { http } from '../config/http.ts';
import { SessionMapper } from '../mappers/SessionMapper.ts';
import { UserMapper } from '../mappers/UserMapper.ts';
import { request } from './helpers/request.ts';

export const login = async (email: string, password: string) => {
    const [data, code] = await request(http.POST('/sessions', { body: { email, password } }));
    if (code) return [null, code] as const;

    return [{ ...SessionMapper.toEntity(data), user: UserMapper.toEntity(data.user) }, null] as const;
};

export const getCurrentSession = async () => {
    const [data, code] = await request(http.GET('/sessions/current'));
    if (code) return [null, code] as const;

    return [{ ...SessionMapper.toEntity(data), user: UserMapper.toEntity(data.user) }, null] as const;
};

export const logout = async () => {
    const [, code] = await request(http.DELETE('/sessions/current'));
    return code;
};
