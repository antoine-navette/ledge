import { useState } from 'react';
import { Link } from 'react-router-dom';
import { logout } from '../services/session.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';

// Shown by a visitor's page (login, register, forgot password) opened signed in, instead of its form: the user stays
// where they asked to go and chooses what follows, rather than being sent home without knowing why. Once logged out,
// the page shows its form
const AlreadySignedIn = () => {
    const auth = useAuth();
    const { t } = useLocale();

    const [state, setState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    // Only rendered signed in
    if (!auth.session) return;

    const handleLogout = async () => {
        setState({ status: 'loading' });

        // As on the profile: on failure, the user is still signed in
        const code = await logout();
        if (code) {
            setState({ status: 'error', code });
            return;
        }

        auth.setSession(null);
    };

    return (
        <div className="space-y-6 text-center text-gray-700">
            <p>
                {t.alreadySignedIn.signedInAs}
                <br />
                <span className="font-medium text-gray-800 break-all">{auth.session.user.email}</span>
            </p>

            {state.status === 'error' && (
                <div className="p-3 rounded bg-red-50 text-red-600 text-sm font-medium border border-red-100">
                    {t.profile.logoutFailed(t.errors.messages[state.code])}
                </div>
            )}

            <div className="flex flex-col gap-3">
                <Link
                    to="/"
                    className="w-full text-white font-semibold py-2 px-4 rounded transition select-none duration-200 bg-blue-600 hover:bg-blue-700"
                >
                    {t.alreadySignedIn.home}
                </Link>
                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={state.status === 'loading'}
                    className="w-full py-2 px-4 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 cursor-pointer transition disabled:opacity-50 select-none"
                >
                    {state.status === 'loading' ? t.profile.loggingOut : t.profile.logout}
                </button>
            </div>
        </div>
    );
};

export default AlreadySignedIn;
