import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { completeRegistration } from '../services/registration.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';
import PasswordInput from '../components/PasswordInput.tsx';

// The API's rule, checked by the browser before submitting: the API still checks it, and stays the reference. The
// pattern is matched against the whole value, with the v flag (hence \p{…}); the length is left to minLength, whose
// message is clearer
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_PATTERN = '(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[^\\p{L}\\p{N}]).*';

const CompleteRegistrationPage = () => {
    const auth = useAuth();
    const { t } = useLocale();

    // In the fragment, which the browser never sends: the token stays out of the servers' logs, and is only sent in the
    // request's body
    const token = useLocation().hash.slice(1);

    const [state, setState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >(
        // A link cut short, or the page opened by hand: nothing to send
        token ? { status: 'idle' } : { status: 'error', code: 'REGISTRATION_NOT_FOUND' },
    );

    const [form, setForm] = useState({ password: '' });

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        setState({ status: 'loading' });

        const [user, code] = await completeRegistration(token, form.password);
        if (code) {
            setState({ status: 'error', code });
            return;
        }

        auth.setUser(user); // GuestGuard will redirect us to home
    };

    // The link can't be used anymore: only a new one helps
    const isLinkUnusable =
        state.status === 'error' && (state.code === 'REGISTRATION_NOT_FOUND' || state.code === 'REGISTRATION_EXPIRED');

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">{t.completeRegistration.title}</h2>

                {isLinkUnusable ? (
                    <div className="space-y-6 text-center">
                        <div className="p-3 rounded bg-red-50 text-red-600 text-sm font-medium border border-red-100">
                            {t.errors.messages[state.code]}
                        </div>
                        <Link to="/register" className="text-blue-600 hover:underline font-medium">
                            {t.completeRegistration.requestNewLink}
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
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
                                rules={{
                                    minLength: PASSWORD_MIN_LENGTH,
                                    pattern: PASSWORD_PATTERN,
                                    description: t.completeRegistration.passwordRules,
                                }}
                            />
                            <p className="mt-1 text-xs text-gray-500">{t.completeRegistration.passwordRules}</p>
                        </div>

                        {state.status === 'error' && (
                            <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                                {t.errors.messages[state.code]}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={state.status === 'loading'}
                            className={`w-full text-white font-semibold py-2 px-4 rounded transition select-none duration-200
                                ${state.status === 'loading' ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'}`}
                        >
                            {state.status === 'loading'
                                ? t.completeRegistration.submitting
                                : t.completeRegistration.submit}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default CompleteRegistrationPage;
