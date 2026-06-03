import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { useAuthStore, api } from '@coatlx/auth';
import { toast } from 'react-hot-toast';
import { User as UserIcon, Loader2, Save } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function Profile() {
    const { user: storeUser, login } = useAuthStore();
    const queryClient = useQueryClient();

    // Consultar perfil directamente de la API para asegurar datos frescos
    const { data: profileUser, isLoading } = useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const response = await api.get('/profile/');
            return response.data;
        }
    });

    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: {
            email: '',
            nombres: '',
            apellidos: '',
            genero: ''
        }
    });

    // Resetear formulario cuando se cargan los datos de la API
    useEffect(() => {
        if (profileUser) {
            reset({
                email: profileUser.email || '',
                nombres: profileUser.nombres || '',
                apellidos: profileUser.apellidos || '',
                genero: profileUser.genero || ''
            });
        }
    }, [profileUser, reset]);

    const updateProfileMutation = useMutation({
        mutationFn: async (formData: any) => {
            const response = await api.put('/profile/', formData);
            return response.data;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['profile'] });
            
            // Actualizar la tienda Zustand con los nuevos datos del usuario
            if (storeUser && data.user) {
                // Recuperar tokens actuales
                const access = localStorage.getItem('accessToken') || '';
                const refresh = localStorage.getItem('refreshToken') || '';
                login(access, refresh, data.user);
            }
            toast.success(data.message || 'Perfil actualizado correctamente.');
        },
        onError: (error: any) => {
            const errorMsg = error.response?.data ? Object.values(error.response.data).flat().join(', ') : 'Error al actualizar el perfil';
            toast.error(errorMsg);
        }
    });

    const onSubmit = (data: any) => {
        updateProfileMutation.mutate(data);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-[#C8102E]" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl">
            {/* Header */}
            <div className="mb-6 border-l-4 border-[#C8102E] pl-5">
                <h1 className="text-2xl font-black tracking-tight text-neutral-900">
                    Mi <span className="text-[#C8102E]">Perfil</span>
                </h1>
                <p className="text-neutral-500 font-medium text-sm mt-1">
                    Edita tus datos personales e información de contacto.
                </p>
            </div>

            <div className="bg-white border-2 border-neutral-200 p-6 rounded-none mt-8">
                <div className="flex items-center gap-3 border-b border-neutral-200 pb-4 mb-6">
                    <span className="p-2 bg-neutral-100 text-neutral-800">
                        <UserIcon size={20} />
                    </span>
                    <h3 className="text-md font-black text-neutral-800 uppercase tracking-wide">Datos Personales</h3>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Nombres */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Nombres</label>
                            <input
                                type="text"
                                {...register('nombres', { required: 'El nombre es obligatorio' })}
                                className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-[#C8102E] text-xs bg-white font-medium text-neutral-800 transition-colors rounded-none"
                            />
                            {errors.nombres && (
                                <p className="text-2xs font-bold text-[#C8102E] mt-1 uppercase tracking-wide">{errors.nombres.message}</p>
                            )}
                        </div>

                        {/* Apellidos */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Apellidos</label>
                            <input
                                type="text"
                                {...register('apellidos', { required: 'Los apellidos son obligatorios' })}
                                className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-[#C8102E] text-xs bg-white font-medium text-neutral-800 transition-colors rounded-none"
                            />
                            {errors.apellidos && (
                                <p className="text-2xs font-bold text-[#C8102E] mt-1 uppercase tracking-wide">{errors.apellidos.message}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Correo */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Correo Electrónico</label>
                            <input
                                type="email"
                                {...register('email', { 
                                    required: 'El correo electrónico es obligatorio',
                                    pattern: { value: /^\S+@\S+$/i, message: 'Formato de correo inválido' }
                                })}
                                className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-[#C8102E] text-xs bg-white font-medium text-neutral-800 transition-colors rounded-none"
                            />
                            {errors.email && (
                                <p className="text-2xs font-bold text-[#C8102E] mt-1 uppercase tracking-wide">{errors.email.message}</p>
                            )}
                        </div>

                        {/* Género */}
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Género</label>
                            <select
                                {...register('genero', { required: 'El género es obligatorio' })}
                                className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-[#C8102E] text-xs bg-white font-bold text-neutral-800 transition-colors rounded-none"
                            >
                                <option value="">Selecciona género</option>
                                <option value="M">Masculino</option>
                                <option value="F">Femenino</option>
                                <option value="O">Otro</option>
                            </select>
                            {errors.genero && (
                                <p className="text-2xs font-bold text-[#C8102E] mt-1 uppercase tracking-wide">{errors.genero.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={updateProfileMutation.isPending}
                        className="w-full md:w-auto bg-black hover:bg-[#C8102E] disabled:bg-neutral-800 text-white py-2.5 px-6 font-black uppercase tracking-widest text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer select-none rounded-none"
                    >
                        {updateProfileMutation.isPending ? (
                            <>
                                <Loader2 size={13} className="animate-spin" />
                                GUARDANDO...
                            </>
                        ) : (
                            <>
                                <Save size={13} />
                                GUARDAR CAMBIOS
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
