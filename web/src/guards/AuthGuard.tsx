import { useAuth } from '../contexts/AuthContext.ts';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

const AuthGuard = () => {
    const auth = useAuth();
    const location = useLocation();

    // The page asked for goes along, so that the login page comes back to it: a link opened signed out, a session lost
    // while in use. In the navigation state rather than the URL, which anyone could write to send elsewhere
    if (!auth.session) {
        return <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash }} />;
    }

    return <Outlet />;
};

export default AuthGuard;
