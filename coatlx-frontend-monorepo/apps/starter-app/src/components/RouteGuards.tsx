import { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@coatlx/auth';

// 30 minutos de inactividad: 30 * 60 * 1000 milisegundos
const INACTIVITY_TIMEOUT = 30 * 60 * 1000;

interface RouteProps {
    children: React.ReactNode;
    adminOnly?: boolean;
}

export function ProtectedRoute({ children, adminOnly = false }: RouteProps) {
    const { isAuthenticated, user, logout } = useAuthStore();
    const location = useLocation();
    const timerRef = useRef<any>(null);

    // Actividad del usuario e inactivación automática (30 minutos)
    useEffect(() => {
        if (!isAuthenticated) return;

        const resetTimer = () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
            timerRef.current = setTimeout(() => {
                logout();
            }, INACTIVITY_TIMEOUT);
        };

        // Eventos que indican actividad
        const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
        
        events.forEach(event => {
            window.addEventListener(event, resetTimer);
        });

        // Inicializar temporizador al montar
        resetTimer();

        // Limpieza de event listeners y temporizador
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
            events.forEach(event => {
                window.removeEventListener(event, resetTimer);
            });
        };
    }, [isAuthenticated, logout]);

    if (!isAuthenticated) {
        // Redirigir a login preservando la ruta origen
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (adminOnly && !(user?.is_staff || user?.is_superuser)) {
        // Redirigir al dashboard si no es administrador
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}

export function PublicRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated } = useAuthStore();
    const location = useLocation();
    
    // Si ya está autenticado, redirigir a donde iba o al dashboard
    const from = (location.state as any)?.from?.pathname || '/';

    if (isAuthenticated) {
        return <Navigate to={from} replace />;
    }

    return <>{children}</>;
}
