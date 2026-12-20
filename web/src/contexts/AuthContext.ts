import type { Session } from '../entities/Session.ts';
import type { User } from '../entities/User.ts';
import { createContext, useContext } from 'react';

// The session of this device, with its user: null when signed out
export const AuthContext = createContext<
    | {
          session: (Session & { readonly user: User }) | null;
          setSession: (session: (Session & { readonly user: User }) | null) => void;
      }
    | undefined
>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');

    return context;
};
