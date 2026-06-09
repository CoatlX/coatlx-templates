import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { 
    useGroupsQuery, 
    usePermissionsQuery, 
    useCreateGroupMutation, 
    useUpdateGroupMutation, 
    useDeleteGroupMutation 
} from '../hooks/useUsers';
import { PermissionPicker, ConfirmDeleteDrawer } from '@coatlx/ui';
import { Plus, Edit2, Trash2, X, Shield, Users, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Groups() {
    const { data: groups = [], isLoading: isLoadingGroups } = useGroupsQuery();
    const { data: allPermissions = [], isLoading: isLoadingPermissions } = usePermissionsQuery();

    const createGroupMutation = useCreateGroupMutation();
    const updateGroupMutation = useUpdateGroupMutation();
    const deleteGroupMutation = useDeleteGroupMutation();

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingGroup, setEditingGroup] = useState<any | null>(null);
    const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [deletingGroup, setDeletingGroup] = useState<any | null>(null);

    const { register: registerCreate, handleSubmit: handleCreateSubmit, reset: resetCreate, formState: { errors: createErrors } } = useForm({
        defaultValues: {
            name: ''
        }
    });

    const { register: registerEdit, handleSubmit: handleEditSubmit, reset: resetEdit, formState: { errors: editErrors } } = useForm({
        defaultValues: {
            name: ''
        }
    });

    const onCreateSubmit = (data: any) => {
        createGroupMutation.mutate({
            name: data.name,
            permissions: selectedPermissions
        }, {
            onSuccess: () => {
                setIsCreateOpen(false);
                resetCreate();
                setSelectedPermissions([]);
            }
        });
    };

    const onEditSubmit = (data: any) => {
        if (!editingGroup) return;
        updateGroupMutation.mutate({
            id: editingGroup.id,
            data: {
                name: data.name,
                permissions: selectedPermissions
            }
        }, {
            onSuccess: () => {
                setIsEditOpen(false);
                setEditingGroup(null);
                setSelectedPermissions([]);
            }
        });
    };

    const openCreateModal = () => {
        setSelectedPermissions([]);
        setIsCreateOpen(true);
        resetCreate({ name: '' });
    };

    const openEditModal = (group: any) => {
        setEditingGroup(group);
        setIsEditOpen(true);
        // Mapear los IDs de los permisos asignados actualmente
        const permissionIds = Array.isArray(group.permissions) 
            ? group.permissions.map((p: any) => p.id) 
            : [];
        setSelectedPermissions(permissionIds);
        resetEdit({
            name: group.name || ''
        });
    };

    const openDeleteDrawer = (group: any) => {
        setDeletingGroup(group);
        setIsDeleteOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!deletingGroup) return;
        deleteGroupMutation.mutate(deletingGroup.id, {
            onSuccess: () => {
                setIsDeleteOpen(false);
                setDeletingGroup(null);
            }
        });
    };

    const isLoading = isLoadingGroups || isLoadingPermissions;

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex items-start justify-between border-l-4 border-brand-primary pl-5">
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-neutral-900">
                        Gestión de <span className="text-brand-primary">Grupos y Roles</span>
                    </h1>
                    <p className="text-neutral-500 font-medium text-sm mt-1">
                        Crea roles organizacionales y asigna permisos detallados del sistema.
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="bg-black hover:bg-brand-primary text-white font-black uppercase text-xs tracking-wider py-2.5 px-4 flex items-center gap-1.5 transition-colors cursor-pointer select-none rounded-none"
                >
                    <Plus size={14} />
                    Nuevo Grupo
                </button>
            </div>

            {/* List display */}
            {isLoading ? (
                <div className="space-y-4 py-8">
                    <div className="h-8 bg-neutral-200 animate-pulse w-full max-w-xs rounded-none"></div>
                    <div className="h-64 bg-neutral-200 animate-pulse w-full rounded-none"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groups.length === 0 ? (
                        <div className="col-span-full bg-white border-2 border-dashed border-neutral-300 p-12 text-center text-neutral-500 font-medium rounded-none">
                            <Users className="mx-auto h-8 w-8 text-neutral-400 mb-2" />
                            No hay grupos de usuarios creados todavía.
                        </div>
                    ) : (
                        groups.map(group => (
                            <div key={group.id} className="bg-white border-2 border-neutral-200 p-6 rounded-none flex flex-col justify-between hover:border-brand-primary transition-all group">
                                <div>
                                    <div className="flex items-start justify-between border-b border-neutral-100 pb-3 mb-4">
                                        <div className="flex items-center gap-2">
                                            <span className="p-1.5 bg-neutral-100 text-neutral-700">
                                                <Shield size={16} />
                                            </span>
                                            <h3 className="font-black text-neutral-800 uppercase tracking-wide">{group.name}</h3>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => openEditModal(group)}
                                                className="p-1 border border-neutral-200 hover:border-black text-neutral-500 hover:text-black transition-colors"
                                                title="Editar Grupo"
                                            >
                                                <Edit2 size={12} />
                                            </button>
                                            <button
                                                onClick={() => openDeleteDrawer(group)}
                                                className="p-1 border border-neutral-200 hover:border-brand-primary text-neutral-500 hover:text-brand-primary transition-colors"
                                                title="Eliminar Grupo"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="text-xs font-semibold text-neutral-400 uppercase tracking-widest">
                                        Permisos asignados: <span className="font-extrabold text-neutral-800">{Array.isArray(group.permissions) ? group.permissions.length : 0}</span>
                                    </div>
                                    
                                    {/* Muestra de permisos rápidos */}
                                    <div className="mt-3 flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                                        {Array.isArray(group.permissions) && group.permissions.length > 0 ? (
                                            group.permissions.slice(0, 8).map((perm: any) => (
                                                <span key={perm.id} className="px-2 py-0.5 text-[9px] font-bold bg-neutral-100 text-neutral-600 rounded-none border border-neutral-200">
                                                    {perm.codename}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-[10px] text-neutral-400 italic">Sin permisos asociados</span>
                                        )}
                                        {Array.isArray(group.permissions) && group.permissions.length > 8 && (
                                            <span className="px-2 py-0.5 text-[9px] font-bold bg-brand-primary/10 text-brand-primary rounded-none border border-brand-primary/20">
                                                +{group.permissions.length - 8} más
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Modal: Crear Grupo */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-neutral-200 w-full max-w-2xl p-6 shadow-2xl relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-brand-primary"></div>
                        <button 
                            onClick={() => setIsCreateOpen(false)}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-black"
                        >
                            <X size={18} />
                        </button>
                        <h3 className="text-lg font-black text-neutral-800 uppercase tracking-wide mb-4">Nuevo Grupo de Privilegios</h3>

                        <form onSubmit={handleCreateSubmit(onCreateSubmit)} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Nombre del Grupo</label>
                                <input 
                                    type="text" 
                                    placeholder="ej. Supervisor Técnico"
                                    {...registerCreate('name', { required: 'El nombre es obligatorio' })}
                                    className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                />
                                {createErrors.name && <p className="text-2xs font-bold text-brand-primary mt-0.5">{createErrors.name.message}</p>}
                            </div>

                            {/* Permission Selector */}
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1.5">Asignar Permisos del Sistema</label>
                                <PermissionPicker
                                    allPermissions={allPermissions}
                                    selectedIds={selectedPermissions}
                                    onChange={setSelectedPermissions}
                                />
                            </div>

                            <button 
                                type="submit"
                                disabled={createGroupMutation.isPending}
                                className="w-full bg-black hover:bg-brand-primary text-white py-3 px-4 font-black uppercase tracking-widest text-xs transition-colors flex items-center justify-center rounded-none cursor-pointer"
                            >
                                {createGroupMutation.isPending ? 'CREANDO...' : 'CREAR GRUPO'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Editar Grupo */}
            {isEditOpen && editingGroup && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white border-2 border-neutral-200 w-full max-w-2xl p-6 shadow-2xl relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-brand-primary"></div>
                        <button 
                            onClick={() => {
                                setIsEditOpen(false);
                                setEditingGroup(null);
                            }}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-black"
                        >
                            <X size={18} />
                        </button>
                        <h3 className="text-lg font-black text-neutral-800 uppercase tracking-wide mb-4">
                            Editar Grupo: <span className="text-neutral-500 font-bold">{editingGroup.name}</span>
                        </h3>

                        <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">Nombre del Grupo</label>
                                <input 
                                    type="text" 
                                    {...registerEdit('name', { required: 'El nombre es obligatorio' })}
                                    className="w-full px-3 py-2 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-xs font-semibold rounded-none"
                                />
                                {editErrors.name && <p className="text-2xs font-bold text-brand-primary mt-0.5">{editErrors.name.message}</p>}
                            </div>

                            {/* Permission Selector */}
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1.5">Actualizar Permisos del Sistema</label>
                                <PermissionPicker
                                    allPermissions={allPermissions}
                                    selectedIds={selectedPermissions}
                                    onChange={setSelectedPermissions}
                                />
                            </div>

                            <button 
                                                type="submit"
                                                disabled={updateGroupMutation.isPending}
                                                className="w-full bg-black hover:bg-brand-primary text-white py-3 px-4 font-black uppercase tracking-widest text-xs transition-colors flex items-center justify-center rounded-none cursor-pointer"
                                            >
                                                {updateGroupMutation.isPending ? 'GUARDANDO...' : 'GUARDAR CAMBIOS'}
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            )}

            {/* Drawer: Confirmar Eliminación (Física) */}
            <ConfirmDeleteDrawer
                isOpen={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Eliminar Grupo"
                itemName={deletingGroup?.name || ''}
                warningText="Esta acción eliminará permanentemente el grupo de la base de datos. Ningún usuario podrá estar asignado a este rol y sus permisos vinculados se desasociarán inmediatamente. Esta acción es irreversible."
                confirmPlaceholder="Escribe el nombre del grupo para confirmar"
                confirmButtonText="Eliminar Grupo"
                isLoading={deleteGroupMutation.isPending}
            />
        </div>
    );
}
