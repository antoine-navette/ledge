import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../services/passwordReset.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';
import { Email } from '../value-objects/Email.ts';
import FieldError from '../components/FieldError.tsx';
import { useAuth } from '../contexts/AuthContext.ts';
import AlreadySignedIn from '../components/AlreadySignedIn.tsx';

const ForgotPasswordPage = () => {
    // Not signed in, so the browser's: only used for the email sent when no account has the address
    const { t, locale } = useLocale();
    const auth = useAuth();

    const [state, setState] = useState<
        | { status: 'idle' }
        | { status: 'loading' }
        | { status: 'success'; email: string }
        | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    const [form, setForm] = useState({ email: '' });
    // The errors are only shown once a submit was tried, then follow the typing
    const [isSubmitted, setIsSubmitted] = useState(false);

    // As it is sent
    const email = form.email.trim();
    const errors = { email: Email.validate(email) };
    const shownErrors = isSubmitted ? errors : { email: null };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        setIsSubmitted(true);
        if (errors.email) {
            document.getElementById('email')?.focus();
            return;
        }

        setState({ status: 'loading' });

        const code = await requestPasswordReset(email, locale);
        if (code) {
            setState({ status: 'error', code });
            return;
        }

        setState({ status: 'success', email });
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                {auth.session ? (
                    <>
                        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">{t.forgotPassword.title}</h2>
                        <AlreadySignedIn />
                    </>
                ) : state.status === 'success' ? (
                    // The same whether the email has an account or not: the email itself says which
                    <div className="text-center text-gray-700 space-y-4">
                        <h2 className="text-2xl font-bold text-gray-800">{t.register.checkInbox}</h2>
                        <p>
                            {t.register.sentTo}
                            <br />
                            <span className="font-medium text-gray-800 break-all">{state.email}</span>
                        </p>
                        <p className="text-sm text-gray-500">{t.register.linkValidity}</p>
                    </div>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold mb-2 text-center text-gray-800">{t.forgotPassword.title}</h2>
                        <p className="text-sm text-gray-500 mb-6 text-center">{t.forgotPassword.instructions}</p>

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
                                    onChange={(e) => setForm({ email: e.target.value.toLowerCase() })}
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
                                {state.status === 'loading' ? t.register.submitting : t.register.submit}
                            </button>
                        </form>
                    </>
                )}

                {!auth.session && (
                    <div className="mt-6 text-center text-sm">
                        <Link to="/login" className="text-blue-600 hover:underline font-medium">
                            {t.forgotPassword.backToLogin}
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
