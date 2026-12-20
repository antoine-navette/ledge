import { type ReactNode, useCallback, useEffect, useState } from 'react';
import type { Session } from '../entities/Session.ts';
import type { User } from '../entities/User.ts';
import { AuthContext } from '../contexts/AuthContext.ts';
import { getCurrentSession } from '../services/session.ts';
import { onUnauthorized } from '../services/helpers/request.ts';
import ErrorPage from '../pages/ErrorPage.tsx';
import { useLocale } from '../hooks/useLocale.ts';

// Children are only rendered once the session is known, so the rest of the app never deals with loading or errors
export const AuthProvider = ({ children }: { children: ReactNode }) => {
    // Before the session is known, so in the browser's locale
    const { t } = useLocale();

    // Without a session, getCurrentSession() never returns: the onUnauthorized callback sets a null session instead. So
    // any code it returns says nothing about the session (network, server, rate limit) and must not be mistaken for
    // being logged out
    const [state, setState] = useState<
        | { status: 'loading' }
        | { status: 'error'; code: NonNullable<Awaited<ReturnType<typeof getCurrentSession>>[1]> }
        | { status: 'success'; session: (Session & { readonly user: User }) | null }
    >({ status: 'loading' });

    // Stable across renders, since the onUnauthorized effect depends on it
    const setSession = useCallback(
        (session: (Session & { readonly user: User }) | null) => setState({ status: 'success', session }),
        [],
    );

    useEffect(() => {
        const initAuth = async () => {
            const [session, code] = await getCurrentSession();
            if (code) return setState({ status: 'error', code });

            setSession(session);
        };

        void initAuth();
    }, [setSession]);

    // Any UNAUTHORIZED answer means the session is gone: the guards then redirect to the login page
    useEffect(() => onUnauthorized(() => setSession(null)), [setSession]);

    if (state.status === 'loading') {
        return <div className="flex flex-col flex-1 items-center justify-center p-4">{t.common.loading}</div>;
    }

    if (state.status === 'error') {
        return <ErrorPage code={state.code} hideBack />;
    }

    return <AuthContext.Provider value={{ session: state.session, setSession }}>{children}</AuthContext.Provider>;
};
