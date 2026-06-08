import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useAuthStore, api } from '@coatlx/auth';
import { Header, Sidebar } from '@coatlx/ui';
import type { MenuItem } from '@coatlx/ui';
import { LayoutDashboard, Users as UsersIcon, Settings, User as UserIcon, Shield } from 'lucide-react';
import { useUIStore } from './stores/useUIStore';

// Components & Route Guards
import { ProtectedRoute, PublicRoute } from './components/RouteGuards';

// Pages
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Groups from './pages/Groups';
import Config from './pages/Config';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Security from './pages/Security';

// Navigation items definition
const navigationItems: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { id: 'usuarios', label: 'Gestión Usuarios', icon: UsersIcon, path: '/usuarios', adminOnly: true },
    { id: 'grupos', label: 'Gestión Grupos', icon: Shield, path: '/grupos', adminOnly: true },
    { id: 'perfil', label: 'Mi Perfil', icon: UserIcon, path: '/perfil' },
    { id: 'config', label: 'Configuración', icon: Settings, path: '/config' },
];


function MainLayout() {
    const { user, logout } = useAuthStore();
    const { isSidebarOpen, toggleSidebar } = useUIStore();
    const location = useLocation();

    // Fetch fresh user profile on mount to sync avatar and metadata
    useEffect(() => {
        if (user) {
            api.get('/profile/')
                .then(res => {
                    useAuthStore.setState({ user: res.data });
                    localStorage.setItem('user', JSON.stringify(res.data));
                })
                .catch(() => {});
        }
    }, []);
    
    // Determine active menu item based on current route path
    const getActiveSection = () => {
        const path = location.pathname;
        if (path === '/') return 'dashboard';
        const found = navigationItems.find(item => item.path !== '/' && path.startsWith(item.path));
        return found ? found.id : 'dashboard';
    };

    const activeSection = getActiveSection();

    return (
        <div className="min-h-screen bg-bg-page text-text-main">
            {/* Sidebar Navigation */}
            {user && (
                <Sidebar
                    isOpen={isSidebarOpen}
                    toggleSidebar={toggleSidebar}
                    activeSection={activeSection}
                    onLogout={logout}
                    user={user}
                    menuItems={navigationItems.filter(item => item.id !== 'perfil')}
                />
            )}

            {/* Main Layout Area */}
            <div 
                className="transition-all duration-300 min-h-screen flex flex-col"
                style={{ marginLeft: isSidebarOpen ? '256px' : '80px' }}
            >
                {/* Header Navbar */}
                {user && (
                    <Header
                        title={navigationItems.find(n => n.id === activeSection)?.label || 'Sistema'}
                        user={user}
                        onLogout={logout}
                    />
                )}

                {/* Main Page Content */}
                <main className="flex-1 p-8 animate-in">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route 
                            path="/usuarios" 
                            element={
                                <ProtectedRoute adminOnly>
                                    <Users />
                                </ProtectedRoute>
                            } 
                        />
                        <Route 
                            path="/grupos" 
                            element={
                                <ProtectedRoute adminOnly>
                                    <Groups />
                                </ProtectedRoute>
                            } 
                        />
                        <Route path="/perfil" element={<Profile />} />
                        <Route path="/config" element={<Config />} />
                        <Route path="/seguridad" element={<Security />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
}

export default function App() {
    const { initialize } = useAuthStore();

    // Initialize session and theme from localStorage on application mount
    useEffect(() => {
        initialize();
        const storedTheme = localStorage.getItem('coatlx-theme') || 'coatlx-red';
        document.documentElement.setAttribute('data-theme', storedTheme);
    }, [initialize]);

    return (
        <Routes>
            {/* Public Login Route */}
            <Route 
                path="/login" 
                element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                } 
            />

            {/* Protected Routes Wrapper */}
            <Route 
                path="/*" 
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                } 
            />
        </Routes>
    );
}
