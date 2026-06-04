import { useState, useEffect } from 'react';
import { Palette, Check, Sun, Moon } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface ThemeDefinition {
    id: string;
    name: string;
    type: 'claro' | 'oscuro';
    bg: string;
    cardBg: string;
    primary: string;
    text: string;
    description: string;
}

const themes: ThemeDefinition[] = [
    // 4 Claros
    {
        id: 'coatlx-red',
        name: 'CoatlX Rojo',
        type: 'claro',
        bg: '#F0F2F5',
        cardBg: '#FFFFFF',
        primary: '#C8102E',
        text: '#1A1A1A',
        description: 'Tema corporativo oficial CoatlX claro con acentos rojos.'
    },
    {
        id: 'ocean-blue',
        name: 'Azul Océano',
        type: 'claro',
        bg: '#F0F9FF',
        cardBg: '#FFFFFF',
        primary: '#0284C7',
        text: '#0F172A',
        description: 'Fresco e institucional con acentos azules relajantes.'
    },
    {
        id: 'forest-emerald',
        name: 'Bosque Esmeralda',
        type: 'claro',
        bg: '#F0FDF4',
        cardBg: '#FFFFFF',
        primary: '#059669',
        text: '#061F14',
        description: 'Limpio y natural con acentos verdes ecológicos.'
    },
    {
        id: 'corporate-slate',
        name: 'Gris Corporativo',
        type: 'claro',
        bg: '#F8FAFC',
        cardBg: '#FFFFFF',
        primary: '#475569',
        text: '#0F172A',
        description: 'Tema neutral de oficina sobrio con escala de grises.'
    },
    // 4 Oscuros
    {
        id: 'obsidian-dark',
        name: 'Rojo Obsidiana',
        type: 'oscuro',
        bg: '#09090B',
        cardBg: '#18181B',
        primary: '#EF4444',
        text: '#FAFAFA',
        description: 'Tema oscuro de alto contraste con acentos rojos intensos.'
    },
    {
        id: 'deep-sapphire',
        name: 'Zafiro Nocturno',
        type: 'oscuro',
        bg: '#030712',
        cardBg: '#111827',
        primary: '#38BDF8',
        text: '#F9FAFB',
        description: 'Tema oscuro azulado profundo con acentos cian.'
    },
    {
        id: 'midnight-emerald',
        name: 'Esmeralda Medianoche',
        type: 'oscuro',
        bg: '#030F0C',
        cardBg: '#0A1C17',
        primary: '#34D399',
        text: '#F4FBF7',
        description: 'Tema oscuro elegante con acentos en verde jade.'
    },
    {
        id: 'cyber-amber',
        name: 'Ámbar Terminal',
        type: 'oscuro',
        bg: '#0A0906',
        cardBg: '#15120C',
        primary: '#F59E0B',
        text: '#FEFDFC',
        description: 'Estilo terminal clásico retro con iluminación ámbar.'
    }
];

export default function Config() {
    const [currentTheme, setCurrentTheme] = useState('coatlx-red');

    useEffect(() => {
        const storedTheme = localStorage.getItem('coatlx-theme') || 'coatlx-red';
        setCurrentTheme(storedTheme);
    }, []);

    const handleThemeChange = (themeId: string, themeName: string) => {
        setCurrentTheme(themeId);
        localStorage.setItem('coatlx-theme', themeId);
        document.documentElement.setAttribute('data-theme', themeId);
        toast.success(`Tema cambiado a ${themeName}`);
    };

    const lightThemes = themes.filter(t => t.type === 'claro');
    const darkThemes = themes.filter(t => t.type === 'oscuro');

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="border-l-4 border-brand-primary pl-5">
                <h1 className="text-2xl font-black tracking-tight text-neutral-900">
                    Personalización de la <span className="text-brand-primary">Plataforma</span>
                </h1>
                <p className="text-neutral-500 font-medium text-sm mt-1">
                    Cambia la apariencia y el tema de color global de tu entorno de trabajo.
                </p>
            </div>

            {/* Light Themes Grid */}
            <div>
                <div className="flex items-center gap-2 border-b border-neutral-200 pb-3 mb-6">
                    <Sun size={18} className="text-amber-500" />
                    <h2 className="text-sm font-black text-neutral-800 uppercase tracking-widest">
                        Temas Claros
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {lightThemes.map((theme) => {
                        const isActive = currentTheme === theme.id;
                        return (
                            <button
                                key={theme.id}
                                onClick={() => handleThemeChange(theme.id, theme.name)}
                                className={`group flex flex-col justify-between text-left p-5 border-2 transition-all cursor-pointer rounded-none relative overflow-hidden h-44 ${
                                    isActive
                                        ? 'border-brand-primary bg-white shadow-lg'
                                        : 'border-neutral-200 bg-white hover:border-neutral-400'
                                }`}
                            >
                                {isActive && (
                                    <span className="absolute top-2 right-2 bg-brand-primary text-white p-1 rounded-sm">
                                        <Check size={12} className="stroke-[3]" />
                                    </span>
                                )}
                                
                                <div>
                                    <h3 className="font-black text-sm text-neutral-900 uppercase tracking-wider">{theme.name}</h3>
                                    <p className="text-2xs font-semibold text-neutral-400 mt-1 uppercase tracking-wider">Claro</p>
                                    <p className="text-xs text-neutral-500 mt-2 font-medium leading-relaxed">{theme.description}</p>
                                </div>

                                {/* Palette Preview */}
                                <div className="flex gap-1.5 mt-4 pt-3 border-t border-neutral-100 w-full">
                                    <span className="h-4 w-4 rounded-full border border-neutral-200" style={{ backgroundColor: theme.primary }} title="Color Primario" />
                                    <span className="h-4 w-4 rounded-full border border-neutral-200" style={{ backgroundColor: theme.bg }} title="Fondo de Página" />
                                    <span className="h-4 w-4 rounded-full border border-neutral-200" style={{ backgroundColor: theme.cardBg }} title="Fondo de Tarjeta" />
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Dark Themes Grid */}
            <div className="pt-4">
                <div className="flex items-center gap-2 border-b border-neutral-200 pb-3 mb-6">
                    <Moon size={18} className="text-indigo-500" />
                    <h2 className="text-sm font-black text-neutral-800 uppercase tracking-widest">
                        Temas Oscuros
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {darkThemes.map((theme) => {
                        const isActive = currentTheme === theme.id;
                        return (
                            <button
                                key={theme.id}
                                onClick={() => handleThemeChange(theme.id, theme.name)}
                                className={`group flex flex-col justify-between text-left p-5 border-2 transition-all cursor-pointer rounded-none relative overflow-hidden h-44 ${
                                    isActive
                                        ? 'border-brand-primary bg-white shadow-lg'
                                        : 'border-neutral-200 bg-white hover:border-neutral-400'
                                }`}
                            >
                                {isActive && (
                                    <span className="absolute top-2 right-2 bg-brand-primary text-white p-1 rounded-sm">
                                        <Check size={12} className="stroke-[3]" />
                                    </span>
                                )}
                                
                                <div>
                                    <h3 className="font-black text-sm text-neutral-900 uppercase tracking-wider">{theme.name}</h3>
                                    <p className="text-2xs font-semibold text-neutral-400 mt-1 uppercase tracking-wider">Oscuro</p>
                                    <p className="text-xs text-neutral-500 mt-2 font-medium leading-relaxed">{theme.description}</p>
                                </div>

                                {/* Palette Preview */}
                                <div className="flex gap-1.5 mt-4 pt-3 border-t border-neutral-100 w-full">
                                    <span className="h-4 w-4 rounded-full border border-neutral-200" style={{ backgroundColor: theme.primary }} title="Color Primario" />
                                    <span className="h-4 w-4 rounded-full border border-neutral-200" style={{ backgroundColor: theme.bg }} title="Fondo de Página" />
                                    <span className="h-4 w-4 rounded-full border border-neutral-200" style={{ backgroundColor: theme.cardBg }} title="Fondo de Tarjeta" />
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
