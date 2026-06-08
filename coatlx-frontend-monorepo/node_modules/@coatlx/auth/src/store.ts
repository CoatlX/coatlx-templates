import { create } from 'zustand';

export interface User {
    id: string | number;
    username: string;
    nombres: string;
    apellidos: string;
    genero: string;
    email: string;
    is_staff?: boolean;
    is_active?: boolean;
    is_superuser?: boolean;
    groups?: any[];
    foto?: string;
}

interface AuthState {
    accessToken: string | null;
    refreshToken: string | null;
    user: User | null;
    isAuthenticated: boolean;
    login: (access: string, refresh: string, user: User) => void;
    logout: () => void;
    refreshTokens: (access: string, refresh?: string) => void;
    initialize: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    accessToken: null,
    refreshToken: null,
    user: null,
    isAuthenticated: false,

    login: (access, refresh, user) => {
        localStorage.setItem('accessToken', access);
        localStorage.setItem('refreshToken', refresh);
        localStorage.setItem('user', JSON.stringify(user));
        set({ accessToken: access, refreshToken: refresh, user, isAuthenticated: true });
    },

    logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false });
    },

    refreshTokens: (access, refresh) => {
        localStorage.setItem('accessToken', access);
        const updates: Partial<AuthState> = { accessToken: access };
        
        if (refresh) {
            localStorage.setItem('refreshToken', refresh);
            updates.refreshToken = refresh;
        }
        
        set(updates);
    },

    initialize: () => {
        const access = localStorage.getItem('accessToken');
        const refresh = localStorage.getItem('refreshToken');
        const userStr = localStorage.getItem('user');

        if (access && refresh && userStr) {
            try {
                const user = JSON.parse(userStr) as User;
                set({ accessToken: access, refreshToken: refresh, user, isAuthenticated: true });
            } catch (e) {
                // Si hay un error al parsear, limpiamos la sesión corrupta
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
            }
        }
    }
}));
