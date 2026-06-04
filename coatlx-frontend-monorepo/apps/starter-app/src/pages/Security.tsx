import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { useAuthStore, api } from '@coatlx/auth';
import { toast } from 'react-hot-toast';
import { KeyRound, Loader2, User as UserIcon } from 'lucide-react';

export default function Security() {
    const { user, logout } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);
    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: {
            current_password: '',
            new_password: '',
            confirm_password: ''
        }
    });

    const onSubmit = async (data: any) => {
        if (data.new_password !== data.confirm_password) {
            toast.error('Las contraseñas nuevas no coinciden');
            return;
        }

        setIsLoading(true);
        try {
            const response = await api.post('/change-password/', {
                current_password: data.current_password,
                new_password: data.new_password
            });
            toast.success(response.data.message || 'Contraseña cambiada exitosamente.');
            reset();
            // Cerrar sesión para forzar nuevo inicio
            setTimeout(() => {
                logout();
            }, 1500);
        } catch (error: any) {
            const errorMsg = error.response?.data?.error || 'Error al cambiar la contraseña.';
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="border-l-4 border-brand-primary pl-5">
                <h1 className="text-2xl font-black tracking-tight text-neutral-900">
                    Seguridad del <span className="text-brand-primary">Operador</span>
                </h1>
                <p className="text-neutral-500 font-medium text-sm mt-1">
                    Ajustes de cuenta y preferencias de seguridad del operador.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                {/* Profile Card */}
                <div className="bg-white border-2 border-neutral-200 p-6 rounded-none flex flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-3 border-b border-neutral-200 pb-4 mb-4">
                            <span className="p-2 bg-neutral-100 text-neutral-800">
                                <UserIcon size={20} />
                            </span>
                            <h3 className="text-md font-black text-neutral-800 uppercase tracking-wide">Perfil Administrativo</h3>
                        </div>
                        {user && (
                            <div className="grid grid-cols-2 gap-4 text-sm font-medium">
                                <div>
                                    <p className="text-neutral-400 text-2xs font-bold uppercase tracking-wider">Nombre Completo</p>
                                    <p className="text-neutral-800 mt-1">{user.nombres} {user.apellidos}</p>
                                </div>
                                <div>
                                    <p className="text-neutral-400 text-2xs font-bold uppercase tracking-wider">Nombre de Usuario</p>
                                    <p className="text-neutral-800 mt-1 font-mono text-xs">@{user.username}</p>
                                </div>
                                <div>
                                    <p className="text-neutral-400 text-2xs font-bold uppercase tracking-wider">Correo Institucional</p>
                                    <p className="text-neutral-800 mt-1 truncate">{user.email}</p>
                                </div>
                                <div>
                                    <p className="text-neutral-400 text-2xs font-bold uppercase tracking-wider">Rol de Sistema</p>
                                    <p className="text-neutral-800 mt-1 uppercase text-xs font-extrabold text-brand-primary">
                                        {user.is_superuser ? 'Superusuario' : (user.is_staff ? 'Administrador' : 'Operador')}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="border-t border-neutral-100 pt-4 mt-6 text-2xs font-bold text-neutral-400 uppercase tracking-widest">
                        Sesión Activa - CoatlX Standard
                    </div>
                </div>

                {/* Change Password Card */}
                <div className="bg-white border-2 border-neutral-200 p-6 rounded-none">
                    <div className="flex items-center gap-3 border-b border-neutral-200 pb-4 mb-5">
                        <span className="p-2 bg-neutral-100 text-neutral-800">
                            <KeyRound size={20} />
                        </span>
                        <h3 className="text-md font-black text-neutral-800 uppercase tracking-wide">Seguridad de la Cuenta</h3>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {/* Current Password */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Contraseña Actual</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                {...register('current_password', { required: 'La contraseña actual es obligatoria' })}
                                className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs bg-white font-medium text-neutral-800 transition-colors placeholder:text-neutral-400 rounded-none"
                            />
                            {errors.current_password && (
                                <p className="text-2xs font-bold text-brand-primary mt-1 uppercase tracking-wide">{errors.current_password.message}</p>
                            )}
                        </div>

                        {/* New Password */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Nueva Contraseña</label>
                            <input
                                type="password"
                                placeholder="Mínimo 8 caracteres"
                                {...register('new_password', { 
                                    required: 'La nueva contraseña es obligatoria',
                                    minLength: { value: 8, message: 'La contraseña debe tener al menos 8 caracteres' }
                                })}
                                className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs bg-white font-medium text-neutral-800 transition-colors placeholder:text-neutral-400 rounded-none"
                            />
                            {errors.new_password && (
                                <p className="text-2xs font-bold text-brand-primary mt-1 uppercase tracking-wide">{errors.new_password.message}</p>
                            )}
                        </div>

                        {/* Confirm New Password */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Confirmar Nueva Contraseña</label>
                            <input
                                type="password"
                                placeholder="Confirma tu contraseña"
                                {...register('confirm_password', { required: 'Confirmar la contraseña es obligatorio' })}
                                className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs bg-white font-medium text-neutral-800 transition-colors placeholder:text-neutral-400 rounded-none"
                            />
                            {errors.confirm_password && (
                                <p className="text-2xs font-bold text-brand-primary mt-1 uppercase tracking-wide">{errors.confirm_password.message}</p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-black hover:bg-brand-primary disabled:bg-neutral-800 text-white py-2.5 px-4 font-black uppercase tracking-widest text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer select-none rounded-none"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 size={13} className="animate-spin" />
                                    ACTUALIZANDO...
                                </>
                            ) : (
                                'CAMBIAR CONTRASEÑA'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
