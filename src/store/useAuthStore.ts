import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    permissions: string[];
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
    hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
            logout: () => set({ user: null, token: null, isAuthenticated: false }),
            hasPermission: (permission) => {
                const user = get().user;
                if (!user) return false;
                if (['admin', 'super admin', 'super-admin'].includes(user.role.toLowerCase())) return true; // Admins have all permissions
                return user.permissions.includes(permission);
            },
        }),
        {
            name: 'auth-storage', // name of the item in the storage (must be unique)
        }
    )
);
