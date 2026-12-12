import { Link, NavLink, Outlet } from 'react-router-dom';
import { useLocale } from '../hooks/useLocale.ts';

// Underlined when on its page
const navLinkClassName = ({ isActive }: { isActive: boolean }) =>
    `text-sm ${isActive ? 'text-blue-600 underline underline-offset-4' : 'text-gray-600 hover:text-blue-600'} transition`;

// The frame of every page for a signed-in user: always nested in AuthGuard, since the navigation needs a user
const AppLayout = () => {
    const { t } = useLocale();

    return (
        <>
            <nav className="select-none bg-white shadow px-6 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                    <Link to="/" className="text-xl font-bold text-gray-800 hover:text-blue-600 transition">
                        Ledge
                    </Link>

                    <NavLink to="/" className={navLinkClassName}>
                        {t.navigation.home}
                    </NavLink>
                    <NavLink to="/statistics" className={navLinkClassName}>
                        {t.navigation.statistics}
                    </NavLink>
                </div>

                <NavLink to="/profile" className={navLinkClassName}>
                    {t.navigation.profile}
                </NavLink>
            </nav>
            <main className="flex flex-col flex-1">
                <Outlet />
            </main>
        </>
    );
};

export default AppLayout;
