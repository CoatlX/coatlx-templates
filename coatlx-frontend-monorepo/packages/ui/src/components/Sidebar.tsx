import {
    ChevronLeft,
    ChevronRight,
    LogOut,
    Search,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../utils';
import type { User, MenuItem } from '../types';

type SidebarProps = {
    isOpen: boolean;
    toggleSidebar: () => void;
    activeSection: string;
    onLogout: () => void;
    user: User;
    menuItems: MenuItem[];
    logoSrc?: string;
    brandTitle?: string;
    brandSubtitle?: string;
};

export default function Sidebar({ 
    isOpen, 
    toggleSidebar, 
    activeSection, 
    onLogout, 
    user,
    menuItems,
    logoSrc = '/oz-logo.png',
    brandTitle = 'CoatlX',
    brandSubtitle = 'Systems'
}: SidebarProps) {
    const navigate = useNavigate();
    const isAdmin = user?.is_staff || user?.is_superuser;

    // Filter items based on user privileges
    const visibleMenuItems = menuItems.filter(item => !item.adminOnly || isAdmin);

    return (
        <aside
            className={cn(
                "fixed left-0 top-0 z-40 h-screen transition-all duration-300 ease-in-out border-r border-[#1a1a1a] bg-black",
                isOpen ? "w-64" : "w-20"
            )}
        >
            <div className="flex h-full flex-col px-3 py-4">
                {/* Logo Section */}
                <div className="mb-8 flex items-center justify-between px-2">
                    <div className={cn("flex items-center gap-2.5 overflow-hidden transition-all duration-300",
                        isOpen ? "w-auto opacity-100" : "w-0 opacity-0")}>
                        {logoSrc && (
                            <img 
                                src={logoSrc} 
                                alt="Logo" 
                                className="h-7 w-auto object-contain select-none flex-shrink-0 cursor-pointer"
                                onClick={() => navigate('/')}
                            />
                        )}
                        <div className="flex flex-col leading-none cursor-pointer" onClick={() => navigate('/')}>
                            <span className="text-white font-black text-xs uppercase tracking-widest leading-none">{brandTitle}</span>
                            <span className="text-neutral-500 font-bold text-[8px] uppercase tracking-[0.2em] leading-none mt-0.5">{brandSubtitle}</span>
                        </div>
                    </div>
                    <button
                        onClick={toggleSidebar}
                        className="flex h-8 w-8 items-center justify-center rounded-sm border border-neutral-800 bg-neutral-900 text-neutral-400 hover:bg-brand-primary hover:border-brand-primary hover:text-white transition-all"
                    >
                        {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                    </button>
                </div>

                {/* Search (only when open) */}
                <div className={cn("mb-6 px-2 transition-all duration-300", isOpen ? "opacity-100" : "opacity-0 pointer-events-none")}>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600" size={16} />
                        <input
                            type="text"
                            placeholder="Buscar..."
                            className="w-full bg-neutral-900 border border-neutral-800 py-3 pl-10 pr-4 text-xs font-semibold tracking-wide text-white focus:border-brand-primary outline-none rounded-none"
                        />
                    </div>
                </div>

                {/* Menu Navigation */}
                <nav className="flex-1 space-y-1">
                    {visibleMenuItems.map((item) => {
                        const isActive = activeSection === item.id;
                        const isAdminItem = !!item.adminOnly;
                        return (
                            <button
                                key={item.id}
                                onClick={() => navigate(item.path)}
                                className={cn(
                                    "group relative flex w-full items-center gap-3 rounded-none px-3 py-3 text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20"
                                        : isAdminItem
                                            ? "text-brand-primary hover:bg-brand-primary/10 border-l-2 border-brand-primary/30 hover:border-brand-primary"
                                            : "text-neutral-500 hover:bg-neutral-900 hover:text-white"
                                )}
                            >
                                <item.icon
                                    size={22}
                                    className={cn(
                                        "transition-transform group-hover:scale-110",
                                        isActive
                                            ? "text-white"
                                            : isAdminItem
                                                ? "text-brand-primary"
                                                : "text-neutral-600 group-hover:text-white"
                                    )}
                                />
                                <span className={cn(
                                    "whitespace-nowrap transition-all duration-300 font-semibold text-sm",
                                    isOpen ? "opacity-100" : "w-0 opacity-0 overflow-hidden"
                                )}>
                                    {item.label}
                                </span>

                                {/* Tooltip when collapsed */}
                                {!isOpen && (
                                    <div className="absolute left-14 z-50 rounded bg-neutral-900 px-3 py-2 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 shadow-2xl border border-neutral-800 whitespace-nowrap">
                                        {item.label}
                                    </div>
                                )}

                                {/* Admin indicator when collapsed */}
                                {isAdminItem && !isOpen && (
                                    <span className="absolute top-1 right-1 h-1.5 w-1.5 bg-brand-primary rounded-full" />
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Footer actions */}
                <div className="mt-auto border-t border-neutral-900 pt-4">
                    <button
                        onClick={onLogout}
                        className="group flex w-full items-center gap-3 rounded-none px-3 py-3 text-sm font-medium text-neutral-500 hover:bg-rose-600 hover:text-white transition-all"
                    >
                        <LogOut size={22} />
                        <span className={cn("whitespace-nowrap transition-all duration-300 font-semibold text-sm", isOpen ? "opacity-100" : "w-0 opacity-0 overflow-hidden")}>
                            Cerrar Sesión
                        </span>
                    </button>
                </div>
            </div>
        </aside>
    );
}
