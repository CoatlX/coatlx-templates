import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { useAuthStore, api } from '@coatlx/auth';
import { toast } from 'react-hot-toast';
import { Lock, User as UserIcon, Loader2 } from 'lucide-react';

export default function Login() {
    const { login } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);
    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            username: '',
            password: ''
        }
    });

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        try {
            const response = await api.post('/login/', data);
            const { access, refresh, user, message } = response.data;
            
            login(access, refresh, user);
            toast.success(message || 'Inicio de sesión exitoso.');
        } catch (error: any) {
            const errorMsg = error.response?.data?.non_field_errors?.[0] || 
                             error.response?.data?.error || 
                             'Nombre de usuario o contraseña incorrectos.';
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-bg-page text-text-main flex items-center justify-center p-4 relative overflow-hidden">
            {/* Imagen 1 (Top) */}
            <img 
                src="/login-bg-1.jfif" 
                alt="Top background" 
                className="absolute opacity-50 z-0 pointer-events-none select-none transition-all
                           top-4 sm:top-8 md:top-[calc(50%-240px-180px)] 
                           h-20 sm:h-28 md:h-40 lg:h-48 w-auto object-contain
                           left-1/2 -translate-x-1/2"
            />

            {/* Imagen 2 (Left) */}
            <img 
                src="/login-bg-2.jfif" 
                alt="Left background" 
                className="hidden md:block absolute opacity-50 z-0 pointer-events-none select-none transition-all
                           left-[calc(50%-224px-180px)] lg:left-[calc(50%-224px-220px)]
                           top-1/2 -translate-y-1/2
                           h-40 lg:h-48 w-auto object-contain"
            />

            {/* Imagen 3 (Right) */}
            <img 
                src="/login-bg-3.jpg" 
                alt="Right background" 
                className="hidden md:block absolute opacity-50 z-0 pointer-events-none select-none transition-all
                           left-[calc(50%+224px+20px)] lg:left-[calc(50%+224px+40px)]
                           top-1/2 -translate-y-1/2
                           h-40 lg:h-48 w-auto object-contain"
            />

            {/* Imagen 4 (Bottom) */}
            <img 
                src="/login-bg-4.jfif" 
                alt="Bottom background" 
                className="absolute opacity-50 z-0 pointer-events-none select-none transition-all
                           bottom-4 sm:bottom-8 md:top-[calc(50%+240px+40px)]
                           h-20 sm:h-28 md:h-40 lg:h-48 w-auto object-contain
                           left-1/2 -translate-x-1/2"
            />

            <div className="w-full max-w-md bg-white border-2 border-neutral-200 p-8 shadow-2xl relative z-10">
                {/* Branding Accent Top Border */}
                <div className="absolute top-0 left-0 w-full h-1 bg-brand-primary"></div>

                {/* Logo & Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <img 
                            src="/oz-logo.png" 
                            alt="Logo" 
                            className="h-8 w-auto object-contain select-none"
                            onError={(e) => {
                                // Fallback if logo not found
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                        <div className="flex flex-col text-left leading-none">
                            <span className="text-neutral-900 font-black text-sm uppercase tracking-widest leading-none">CoatlX</span>
                            <span className="text-neutral-400 font-bold text-[9px] uppercase tracking-[0.2em] leading-none mt-0.5">Sistemas</span>
                        </div>
                    </div>
                    <h2 className="text-xl font-black text-neutral-800 tracking-tight mt-4">INGRESAR AL SISTEMA</h2>
                    <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mt-1">Portal de Operaciones CoatlX</p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    {/* Username Field */}
                    <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1.5">Nombre de Usuario</label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                                <UserIcon size={16} />
                            </span>
                            <input
                                type="text"
                                placeholder="Ingresa tu usuario"
                                {...register('username', { required: 'El nombre de usuario es obligatorio' })}
                                className="w-full pl-9 pr-4 py-2.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-sm bg-white font-medium text-neutral-800 transition-colors placeholder:text-neutral-400 rounded-none"
                            />
                        </div>
                        {errors.username && (
                            <p className="text-2xs font-bold text-brand-primary mt-1 uppercase tracking-wide">{errors.username.message}</p>
                        )}
                    </div>

                    {/* Password Field */}
                    <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1.5">Contraseña</label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                                <Lock size={16} />
                            </span>
                            <input
                                type="password"
                                placeholder="••••••••"
                                {...register('password', { required: 'La contraseña es obligatoria' })}
                                className="w-full pl-9 pr-4 py-2.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-sm bg-white font-medium text-neutral-800 transition-colors placeholder:text-neutral-400 rounded-none"
                            />
                        </div>
                        {errors.password && (
                            <p className="text-2xs font-bold text-brand-primary mt-1 uppercase tracking-wide">{errors.password.message}</p>
                        )}
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-black hover:bg-brand-primary disabled:bg-neutral-800 text-white py-3 px-4 font-black uppercase tracking-widest text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer select-none rounded-none"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                INICIANDO SESIÓN...
                            </>
                        ) : (
                            'INICIAR SESIÓN'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
