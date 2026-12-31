import { FormEvent, startTransition, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { changePassword, updatePreferences } from '../services/user.ts';
import { logout } from '../services/session.ts';
import { requestPasswordReset } from '../services/passwordReset.ts';
import { requestEmailChange } from '../services/emailChange.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import { User } from '../entities/User.ts';
import { Email } from '../value-objects/Email.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';
import PasswordInput from '../components/PasswordInput.tsx';
import PasswordRules from '../components/PasswordRules.tsx';
import FieldError from '../components/FieldError.tsx';

// A Record, so that a new locale without a label fails the build. Each locale is written in its own language rather than
// translated, so that it can be found whatever the current one
const LOCALE_LABELS: Record<User['preferences']['locale'], string> = {
    'fr-FR': 'Français (France)',
    'en-GB': 'English (UK)',
    'en-US': 'English (US)',
};

const ProfilePage = () => {
    const auth = useAuth();
    const navigate = useNavigate();
    const { t, formatDate } = useLocale();

    // Five independent actions, each with its own state
    const [preferencesState, setPreferencesState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'success' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });
    // The email the link was sent to, kept for the message once the form is emptied
    const [emailState, setEmailState] = useState<
        | { status: 'idle' }
        | { status: 'loading' }
        | { status: 'success'; email: string }
        | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });
    const [passwordState, setPasswordState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'success' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });
    const [passwordResetState, setPasswordResetState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'success' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });
    const [logoutState, setLogoutState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    // null until a preference is changed: the saved ones are shown meanwhile, and sent only on submit
    const [form, setForm] = useState<User['preferences'] | null>(null);
    const [emailForm, setEmailForm] = useState({ email: '', currentPassword: '' });
    const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
    // The errors are only shown once a submit was tried, then follow the typing
    const [isEmailSubmitted, setIsEmailSubmitted] = useState(false);
    const [isPasswordSubmitted, setIsPasswordSubmitted] = useState(false);

    const email = emailForm.email.trim();
    // Keyed by field id. The API refuses the account's own email too, but tells it apart from nothing else: said here
    const emailErrors = {
        newEmail: Email.validate(email) ?? (email === auth.session?.user.email ? ('EMAIL_UNCHANGED' as const) : null),
        emailCurrentPassword: emailForm.currentPassword === '' ? ('PASSWORD_REQUIRED' as const) : null,
    };

    // The current password is only required, its rules never hinted at, as at login: an older one may not follow them
    const passwordErrors = {
        currentPassword: passwordForm.currentPassword === '' ? ('PASSWORD_REQUIRED' as const) : null,
        newPassword: User.validatePassword(passwordForm.newPassword),
    };

    // Always nested in AuthGuard
    if (!auth.session) return;

    const preferences = form ?? auth.session.user.preferences;

    const handleSubmitPreferences = async (e: FormEvent) => {
        e.preventDefault();

        setPreferencesState({ status: 'loading' });

        const [user, code] = await updatePreferences(preferences);
        if (code) {
            setPreferencesState({ status: 'error', code });
            return;
        }

        // Only the user changed: the session stays as it is
        if (auth.session) auth.setSession({ ...auth.session, user });
        setForm(null);
        setPreferencesState({ status: 'success' });
    };

    const handleSubmitEmail = async (e: FormEvent) => {
        e.preventDefault();

        setIsEmailSubmitted(true);
        // Its key is its field's id
        const invalidField = Object.entries(emailErrors).find(([, code]) => code)?.[0];
        if (invalidField) {
            document.getElementById(invalidField)?.focus();
            return;
        }

        setEmailState({ status: 'loading' });

        // The same answer whether another account uses the email or not: the email sent there says which
        const code = await requestEmailChange(email, emailForm.currentPassword);
        if (code) {
            setEmailState({ status: 'error', code });
            return;
        }

        // Nothing changes until the link is followed: the session keeps its email
        setEmailForm({ email: '', currentPassword: '' });
        setIsEmailSubmitted(false);
        setEmailState({ status: 'success', email });
    };

    const handleSubmitPassword = async (e: FormEvent) => {
        e.preventDefault();

        setIsPasswordSubmitted(true);
        // Its key is its field's id
        const invalidField = Object.entries(passwordErrors).find(([, code]) => code)?.[0];
        if (invalidField) {
            document.getElementById(invalidField)?.focus();
            return;
        }

        setPasswordState({ status: 'loading' });

        const [user, code] = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
        if (code) {
            setPasswordState({ status: 'error', code });
            return;
        }

        // Only the user changed (its updatedAt): the session stays as it is
        if (auth.session) auth.setSession({ ...auth.session, user });
        // Emptied, so that the passwords don't stay on screen
        setPasswordForm({ currentPassword: '', newPassword: '' });
        // As for a new form: the emptied fields aren't refused
        setIsPasswordSubmitted(false);
        setPasswordState({ status: 'success' });
    };

    // The current password is forgotten: the same request as from the login page, for the account's own email, which the
    // route takes from anyone. Its link then opens the reset password page, signed in or not
    const handleRequestPasswordReset = async () => {
        if (!auth.session) return;

        setPasswordResetState({ status: 'loading' });

        const code = await requestPasswordReset(auth.session.user.email, auth.session.user.preferences.locale);
        if (code) {
            setPasswordResetState({ status: 'error', code });
            return;
        }

        setPasswordResetState({ status: 'success' });
    };

    const handleLogout = async () => {
        setLogoutState({ status: 'loading' });

        // Only the server can end the session, since its cookie is HttpOnly: on failure, the user is still signed in.
        // UNAUTHORIZED (already signed out) never comes back here, request() signs the user out itself
        const code = await logout();
        if (code) {
            setLogoutState({ status: 'error', code });
            return;
        }

        // Sent to the login page here rather than by AuthGuard, which would pass this page on to come back to:
        // logging out asks for nothing. In a transition, like the router's own change of location, so that both are
        // rendered at once: alone, the session would be gone first, still on this page, and AuthGuard would redirect
        startTransition(() => {
            void navigate('/login');
            auth.setSession(null);
        });
    };

    const isPreferencesUnchanged =
        preferences.locale === auth.session.user.preferences.locale &&
        preferences.currency === auth.session.user.preferences.currency;

    return (
        <div className="flex flex-col flex-1 items-center p-4">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">{t.profile.title}</h1>

            <div className="w-full max-w-xl space-y-6">
                <section className="bg-white shadow-md rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">{t.profile.account}</h2>

                    <dl className="space-y-3 text-sm">
                        <div className="flex justify-between gap-4">
                            <dt className="text-gray-500">{t.common.email}</dt>
                            <dd className="text-gray-800 font-medium break-all text-right">
                                {auth.session.user.email}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-gray-500">{t.profile.memberSince}</dt>
                            <dd className="text-gray-800 font-medium">{formatDate(auth.session.user.createdAt)}</dd>
                        </div>
                    </dl>

                    <div className="mt-4 pt-4 border-t border-gray-100 text-sm">
                        <Link
                            to="/profile/sessions"
                            className="inline-flex items-center gap-1 text-blue-600 hover:underline select-none"
                        >
                            {t.profile.sessions}
                            <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>
                </section>

                <section className="bg-white shadow-md rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-1">{t.profile.preferences}</h2>
                    <p className="text-sm text-gray-500 mb-4">{t.profile.preferencesHint}</p>

                    <form onSubmit={handleSubmitPreferences} className="space-y-4">
                        <div>
                            <label
                                htmlFor="locale"
                                className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                            >
                                {t.profile.locale}
                            </label>
                            <select
                                id="locale"
                                value={preferences.locale}
                                onChange={(e) =>
                                    setForm({ ...preferences, locale: e.target.value as User['preferences']['locale'] })
                                }
                                className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors border-gray-300 cursor-pointer"
                            >
                                {Object.entries(LOCALE_LABELS).map(([locale, label]) => (
                                    <option key={locale} value={locale}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="currency"
                                className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                            >
                                {t.profile.currency}
                            </label>
                            <select
                                id="currency"
                                value={preferences.currency}
                                onChange={(e) =>
                                    setForm({
                                        ...preferences,
                                        currency: e.target.value as User['preferences']['currency'],
                                    })
                                }
                                className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors border-gray-300 cursor-pointer"
                            >
                                {Object.entries(t.profile.currencies).map(([currency, label]) => (
                                    <option key={currency} value={currency}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                            <p className="mt-1 text-xs text-gray-500">{t.profile.currencyHint}</p>
                        </div>

                        {preferencesState.status === 'error' && (
                            <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                                {t.errors.messages[preferencesState.code]}
                            </div>
                        )}

                        {preferencesState.status === 'success' && isPreferencesUnchanged && (
                            <div className="text-sm text-green-600">{t.profile.preferencesSaved}</div>
                        )}

                        <button
                            type="submit"
                            disabled={preferencesState.status === 'loading' || isPreferencesUnchanged}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none"
                        >
                            {preferencesState.status === 'loading' ? t.common.saving : t.profile.save}
                        </button>
                    </form>
                </section>

                <section className="bg-white shadow-md rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">{t.profile.email}</h2>

                    <form onSubmit={handleSubmitEmail} noValidate className="space-y-4">
                        <div>
                            <label
                                htmlFor="newEmail"
                                className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                            >
                                {t.profile.newEmail}
                            </label>
                            <input
                                type="email"
                                id="newEmail"
                                value={emailForm.email}
                                onChange={(e) =>
                                    setEmailForm((prev) => ({ ...prev, email: e.target.value.toLowerCase() }))
                                }
                                autoComplete="email"
                                aria-invalid={isEmailSubmitted && emailErrors.newEmail !== null}
                                aria-describedby={
                                    isEmailSubmitted && emailErrors.newEmail ? 'newEmail-error' : undefined
                                }
                                className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${isEmailSubmitted && emailErrors.newEmail ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            <FieldError
                                id="newEmail-error"
                                message={
                                    isEmailSubmitted && emailErrors.newEmail ? t.validation[emailErrors.newEmail] : null
                                }
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="emailCurrentPassword"
                                className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                            >
                                {t.profile.currentPassword}
                            </label>
                            <PasswordInput
                                id="emailCurrentPassword"
                                value={emailForm.currentPassword}
                                onChange={(currentPassword) => setEmailForm((prev) => ({ ...prev, currentPassword }))}
                                autoComplete="current-password"
                                errorId={
                                    isEmailSubmitted && emailErrors.emailCurrentPassword
                                        ? 'emailCurrentPassword-error'
                                        : null
                                }
                            />
                            <FieldError
                                id="emailCurrentPassword-error"
                                message={
                                    isEmailSubmitted && emailErrors.emailCurrentPassword
                                        ? t.validation[emailErrors.emailCurrentPassword]
                                        : null
                                }
                            />
                        </div>

                        {emailState.status === 'error' && (
                            <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                                {t.errors.messages[emailState.code]}
                            </div>
                        )}

                        {emailState.status === 'success' && (
                            <div className="text-sm text-green-600 break-words">
                                {t.profile.emailChangeSent(emailState.email)}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={emailState.status === 'loading'}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none"
                        >
                            {emailState.status === 'loading' ? t.common.saving : t.profile.changeEmail}
                        </button>
                    </form>
                </section>

                <section className="bg-white shadow-md rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">{t.profile.password}</h2>

                    <form onSubmit={handleSubmitPassword} noValidate className="space-y-4">
                        <div>
                            <label
                                htmlFor="currentPassword"
                                className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                            >
                                {t.profile.currentPassword}
                            </label>
                            <PasswordInput
                                id="currentPassword"
                                value={passwordForm.currentPassword}
                                onChange={(currentPassword) =>
                                    setPasswordForm((prev) => ({ ...prev, currentPassword }))
                                }
                                autoComplete="current-password"
                                errorId={
                                    isPasswordSubmitted && passwordErrors.currentPassword
                                        ? 'currentPassword-error'
                                        : null
                                }
                            />
                            <FieldError
                                id="currentPassword-error"
                                message={
                                    isPasswordSubmitted && passwordErrors.currentPassword
                                        ? t.validation[passwordErrors.currentPassword]
                                        : null
                                }
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="newPassword"
                                className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                            >
                                {t.profile.newPassword}
                            </label>
                            <PasswordInput
                                id="newPassword"
                                value={passwordForm.newPassword}
                                onChange={(newPassword) => setPasswordForm((prev) => ({ ...prev, newPassword }))}
                                autoComplete="new-password"
                                errorId={isPasswordSubmitted && passwordErrors.newPassword ? 'newPassword-rules' : null}
                            />
                            <PasswordRules
                                id="newPassword-rules"
                                password={passwordForm.newPassword}
                                isSubmitted={isPasswordSubmitted}
                            />
                        </div>

                        {passwordState.status === 'error' && (
                            <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                                {t.errors.messages[passwordState.code]}
                            </div>
                        )}

                        {passwordState.status === 'success' && (
                            <div className="text-sm text-green-600">{t.profile.passwordChanged}</div>
                        )}

                        <button
                            type="submit"
                            disabled={passwordState.status === 'loading'}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none"
                        >
                            {passwordState.status === 'loading' ? t.common.saving : t.profile.changePassword}
                        </button>
                    </form>

                    <div className="mt-4 pt-4 border-t border-gray-100 text-sm space-y-2">
                        {passwordResetState.status === 'success' ? (
                            <p className="text-green-600">{t.profile.passwordResetSent(auth.session.user.email)}</p>
                        ) : (
                            <button
                                type="button"
                                onClick={handleRequestPasswordReset}
                                disabled={passwordResetState.status === 'loading'}
                                className="text-blue-600 hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {passwordResetState.status === 'loading'
                                    ? t.register.submitting
                                    : t.login.forgotPassword}
                            </button>
                        )}
                        {passwordResetState.status === 'error' && (
                            <div className="p-3 rounded bg-red-50 text-red-600 text-center font-medium border border-red-100">
                                {t.errors.messages[passwordResetState.code]}
                            </div>
                        )}
                    </div>
                </section>

                <div className="flex flex-col items-center gap-4">
                    {logoutState.status === 'error' && (
                        <div className="w-full p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                            {t.profile.logoutFailed(t.errors.messages[logoutState.code])}
                        </div>
                    )}

                    <button
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 cursor-pointer transition disabled:opacity-50 select-none"
                        onClick={handleLogout}
                        disabled={logoutState.status === 'loading'}
                    >
                        {logoutState.status === 'loading' ? t.profile.loggingOut : t.profile.logout}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
