import { useAuthStore } from '@coatlx/auth';

export default function Dashboard() {
    const { user } = useAuthStore();

    return (
        <div>
            <div className="mb-6 border-l-4 border-brand-primary pl-5">
                <p className="text-xs font-bold uppercase tracking-widest text-brand-primary mb-1">
                    Entorno de Desarrollo CoatlX
                </p>
                <h1 className="text-3xl font-black tracking-tight text-neutral-900 leading-none">
                    Dashboard <span className="text-brand-primary">General</span>
                </h1>
                <p className="text-neutral-500 font-medium text-sm mt-2">
                    Bienvenido, {user?.nombres || user?.username}. Este es tu panel de inicio para la administración del sistema.
                </p>
            </div>

            {/* Dashboard Widgets Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="bg-white border-2 border-neutral-200 p-6 rounded-none relative overflow-hidden group hover:border-brand-primary transition-all">
                    <h3 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Estado Core Auth</h3>
                    <p className="text-2xl font-black text-neutral-900 mt-2">JWT Autenticado</p>
                    <span className="text-xs font-semibold text-emerald-600 block mt-2">Simple JWT Activado (30m)</span>
                </div>

                <div className="bg-white border-2 border-neutral-200 p-6 rounded-none relative overflow-hidden group hover:border-brand-primary transition-all">
                    <h3 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">TanStack Query</h3>
                    <p className="text-2xl font-black text-neutral-900 mt-2">v5 Activa</p>
                    <span className="text-xs font-semibold text-blue-600 block mt-2">Hooks y Caché Centralizados</span>
                </div>

                <div className="bg-white border-2 border-neutral-200 p-6 rounded-none relative overflow-hidden group hover:border-brand-primary transition-all">
                    <h3 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Zustand Store</h3>
                    <p className="text-2xl font-black text-neutral-900 mt-2">useAuthStore</p>
                    <span className="text-xs font-semibold text-brand-primary block mt-2">Sesión persistida localmente</span>
                </div>
            </div>
        </div>
    );
}
