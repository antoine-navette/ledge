import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { completePasswordReset, getCurrentPasswordReset } from '../services/passwordReset.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import type { PasswordReset } from '../entities/PasswordReset.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';
import PasswordInput from '../components/PasswordInput.tsx';
import PasswordRules from '../components/PasswordRules.tsx';
import { User } from '../entities/User.ts';

// Works signed in too: the profile's "forgot password" sends its link while signed in
const ResetPasswordPage = () => {
    const auth = useAuth();
    const navigate = useNavigate();
    const { t } = useLocale();

    // In the fragment, which the browser never sends: the token stays out of the servers' logs, and is only sent in a
    // header
    const token = useLocation().hash.slice(1);

    // Two states: the password reset the link leads to, loaded on arrival, then the password's submission
    const [state, setState] = useState<
        | { status: 'loading' }
        | { status: 'success'; passwordReset: PasswordReset }
        | { status: 'error'; code: ErrorCode }
    >(
        // A link cut short, or the page opened by hand: nothing to look for
        token ? { status: 'loading' } : { status: 'error', code: 'PASSWORD_RESET_NOT_FOUND' },
    );
    const [submitState, setSubmitState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    const [form, setForm] = useState({ password: '' });
    // The unmet rules only turn red once a submit was tried
    const [isSubmitted, setIsSubmitted] = useState(false);

    const errors = { password: User.validatePassword(form.password) };

    useEffect(() => {
        if (!token) return;

        let ignore = false;

        const fetchData = async () => {
            const [passwordReset, code] = await getCurrentPasswordReset(token);
            if (ignore) return;
            if (code) {
                setState({ status: 'error', code });
                return;
            }

            setState({ status: 'success', passwordReset });
        };
        void fetchData();

        return () => {
            ignore = true;
        };
    }, [token]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        setIsSubmitted(true);
        if (errors.password) {
            document.getElementById('password')?.focus();
            return;
        }

        setSubmitState({ status: 'loading' });

        // The account is sent back, but not kept: every session of it was just deleted
        const [, code] = await completePasswordReset(token, form.password);
        if (code) {
            setSubmitState({ status: 'error', code });
            return;
        }

        // Every session of the account was deleted, this device's too if it was signed in to it: forgotten here as well,
        // rather than at the next request's 401. A session of another account is left alone
        if (state.status === 'success' && auth.session?.user.email === state.passwordReset.email) auth.setSession(null);
        // No session is opened: the user signs in with the new password, the login page saying why
        void navigate('/login', { state: { passwordReset: true } });
    };

    // The link can't be used anymore, found on arrival or, if it expired meanwhile, on submit: only a new one helps
    const unusableLinkCode = [state, submitState]
        .map((s) => (s.status === 'error' ? s.code : null))
        .find((code) => code === 'PASSWORD_RESET_NOT_FOUND' || code === 'PASSWORD_RESET_EXPIRED');

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">{t.resetPassword.title}</h2>

                {unusableLinkCode ? (
                    <div className="space-y-6 text-center">
                        <div className="p-3 rounded bg-red-50 text-red-600 text-sm font-medium border border-red-100">
                            {t.errors.messages[unusableLinkCode]}
                        </div>
                        <Link to="/forgot-password" className="text-blue-600 hover:underline font-medium">
                            {t.completeRegistration.requestNewLink}
                        </Link>
                    </div>
                ) : state.status === 'loading' ? (
                    <p className="text-center text-gray-500">{t.common.loading}</p>
                ) : state.status === 'error' ? (
                    <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                        {t.errors.messages[state.code]}
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-6">
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-gray-700 mb-1 cursor-pointer select-none"
                            >
                                {t.common.email}
                            </label>
                            {/* Read-only rather than disabled: it stays in the form, where a password manager may take it
                                as the username to save the new password under */}
                            <input
                                type="email"
                                id="email"
                                value={state.passwordReset.email}
                                autoComplete="username"
                                readOnly
                                className="block w-full px-3 py-2 border rounded-md bg-gray-50 text-gray-600 border-gray-300"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-gray-700 mb-1 cursor-pointer select-none"
                            >
                                {t.common.password}
                            </label>
                            <PasswordInput
                                id="password"
                                value={form.password}
                                onChange={(password) => setForm({ password })}
                                autoComplete="new-password"
                                errorId={isSubmitted && errors.password ? 'password-rules' : null}
                            />
                            <PasswordRules id="password-rules" password={form.password} isSubmitted={isSubmitted} />
                        </div>

                        {submitState.status === 'error' && (
                            <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                                {t.errors.messages[submitState.code]}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitState.status === 'loading'}
                            className={`w-full text-white font-semibold py-2 px-4 rounded transition select-none duration-200
                                ${submitState.status === 'loading' ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'}`}
                        >
                            {submitState.status === 'loading' ? t.common.saving : t.resetPassword.submit}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPasswordPage;
