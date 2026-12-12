import { FormEvent, useState } from 'react';
import { requestEmailVerification } from '../services/email-verification.ts';
import { updatePreferences } from '../services/user.ts';
import { logout } from '../services/auth.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import type { User } from '../entities/User.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';

// A Record, so that a new locale without a label fails the build. Each locale is written in its own language rather than
// translated, so that it can be found whatever the current one
const LOCALE_LABELS: Record<User['preferences']['locale'], string> = {
    'fr-FR': 'Français (France)',
    'en-GB': 'English (UK)',
    'en-US': 'English (US)',
};

const ProfilePage = () => {
    const auth = useAuth();
    const { t, formatDate } = useLocale();

    // Two independent actions, each with its own state
    const [verificationState, setVerificationState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'success' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });
    const [preferencesState, setPreferencesState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'success' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });
    const [logoutState, setLogoutState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    // null until a preference is changed: the saved ones are shown meanwhile, and sent only on submit
    const [form, setForm] = useState<User['preferences'] | null>(null);

    // Always nested in AuthGuard
    if (!auth.user) return;

    const preferences = form ?? auth.user.preferences;

    const handleRequestVerification = async () => {
        setVerificationState({ status: 'loading' });

        const code = await requestEmailVerification();
        if (code) {
            setVerificationState({ status: 'error', code });
            return;
        }

        setVerificationState({ status: 'success' });
    };

    const handleSubmitPreferences = async (e: FormEvent) => {
        e.preventDefault();

        setPreferencesState({ status: 'loading' });

        const [user, code] = await updatePreferences(preferences);
        if (code) {
            setPreferencesState({ status: 'error', code });
            return;
        }

        auth.setUser(user);
        setForm(null);
        setPreferencesState({ status: 'success' });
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

        auth.setUser(null); // AuthGuard will redirect us to login
    };

    const isPreferencesUnchanged =
        preferences.locale === auth.user.preferences.locale && preferences.currency === auth.user.preferences.currency;

    return (
        <div className="flex flex-col flex-1 items-center p-4">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">{t.profile.title}</h1>

            <div className="w-full max-w-xl space-y-6">
                <section className="bg-white shadow-md rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">{t.profile.account}</h2>

                    <dl className="space-y-3 text-sm">
                        <div className="flex justify-between gap-4">
                            <dt className="text-gray-500">{t.common.email}</dt>
                            <dd className="text-gray-800 font-medium break-all text-right">{auth.user.email}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-gray-500">{t.profile.emailVerified}</dt>
                            <dd
                                className={`font-medium ${auth.user.isEmailVerified ? 'text-green-700' : 'text-orange-600'}`}
                            >
                                {auth.user.isEmailVerified ? t.profile.yes : t.profile.notYet}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-gray-500">{t.profile.memberSince}</dt>
                            <dd className="text-gray-800 font-medium">{formatDate(auth.user.createdAt)}</dd>
                        </div>
                    </dl>

                    {!auth.user.isEmailVerified && (
                        <div className="mt-6">
                            <button
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition cursor-pointer disabled:opacity-50 select-none"
                                onClick={handleRequestVerification}
                                disabled={verificationState.status === 'loading'}
                            >
                                {verificationState.status === 'loading'
                                    ? t.profile.sending
                                    : t.profile.requestVerification}
                            </button>

                            {verificationState.status === 'success' && (
                                <div className="mt-4 text-green-600">{t.profile.verificationSent}</div>
                            )}

                            {verificationState.status === 'error' && (
                                <div className="mt-4 text-red-600">{t.errors.messages[verificationState.code]}</div>
                            )}
                        </div>
                    )}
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
