import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../services/session.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';
import { Email } from '../value-objects/Email.ts';
import FieldError from '../components/FieldError.tsx';
import PasswordInput from '../components/PasswordInput.tsx';
import AlreadySignedIn from '../components/AlreadySignedIn.tsx';

const LoginPage = () => {
    const auth = useAuth();
    const navigate = useNavigate();
    const { t } = useLocale();

    // From the reset password page, which doesn't sign in, and from AuthGuard, with the page that was asked for
    const locationState = useLocation().state as { passwordReset?: boolean; from?: string } | null;
    const isPasswordReset = locationState?.passwordReset === true;

    const [state, setState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    // Not remembered by default: the one who should uncheck it, on a device that isn't theirs, is the one who wouldn't
    // think of it
    const [form, setForm] = useState({ email: '', password: '', remember: false });
    // The errors are only shown once a submit was tried, then follow the typing
    const [isSubmitted, setIsSubmitted] = useState(false);

    // As it is sent. The password is only required: its rules are never hinted at, an older password may not follow
    // them
    const email = form.email.trim();
    const errors = {
        email: Email.validate(email),
        password: form.password === '' ? ('PASSWORD_REQUIRED' as const) : null,
    };
    const shownErrors = isSubmitted ? errors : { email: null, password: null };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        setIsSubmitted(true);
        // Its key is its field's id
        const invalidField = Object.entries(errors).find(([, code]) => code)?.[0];
        if (invalidField) {
            document.getElementById(invalidField)?.focus();
            return;
        }

        setState({ status: 'loading' });

        const [session, code] = await login(email, form.password, form.remember);
        if (code) {
            setState({ status: 'error', code });
            return;
        }

        auth.setSession(session);
        // Replaced, so that going back doesn't return to the login page
        void navigate(locationState?.from ?? '/', { replace: true });
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">{t.login.title}</h2>

                {auth.session ? (
                    <AlreadySignedIn />
                ) : (
                    <>
                        {isPasswordReset && (
                            <div className="mb-6 p-3 rounded bg-green-50 text-green-700 text-sm text-center font-medium border border-green-100">
                                {t.login.passwordReset}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="space-y-6">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-medium text-gray-700 mb-1 cursor-pointer select-none"
                                >
                                    {t.common.email}
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm((prev) => ({ ...prev, email: e.target.value.toLowerCase() }))
                                    }
                                    autoComplete="email"
                                    aria-invalid={shownErrors.email !== null}
                                    aria-describedby={shownErrors.email ? 'email-error' : undefined}
                                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${shownErrors.email ? 'border-red-500' : 'border-gray-300'}`}
                                />
                                <FieldError
                                    id="email-error"
                                    message={shownErrors.email && t.validation[shownErrors.email]}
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
                                    onChange={(password) => setForm((prev) => ({ ...prev, password }))}
                                    autoComplete="current-password"
                                    errorId={shownErrors.password ? 'password-error' : null}
                                />
                                <FieldError
                                    id="password-error"
                                    message={shownErrors.password && t.validation[shownErrors.password]}
                                />
                                <div className="mt-2 flex items-center justify-between gap-4 text-sm">
                                    <label className="flex items-center gap-2 text-gray-700 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={form.remember}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, remember: e.target.checked }))
                                            }
                                            className="w-4 h-4 accent-blue-600 cursor-pointer"
                                        />
                                        {t.login.remember}
                                    </label>
                                    <Link to="/forgot-password" className="text-blue-600 hover:underline">
                                        {t.login.forgotPassword}
                                    </Link>
                                </div>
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
                                {state.status === 'loading' ? t.login.submitting : t.login.submit}
                            </button>
                        </form>

                        <div className="mt-6 text-center text-sm text-gray-600">
                            {t.login.noAccount}{' '}
                            <Link to="/register" className="text-blue-600 hover:underline font-medium">
                                {t.login.register}
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default LoginPage;
