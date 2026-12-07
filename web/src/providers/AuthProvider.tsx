import { type ReactNode, useCallback, useEffect, useState } from 'react';
import type { User } from '../entities/User';
import { AuthContext } from '../contexts/AuthContext.ts';
import { me } from '../services/user.ts';
import { onUnauthorized } from '../services/helpers/request.ts';
import ErrorPage from '../pages/ErrorPage.tsx';
import { useLocale } from '../hooks/useLocale.ts';

// Children are only rendered once the session is known, so the rest of the app never deals with loading or errors
export const AuthProvider = ({ children }: { children: ReactNode }) => {
    // Before the session is known, so in the browser's locale
    const { t } = useLocale();

    // Without a session, me() never returns: the onUnauthorized callback sets a null user instead. So any code it
    // returns says nothing about the session (network, server, rate limit) and must not be mistaken for being logged out
    const [state, setState] = useState<
        | { status: 'loading' }
        | { status: 'error'; code: NonNullable<Awaited<ReturnType<typeof me>>[1]> }
        | { status: 'success'; user: User | null }
    >({ status: 'loading' });

    // Stable across renders, since the onUnauthorized effect depends on it
    const setUser = useCallback((user: User | null) => setState({ status: 'success', user }), []);

    useEffect(() => {
        const initAuth = async () => {
            const [user, code] = await me();
            if (code) return setState({ status: 'error', code });

            setUser(user);
        };

        void initAuth();
    }, [setUser]);

    // Any UNAUTHORIZED answer means the session is gone: the guards then redirect to the login page
    useEffect(() => onUnauthorized(() => setUser(null)), [setUser]);

    if (state.status === 'loading') {
        return <div className="flex flex-col flex-1 items-center justify-center p-4">{t.common.loading}</div>;
    }

    if (state.status === 'error') {
        return <ErrorPage code={state.code} hideBack />;
    }

    return <AuthContext.Provider value={{ user: state.user, setUser }}>{children}</AuthContext.Provider>;
};
