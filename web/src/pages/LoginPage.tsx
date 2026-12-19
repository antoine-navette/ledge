import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../services/auth.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';
import PasswordInput from '../components/PasswordInput.tsx';
import AlreadySignedIn from '../components/AlreadySignedIn.tsx';

const LoginPage = () => {
    const auth = useAuth();
    const navigate = useNavigate();
    const { t } = useLocale();

    // Sent by the reset password page, which doesn't sign in
    const isPasswordReset = (useLocation().state as { passwordReset?: boolean } | null)?.passwordReset === true;

    const [state, setState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    const [form, setForm] = useState({ email: '', password: '' });

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        setState({ status: 'loading' });

        const [user, code] = await login(form.email.trim(), form.password);
        if (code) {
            setState({ status: 'error', code });
            return;
        }

        auth.setUser(user);
        void navigate('/');
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">{t.login.title}</h2>

                {auth.user ? (
                    <AlreadySignedIn />
                ) : (
                    <>
                        {isPasswordReset && (
                            <div className="mb-6 p-3 rounded bg-green-50 text-green-700 text-sm text-center font-medium border border-green-100">
                                {t.login.passwordReset}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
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
                                    className="block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors border-gray-300"
                                    required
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
                                />
                                <div className="mt-1 text-right text-sm">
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
