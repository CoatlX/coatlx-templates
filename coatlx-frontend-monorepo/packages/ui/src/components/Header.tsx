import { useState, useRef, useEffect } from 'react';
import {
    Bell,
    ChevronDown,
    User as UserIcon,
    Lock,
    LogOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { User } from '../types';
import { cn } from '../utils';

type HeaderDropdownItem = {
    label: string;
    icon: any;
    action: () => void;
    danger?: boolean;
};

type HeaderProps = {
    title: string;
    user: User;
    onLogout: () => void;
    logoSrc?: string;
    brandTitle?: string;
    brandSubtitle?: string;
    customMenuItems?: HeaderDropdownItem[];
};

export default function Header({ 
    title, 
    user, 
    onLogout, 
    logoSrc = '/oz-logo.png', 
    brandTitle = 'CoatlX', 
    brandSubtitle = 'Sistemas',
    customMenuItems
}: HeaderProps) {
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const defaultMenuItems: HeaderDropdownItem[] = [
        { label: 'Mi Perfil', icon: UserIcon, action: () => navigate('/perfil') },
        { label: 'Seguridad', icon: Lock, action: () => navigate('/seguridad') },
        { label: 'Cerrar sesión', icon: LogOut, action: onLogout, danger: true },
    ];

    const menuItems = customMenuItems || defaultMenuItems;

    return (
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#1a1a1a] bg-black px-8">
            <div className="flex items-center gap-5">
                {/* Brand Logo & Title */}
                <div className="flex items-center gap-2.5 border-r border-neutral-800 pr-5">
                    {logoSrc && (
                        <img 
                            src={logoSrc} 
                            alt="Logo" 
                            className="h-7 w-auto object-contain select-none flex-shrink-0"
                        />
                    )}
                    <div className="flex flex-col leading-none">
                        <span className="text-white font-black text-[11px] uppercase tracking-widest leading-none">{brandTitle}</span>
                        <span className="text-neutral-500 font-bold text-[8px] uppercase tracking-[0.2em] leading-none mt-0.5">{brandSubtitle}</span>
                    </div>
                </div>

                {/* Page Title */}
                <h2 className="text-base font-black uppercase tracking-wider text-white select-none">
                    {title}
                </h2>
            </div>

            <div className="flex items-center gap-6">
                {/* Notifications Button */}
                <button className="relative flex h-9 w-9 items-center justify-center border border-neutral-800 text-neutral-400 hover:bg-neutral-900 hover:text-white transition-colors rounded-sm">
                    <Bell size={18} />
                    <span className="absolute right-2 top-2 h-1.5 w-1.5 bg-brand-primary rounded-full" />
                </button>

                {/* User Dropdown */}
                <div className="relative" ref={menuRef}>
                    <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="flex items-center gap-3 border border-neutral-800 bg-neutral-900/50 hover:bg-neutral-900 px-3.5 py-1.5 transition-colors duration-200 cursor-pointer rounded-sm"
                    >
                        <div className="flex h-7 w-7 items-center justify-center bg-neutral-800 text-xs font-black text-white uppercase rounded-sm border border-neutral-700 overflow-hidden">
                            {user?.foto ? (
                                <img 
                                    src={user.foto.startsWith('http') ? user.foto : `http://127.0.0.1:8000${user.foto}`} 
                                    alt="Avatar" 
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                user?.nombres ? user.nombres[0] : (user?.username ? user.username[0] : 'U')
                            )}
                        </div>
                        <div className="hidden flex-col items-start leading-none md:flex">
                            <span className="text-xs font-bold text-white max-w-[120px] truncate">
                                {user?.nombres ? `${user.nombres}` : `@${user?.username}`}
                            </span>
                            <span className="text-[9px] font-semibold text-neutral-500 uppercase tracking-wider mt-0.5">
                                {user?.is_superuser ? 'Superuser' : (user?.is_staff ? 'Admin' : 'Operador')}
                            </span>
                        </div>
                        <ChevronDown size={14} className={cn("text-neutral-500 transition-transform duration-200", isMenuOpen && "rotate-180")} />
                    </button>

                    {/* Dropdown Menu */}
                    {isMenuOpen && (
                        <div className="absolute right-0 mt-2 w-48 border border-neutral-800 bg-neutral-950 p-1 shadow-2xl animate-in fade-in slide-in-from-top-1 duration-100 rounded-sm">
                            <div className="px-3 py-2 border-b border-neutral-900 mb-1">
                                <p className="text-xs font-bold text-white truncate">{user?.nombres} {user?.apellidos}</p>
                                <p className="text-[10px] text-neutral-500 truncate mt-0.5">{user?.email}</p>
                            </div>
                            {menuItems.map((item, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        item.action();
                                    }}
                                    className={cn(
                                        "flex w-full items-center gap-2.5 px-3 py-2 text-xs font-bold transition-colors rounded-sm",
                                        item.danger 
                                            ? "text-red-400 hover:bg-red-500/10 hover:text-red-300" 
                                            : "text-neutral-400 hover:bg-neutral-900 hover:text-white"
                                    )}
                                >
                                    <item.icon size={14} />
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
