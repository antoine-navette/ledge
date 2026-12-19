import { Route, Routes, useLocation } from 'react-router-dom';
import YearPage from './pages/YearPage.tsx';
import HomePage from './pages/HomePage.tsx';
import MonthPage from './pages/MonthPage.tsx';
import StatisticsPage from './pages/StatisticsPage.tsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.tsx';
import ResetPasswordPage from './pages/ResetPasswordPage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import RegisterPage from './pages/RegisterPage.tsx';
import CompleteRegistrationPage from './pages/CompleteRegistrationPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import ErrorPage from './pages/ErrorPage.tsx';
import { useEffect } from 'react';
import AuthGuard from './guards/AuthGuard.tsx';
import AppLayout from './layouts/AppLayout.tsx';
import { useLocale } from './hooks/useLocale.ts';

const App = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    // index.html starts in English: the attribute then follows the locale, for screen readers, spell checkers and
    // translation tools
    const { locale } = useLocale();
    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    return (
        <Routes>
            {/* Under no guard, as nobody is sent away from a page that can be shown. A visitor's page, opened signed in,
                says so instead of its form */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Opened from an email's link, with its token: they work signed in or not */}
            <Route path="/register/complete" element={<CompleteRegistrationPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            <Route element={<AuthGuard />}>
                <Route element={<AppLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/year/:year" element={<YearPage />} />
                    <Route path="/month/:month" element={<MonthPage />} />
                    <Route path="/statistics" element={<StatisticsPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    {/* Under the guard: the app is private, so a visitor who isn't signed in is sent to the login
                        page, and a signed-in user sees the 404 within the app, with the navigation */}
                    <Route path="*" element={<ErrorPage code="ROUTE_NOT_FOUND" />} />
                </Route>
            </Route>
        </Routes>
    );
};

export default App;
