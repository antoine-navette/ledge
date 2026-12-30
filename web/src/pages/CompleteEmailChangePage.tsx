import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { completeEmailChange, getCurrentEmailChange } from '../services/emailChange.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import type { EmailChange } from '../entities/EmailChange.ts';
import type { User } from '../entities/User.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';

// Works signed in or not, on any device: the link is opened where the email is read, often a phone that isn't signed in
const CompleteEmailChangePage = () => {
    const auth = useAuth();
    const { t } = useLocale();

    // In the fragment, which the browser never sends: the token stays out of the servers' logs, and is only sent in a
    // header
    const token = useLocation().hash.slice(1);

    // Two states: the email change the link leads to, loaded on arrival, then its confirmation
    const [state, setState] = useState<
        { status: 'loading' } | { status: 'success'; emailChange: EmailChange } | { status: 'error'; code: ErrorCode }
    >(
        // A link cut short, or the page opened by hand: nothing to look for
        token ? { status: 'loading' } : { status: 'error', code: 'EMAIL_CHANGE_NOT_FOUND' },
    );
    const [submitState, setSubmitState] = useState<
        | { status: 'idle' }
        | { status: 'loading' }
        | { status: 'success'; user: User }
        | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    useEffect(() => {
        if (!token) return;

        let ignore = false;

        const fetchData = async () => {
            const [emailChange, code] = await getCurrentEmailChange(token);
            if (ignore) return;
            if (code) {
                setState({ status: 'error', code });
                return;
            }

            setState({ status: 'success', emailChange });
        };
        void fetchData();

        return () => {
            ignore = true;
        };
    }, [token]);

    // A button rather than on arrival: a mail client opening links to check them must not confirm on its own
    const handleConfirm = async () => {
        setSubmitState({ status: 'loading' });

        const [user, code] = await completeEmailChange(token);
        if (code) {
            setSubmitState({ status: 'error', code });
            return;
        }

        // Signed in to this account here: its session is kept, only its user changed. A session of another account is
        // left alone
        if (auth.session?.user.id === user.id) auth.setSession({ ...auth.session, user });
        setSubmitState({ status: 'success', user });
    };

    // The link can't be used anymore, found on arrival or, if it expired meanwhile, on confirm: only a new one helps
    const unusableLinkCode = [state, submitState]
        .map((s) => (s.status === 'error' ? s.code : null))
        .find((code) => code === 'EMAIL_CHANGE_NOT_FOUND' || code === 'EMAIL_CHANGE_EXPIRED');

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">{t.completeEmailChange.title}</h2>

                {submitState.status === 'success' ? (
                    <div className="space-y-6 text-center">
                        <p className="text-green-600">{t.completeEmailChange.changed(submitState.user.email)}</p>
                        {/* The profile asks to sign in first if needed, then comes back to it */}
                        <Link to="/profile" className="text-blue-600 hover:underline font-medium">
                            {t.completeEmailChange.goToProfile}
                        </Link>
                    </div>
                ) : unusableLinkCode ? (
                    <div className="space-y-6 text-center">
                        <div className="p-3 rounded bg-red-50 text-red-600 text-sm font-medium border border-red-100">
                            {t.errors.messages[unusableLinkCode]}
                        </div>
                        {/* A new link is asked from the profile, signed in */}
                        <Link to="/profile" className="text-blue-600 hover:underline font-medium">
                            {t.completeEmailChange.requestNewLink}
                        </Link>
                    </div>
                ) : state.status === 'loading' ? (
                    <p className="text-center text-gray-500">{t.common.loading}</p>
                ) : state.status === 'error' ? (
                    <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                        {t.errors.messages[state.code]}
                    </div>
                ) : (
                    <div className="space-y-6">
                        <p className="text-gray-700 text-center">
                            {t.completeEmailChange.description}{' '}
                            <span className="font-medium text-gray-800 break-all">{state.emailChange.email}</span>
                        </p>

                        {submitState.status === 'error' && (
                            <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                                {t.errors.messages[submitState.code]}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={handleConfirm}
                            disabled={submitState.status === 'loading'}
                            className={`w-full text-white font-semibold py-2 px-4 rounded transition select-none duration-200
                                ${submitState.status === 'loading' ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'}`}
                        >
                            {submitState.status === 'loading' ? t.common.saving : t.completeEmailChange.submit}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CompleteEmailChangePage;
