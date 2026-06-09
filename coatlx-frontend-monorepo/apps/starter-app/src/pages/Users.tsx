import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@coatlx/auth';
import { 
    useUsersQuery, 
    useCreateUserMutation, 
    useUpdateUserMutation, 
    useDeleteUserMutation,
    useGroupsQuery
} from '../hooks/useUsers';
import { DataTable, ConfirmDeleteDrawer } from '@coatlx/ui';
import type { ColumnDef, User } from '@coatlx/ui';
import { Plus, Edit2, Trash2, X, ShieldAlert, CheckCircle, Database } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Users() {
    const { user: currentUser } = useAuthStore();
    const { data: users = [], isLoading, isError } = useUsersQuery();
    const { data: groups = [] } = useGroupsQuery();
    
    const createUserMutation = useCreateUserMutation();
    const updateUserMutation = useUpdateUserMutation();
    const deleteUserMutation = useDeleteUserMutation();

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [deletingUser, setDeletingUser] = useState<User | null>(null);

    const { register: registerCreate, handleSubmit: handleCreateSubmit, reset: resetCreate, formState: { errors: createErrors } } = useForm({
        defaultValues: {
            username: '',
            email: '',
            password: '',
            nombres: '',
            apellidos: '',
            genero: 'M',
            is_staff: false,
            groups: [] as string[]
        }
    });

    const { register: registerEdit, handleSubmit: handleEditSubmit, reset: resetEdit, formState: { errors: editErrors } } = useForm({
        defaultValues: {
            email: '',
            nombres: '',
            apellidos: '',
            genero: 'M',
            is_staff: false,
            is_active: true,
            groups: [] as string[]
        }
    });

    const onCreateSubmit = (data: any) => {
        // Convert groups format to array of IDs
        const formattedData = {
            ...data,
            groups: Array.isArray(data.groups) ? data.groups.map(Number) : []
        };
        createUserMutation.mutate(formattedData, {
            onSuccess: () => {
                setIsCreateOpen(false);
                resetCreate();
            }
        });
    };

    const onEditSubmit = (data: any) => {
        if (!editingUser) return;
        const formattedData = {
            ...data,
            groups: Array.isArray(data.groups) ? data.groups.map(Number) : []
        };
        updateUserMutation.mutate({
            id: editingUser.id,
            data: formattedData
        }, {
            onSuccess: () => {
                setIsEditOpen(false);
                setEditingUser(null);
            }
        });
    };

    const openEditModal = (user: User) => {
        setEditingUser(user);
        setIsEditOpen(true);
        resetEdit({
            email: user.email || '',
            nombres: user.nombres || '',
            apellidos: user.apellidos || '',
            genero: user.genero || 'M',
            is_staff: !!user.is_staff,
            is_active: user.is_active !== false,
            groups: Array.isArray(user.groups) ? user.groups.map((g: any) => String(g.id)) : []
        });
    };

    const openDeleteDrawer = (user: User) => {
        if (user.id === currentUser?.id) {
            toast.error('No puedes desactivar tu propia cuenta.');
            return;
        }
        setDeletingUser(user);
        setIsDeleteOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!deletingUser) return;
        deleteUserMutation.mutate(deletingUser.id, {
            onSuccess: () => {
                setIsDeleteOpen(false);
                setDeletingUser(null);
            }
        });
    };

    const columns: ColumnDef<User>[] = [
        {
            accessorKey: 'id',
            header: 'ID',
        },
        {
            accessorKey: 'username',
            header: 'Usuario',
            cell: ({ getValue }) => <span className="font-mono text-xs">{getValue() as string}</span>
        },
        {
            header: 'Nombre Completo',
            cell: ({ row }) => `${row.original.nombres} ${row.original.apellidos}`
        },
        {
            accessorKey: 'email',
            header: 'Correo Electrónico',
        },
        {
            accessorKey: 'is_active',
            header: 'Estado',
            cell: ({ getValue }) => {
                const isActive = getValue() as boolean;
                return isActive !== false ? (
                    <span className="px-2 py-0.5 text-2xs font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-300">
                        Activo
                    </span>
                ) : (
                    <span className="px-2 py-0.5 text-2xs font-extrabold uppercase bg-neutral-100 text-neutral-500 border border-neutral-300">
                        Inactivo
                    </span>
                );
            }
        },
        {
            accessorKey: 'is_staff',
            header: 'Rol',
            cell: ({ getValue }) => {
                const isStaff = getValue() as boolean;
                return isStaff ? (
                    <span className="px-2 py-0.5 text-2xs font-extrabold uppercase bg-brand-primary/10 text-brand-primary tracking-wider">
                        Administrador
                    </span>
                ) : (
                    <span className="px-2 py-0.5 text-2xs font-extrabold uppercase bg-neutral-100 text-neutral-500 tracking-wider">
                        Operador
                    </span>
                );
            }
        },
        {
            header: 'Acciones',
            cell: ({ row }) => (
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => openEditModal(row.original)}
                        className="p-1 border border-neutral-300 hover:border-black hover:bg-neutral-50 text-neutral-600 hover:text-black transition-colors"
                        title="Editar Usuario"
                    >
                        <Edit2 size={13} />
                    </button>
                    {row.original.is_active !== false && (
                        <button
                            onClick={() => openDeleteDrawer(row.original)}
                            className="p-1 border border-neutral-300 hover:border-brand-primary hover:bg-brand-primary/5 text-neutral-600 hover:text-brand-primary transition-colors"
                            title="Desactivar Usuario"
                        >
                            <Trash2 size={13} />
                        </button>
                    )}
                </div>
            )
        }
    ];

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex items-start justify-between border-l-4 border-brand-primary pl-5">
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-neutral-900">
                        Gestión de <span className="text-brand-primary">Usuarios</span>
                    </h1>
                    <p className="text-neutral-500 font-medium text-sm mt-1">
                        Administra operadores de sistema, contraseñas, roles y accesos grupales.
                    </p>
                </div>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-black hover:bg-brand-primary text-white font-black uppercase text-xs tracking-wider py-2.5 px-4 flex items-center gap-1.5 transition-colors cursor-pointer select-none rounded-none"
                >
                    <Plus size={14} />
                    Invitar Usuario
                </button>
            </div>

            {/* Error alerts */}
            {isError && (
                <div className="bg-amber-50 border-2 border-amber-300 p-4 flex items-center gap-3 text-amber-800 text-sm font-semibold rounded-none">
                    <Database className="h-5 w-5 text-amber-600 flex-shrink-0" />
                    <div>
                        No se pudo conectar a la API de Django. Revisa el estado del servidor en la dirección local configurada.
                    </div>
                </div>
            )}

            {/* Grid display */}
            {isLoading ? (
                <div className="space-y-4 py-8">
                    <div className="h-8 bg-neutral-200 animate-pulse w-full max-w-xs rounded-none"></div>
                    <div className="h-64 bg-neutral-200 animate-pulse w-full rounded-none"></div>
                </div>
            ) : (
                <div className="bg-white p-2">
                    <DataTable 
                        columns={columns} 
                        data={users} 
                        searchColumn="username"
                        searchPlaceholder="Buscar por nombre de usuario..."
                    />
                </div>
            )}

            {/* Modal: Crear Usuario */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-neutral-200 w-full max-w-xl p-6 shadow-2xl relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-brand-primary"></div>
                        <button 
                            onClick={() => setIsCreateOpen(false)}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-black"
                        >
                            <X size={18} />
                        </button>
                        <h3 className="text-lg font-black text-neutral-800 uppercase tracking-wide mb-4">Invitar Nuevo Usuario</h3>

                        <form onSubmit={handleCreateSubmit(onCreateSubmit)} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Usuario</label>
                                    <input 
                                        type="text" 
                                        placeholder="ej. pedro_g"
                                        {...registerCreate('username', { required: 'Usuario es obligatorio' })}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                    />
                                    {createErrors.username && <p className="text-2xs font-bold text-brand-primary mt-0.5">{createErrors.username.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Correo Electrónico</label>
                                    <input 
                                        type="email" 
                                        placeholder="pedro.gomez@coatlx.com"
                                        {...registerCreate('email', { required: 'Correo es obligatorio' })}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                    />
                                    {createErrors.email && <p className="text-2xs font-bold text-brand-primary mt-0.5">{createErrors.email.message}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Contraseña Provisoria</label>
                                    <input 
                                        type="password" 
                                        placeholder="Mínimo 8 caracteres"
                                        {...registerCreate('password', { 
                                            required: 'Contraseña es obligatoria',
                                            minLength: { value: 8, message: 'Mínimo 8 caracteres' }
                                        })}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                    />
                                    {createErrors.password && <p className="text-2xs font-bold text-brand-primary mt-0.5">{createErrors.password.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Género</label>
                                    <select 
                                        {...registerCreate('genero')}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-bold rounded-none"
                                    >
                                        <option value="M">Masculino</option>
                                        <option value="F">Femenino</option>
                                        <option value="O">Otro</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Nombres</label>
                                    <input 
                                        type="text" 
                                        {...registerCreate('nombres')}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Apellidos</label>
                                    <input 
                                        type="text" 
                                        {...registerCreate('apellidos')}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 items-center bg-neutral-50 p-3 border border-neutral-200">
                                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-700 cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        {...registerCreate('is_staff')}
                                        className="accent-brand-primary h-4 w-4"
                                    />
                                    ¿Es Administrador de Sistema?
                                </label>
                            </div>

                            {/* Grupos Picker */}
                            {groups.length > 0 && (
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Asignar Grupos de Privilegios</label>
                                    <div className="grid grid-cols-2 gap-2 border border-neutral-200 p-3 max-h-24 overflow-y-auto">
                                        {groups.map(g => (
                                            <label key={g.id} className="flex items-center gap-2 text-xs font-bold text-neutral-600 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    value={g.id}
                                                    {...registerCreate('groups')}
                                                    className="accent-brand-primary h-3.5 w-3.5"
                                                />
                                                {g.name}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <button 
                                type="submit"
                                disabled={createUserMutation.isPending}
                                className="w-full bg-black hover:bg-brand-primary text-white py-3 px-4 font-black uppercase tracking-widest text-xs transition-colors flex items-center justify-center rounded-none cursor-pointer"
                            >
                                {createUserMutation.isPending ? 'CREANDO...' : 'INVITAR OPERADOR'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Editar Usuario */}
            {isEditOpen && editingUser && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-neutral-200 w-full max-w-xl p-6 shadow-2xl relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-brand-primary"></div>
                        <button 
                            onClick={() => {
                                setIsEditOpen(false);
                                setEditingUser(null);
                            }}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-black"
                        >
                            <X size={18} />
                        </button>
                        <h3 className="text-lg font-black text-neutral-800 uppercase tracking-wide mb-4">
                            Editar Usuario: <span className="font-mono text-neutral-500 font-bold">@{editingUser.username}</span>
                        </h3>

                        <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Nombres</label>
                                    <input 
                                        type="text" 
                                        {...registerEdit('nombres', { required: 'Nombre es obligatorio' })}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                    />
                                    {editErrors.nombres && <p className="text-2xs font-bold text-brand-primary mt-0.5">{editErrors.nombres.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Apellidos</label>
                                    <input 
                                        type="text" 
                                        {...registerEdit('apellidos', { required: 'Apellidos son obligatorios' })}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                    />
                                    {editErrors.apellidos && <p className="text-2xs font-bold text-brand-primary mt-0.5">{editErrors.apellidos.message}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Correo Electrónico</label>
                                    <input 
                                        type="email" 
                                        {...registerEdit('email', { required: 'Correo es obligatorio' })}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                    />
                                    {editErrors.email && <p className="text-2xs font-bold text-brand-primary mt-0.5">{editErrors.email.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Género</label>
                                    <select 
                                        {...registerEdit('genero')}
                                        className="w-full px-3 py-1.5 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-bold rounded-none"
                                    >
                                        <option value="M">Masculino</option>
                                        <option value="F">Femenino</option>
                                        <option value="O">Otro</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 bg-neutral-50 p-3 border border-neutral-200">
                                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-700 cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        {...registerEdit('is_staff')}
                                        className="accent-brand-primary h-4 w-4"
                                    />
                                    ¿Es Staff/Admin?
                                </label>
                                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-700 cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        {...registerEdit('is_active')}
                                        className="accent-brand-primary h-4 w-4"
                                    />
                                    ¿Cuenta Activa?
                                </label>
                            </div>

                            {/* Grupos Picker */}
                            {groups.length > 0 && (
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Actualizar Grupos</label>
                                    <div className="grid grid-cols-2 gap-2 border border-neutral-200 p-3 max-h-24 overflow-y-auto">
                                        {groups.map(g => (
                                            <label key={g.id} className="flex items-center gap-2 text-xs font-bold text-neutral-600 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    value={g.id}
                                                    {...registerEdit('groups')}
                                                    className="accent-brand-primary h-3.5 w-3.5"
                                                />
                                                {g.name}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <button 
                                type="submit"
                                disabled={updateUserMutation.isPending}
                                className="w-full bg-black hover:bg-brand-primary text-white py-3 px-4 font-black uppercase tracking-widest text-xs transition-colors flex items-center justify-center rounded-none cursor-pointer"
                            >
                                {updateUserMutation.isPending ? 'GUARDANDO...' : 'GUARDAR CAMBIOS'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Drawer: Confirmar Eliminación (Soft Delete) */}
            <ConfirmDeleteDrawer
                isOpen={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Desactivar Usuario"
                itemName={deletingUser?.username || ''}
                warningText="Esta acción desactivará al usuario en el sistema. Su cuenta permanecerá registrada pero no podrá iniciar sesión. Podrá ser reactivada por un administrador del sistema en el futuro."
                confirmPlaceholder="Escribe el nombre de usuario para confirmar"
                confirmButtonText="Desactivar Usuario (Soft Delete)"
                isLoading={deleteUserMutation.isPending}
            />
        </div>
    );
}
