import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, CircleHelp, Monitor, Smartphone, Tablet } from 'lucide-react';
import { deleteOtherSessions, deleteSession, getUserSessions } from '../services/session.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import type { Session } from '../entities/Session.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';
import ErrorPage from './ErrorPage.tsx';

// The devices signed in to the account, to sign out one that isn't recognized or no longer used
const SessionsPage = () => {
    const auth = useAuth();
    const { t, formatDate } = useLocale();

    const [state, setState] = useState<
        { status: 'loading' } | { status: 'error'; code: ErrorCode } | { status: 'success'; sessions: Session[] }
    >({ status: 'loading' });
    // One device signed out at a time: its row shows the loading and the error
    const [deleteState, setDeleteState] = useState<
        | { status: 'idle' }
        | { status: 'loading'; id: Session['id'] }
        | { status: 'error'; id: Session['id']; code: ErrorCode }
    >({ status: 'idle' });
    const [deleteOthersState, setDeleteOthersState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    useEffect(() => {
        let ignore = false;

        const load = async () => {
            const [sessions, code] = await getUserSessions();
            if (ignore) return;
            if (code) return setState({ status: 'error', code });

            setState({ status: 'success', sessions });
        };

        void load();
        return () => {
            ignore = true;
        };
    }, []);

    // Always nested in AuthGuard
    if (!auth.session) return;

    if (state.status === 'loading') {
        return <div className="flex flex-col flex-1 items-center justify-center p-4">{t.common.loading}</div>;
    }

    if (state.status === 'error') return <ErrorPage code={state.code} />;

    const currentId = auth.session.id;
    // This device first, then the others from the most recently used
    const sessions = [...state.sessions].sort((a, b) => {
        if (a.id === currentId) return -1;
        if (b.id === currentId) return 1;
        return b.updatedAt.getTime() - a.updatedAt.getTime();
    });
    const hasOthers = sessions.some((session) => session.id !== currentId);

    const handleDelete = async (id: Session['id']) => {
        setDeleteState({ status: 'loading', id });

        const code = await deleteSession(id);
        if (code) {
            setDeleteState({ status: 'error', id, code });
            return;
        }

        setState({ status: 'success', sessions: state.sessions.filter((session) => session.id !== id) });
        setDeleteState({ status: 'idle' });
    };

    const handleDeleteOthers = async () => {
        setDeleteOthersState({ status: 'loading' });

        const code = await deleteOtherSessions();
        if (code) {
            setDeleteOthersState({ status: 'error', code });
            return;
        }

        setState({ status: 'success', sessions: state.sessions.filter((session) => session.id === currentId) });
        setDeleteOthersState({ status: 'idle' });
    };

    return (
        <div className="flex flex-col flex-1 items-center p-4">
            <div className="w-full max-w-xl">
                <Link
                    to="/profile"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mb-4 select-none"
                >
                    <ChevronLeft className="w-4 h-4" />
                    {t.sessions.backToProfile}
                </Link>
            </div>

            <h1 className="text-3xl font-bold mb-6 text-gray-800">{t.sessions.title}</h1>

            <div className="w-full max-w-xl space-y-6">
                <section className="bg-white shadow-md rounded-lg divide-y divide-gray-100">
                    {sessions.map((session) => {
                        // A question mark rather than a computer when the type isn't known, like the name
                        const DeviceIcon =
                            session.deviceType === 'desktop'
                                ? Monitor
                                : session.deviceType === 'mobile'
                                  ? Smartphone
                                  : session.deviceType === 'tablet'
                                    ? Tablet
                                    : CircleHelp;

                        return (
                            <div key={session.id} className="p-4 space-y-3">
                                <div className="flex items-center gap-4">
                                    {/* A tablet lies in landscape, so that it isn't mistaken for a phone at this size */}
                                    <DeviceIcon
                                        className={`w-6 h-6 shrink-0 text-gray-500 ${session.deviceType === 'tablet' ? '-rotate-90' : ''}`}
                                    />

                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-gray-800">
                                            {t.sessions.device(session.browser, session.os)}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            {t.sessions.signedInOn(formatDate(session.createdAt))}
                                        </p>
                                        {/* Not for this device: its activity is now */}
                                        {session.id !== currentId && (
                                            <p className="text-sm text-gray-500">
                                                {t.sessions.lastActiveOn(formatDate(session.updatedAt))}
                                            </p>
                                        )}
                                    </div>

                                    {/* This device is signed out from the profile, like anywhere else */}
                                    {session.id === currentId ? (
                                        <span className="shrink-0 text-sm font-medium text-green-600">
                                            {t.sessions.thisDevice}
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(session.id)}
                                            disabled={deleteState.status === 'loading'}
                                            className="shrink-0 px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed select-none"
                                        >
                                            {deleteState.status === 'loading' && deleteState.id === session.id
                                                ? t.profile.loggingOut
                                                : t.sessions.logout}
                                        </button>
                                    )}
                                </div>

                                {deleteState.status === 'error' && deleteState.id === session.id && (
                                    <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                                        {t.errors.messages[deleteState.code]}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </section>

                {hasOthers && (
                    <div className="flex flex-col items-center gap-4">
                        {deleteOthersState.status === 'error' && (
                            <div className="w-full p-3 rounded bg-red-50 text-red-600 text-sm text-center font-medium border border-red-100">
                                {t.errors.messages[deleteOthersState.code]}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={handleDeleteOthers}
                            disabled={deleteOthersState.status === 'loading'}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed select-none"
                        >
                            {deleteOthersState.status === 'loading' ? t.profile.loggingOut : t.sessions.logoutOthers}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SessionsPage;
