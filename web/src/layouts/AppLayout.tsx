import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { logout } from '../services/auth.ts';
import { useAuth } from '../contexts/AuthContext.ts';
import { useLocale } from '../hooks/useLocale.ts';

// The frame of every page for a signed-in user: always nested in AuthGuard, since the navigation needs a user
const AppLayout = () => {
    const [state, setState] = useState<{ status: 'idle' } | { status: 'loading' }>({ status: 'idle' });

    const auth = useAuth();
    const { t } = useLocale();

    const handleLogout = async () => {
        setState({ status: 'loading' });

        // Only the server can end the session, since its cookie is HttpOnly: on failure, the user is still signed in.
        // UNAUTHORIZED (already signed out) never comes back here, request() signs the user out itself
        const code = await logout();
        if (code) {
            setState({ status: 'idle' });
            alert(t.navigation.logoutFailed(t.errors.messages[code]));
            return;
        }

        auth.setUser(null); // AuthGuard will redirect us to login
    };

    return (
        <>
            <nav className="select-none bg-white shadow px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <NavLink to="/" className="text-xl font-bold text-gray-800 hover:text-blue-600 transition">
                        Ledge
                    </NavLink>

                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) =>
                            `text-sm ${
                                isActive
                                    ? 'text-blue-600 underline underline-offset-4'
                                    : 'text-gray-600 hover:text-blue-600'
                            } transition`
                        }
                    >
                        {t.navigation.home}
                    </NavLink>
                </div>

                <div className="flex items-center gap-4">
                    <NavLink
                        to="/profile"
                        className={({ isActive }) =>
                            `text-sm ${
                                isActive
                                    ? 'text-blue-600 underline underline-offset-4'
                                    : 'text-gray-600 hover:text-blue-600'
                            } transition`
                        }
                    >
                        {t.navigation.profile}
                    </NavLink>
                    <button
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 cursor-pointer transition disabled:opacity-50"
                        onClick={handleLogout}
                        disabled={state.status === 'loading'}
                    >
                        {state.status === 'loading' ? t.navigation.loggingOut : t.navigation.logout}
                    </button>
                </div>
            </nav>
            <main className="flex flex-col flex-1">
                <Outlet />
            </main>
        </>
    );
};

export default AppLayout;
