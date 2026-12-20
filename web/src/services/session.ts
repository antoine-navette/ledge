import { http } from '../config/http.ts';
import { SessionMapper } from '../mappers/SessionMapper.ts';
import { UserMapper } from '../mappers/UserMapper.ts';
import { request } from './helpers/request.ts';

export const login = async (email: string, password: string, remember: boolean) => {
    const [data, code] = await request(http.POST('/sessions', { body: { email, password, remember } }));
    if (code) return [null, code] as const;

    return [{ ...SessionMapper.toEntity(data), user: UserMapper.toEntity(data.user) }, null] as const;
};

export const getCurrentSession = async () => {
    const [data, code] = await request(http.GET('/sessions/current'));
    if (code) return [null, code] as const;

    return [{ ...SessionMapper.toEntity(data), user: UserMapper.toEntity(data.user) }, null] as const;
};

export const getUserSessions = async () => {
    const [data, code] = await request(http.GET('/sessions'));
    if (code) return [null, code] as const;

    return [data.map(SessionMapper.toEntity), null] as const;
};

export const deleteSession = async (id: string) => {
    const [, code] = await request(http.DELETE('/sessions/{id}', { params: { path: { id } } }));
    return code;
};

export const deleteOtherSessions = async () => {
    const [, code] = await request(http.DELETE('/sessions/others'));
    return code;
};

export const logout = async () => {
    const [, code] = await request(http.DELETE('/sessions/current'));
    return code;
};
