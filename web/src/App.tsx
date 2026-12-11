import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import YearPage from './pages/YearPage.tsx';
import MonthPage from './pages/MonthPage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import RegisterPage from './pages/RegisterPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import VerifyEmailPage from './pages/VerifyEmailPage.tsx';
import ErrorPage from './pages/ErrorPage.tsx';
import { lazy, Suspense, useEffect } from 'react';
import AuthGuard from './guards/AuthGuard.tsx';
import GuestGuard from './guards/GuestGuard.tsx';
import AppLayout from './layouts/AppLayout.tsx';
import { yearPath } from './routes.ts';
import { useLocale } from './hooks/useLocale.ts';

// Loaded on first visit: Recharts weighs more than the rest of the app, so the other pages don't download it
const StatisticsPage = lazy(() => import('./pages/StatisticsPage.tsx'));

const App = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    // index.html starts in English: the attribute then follows the locale, for screen readers, spell checkers and
    // translation tools
    const { t, locale } = useLocale();
    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    return (
        <Routes>
            <Route element={<GuestGuard />}>
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
            </Route>

            <Route element={<AuthGuard />}>
                <Route element={<AppLayout />}>
                    <Route path="/" element={<Navigate to={yearPath(Temporal.Now.plainDateISO().year)} replace />} />
                    <Route path="/year/:year" element={<YearPage />} />
                    <Route path="/month/:month" element={<MonthPage />} />
                    <Route
                        path="/statistics"
                        element={
                            <Suspense fallback={<p className="text-gray-500 text-center p-4">{t.common.loading}</p>}>
                                <StatisticsPage />
                            </Suspense>
                        }
                    />
                    <Route path="/profile" element={<ProfilePage />} />
                    {/* Under the guard: the app is private, so a visitor who isn't signed in is sent to the login
                        page, and a signed-in user sees the 404 within the app, with the navigation */}
                    <Route path="*" element={<ErrorPage code="ROUTE_NOT_FOUND" />} />
                </Route>
            </Route>

            {/* Opened from an email, signed in or not */}
            <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
        </Routes>
    );
};

export default App;
