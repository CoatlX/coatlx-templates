import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@coatlx/auth';
import type { User } from '@coatlx/auth';
import { toast } from 'react-hot-toast';

export interface Group {
    id: number;
    name: string;
    permissions: any[];
}

export interface Permission {
    id: number;
    name: string;
    codename: string;
    app_label: string;
    model: string;
}

// Hook para consultar usuarios
export function useUsersQuery() {
    return useQuery<User[]>({
        queryKey: ['users'],
        queryFn: async () => {
            const response = await api.get('/admin/users/');
            if (response.data && Array.isArray(response.data)) {
                return response.data;
            } else if (response.data && Array.isArray(response.data.results)) {
                return response.data.results;
            }
            throw new Error('Invalid response structure');
        }
    });
}

// Hook para crear usuario
export function useCreateUserMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (userData: any) => {
            const response = await api.post('/admin/users/', userData);
            return response.data;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast.success(data.message || 'Usuario invitado exitosamente.');
        },
        onError: (error: any) => {
            const errorMsg = error.response?.data ? Object.values(error.response.data).flat().join(', ') : 'Error al crear usuario';
            toast.error(errorMsg);
        }
    });
}

// Hook para actualizar usuario
export function useUpdateUserMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string | number; data: any }) => {
            const response = await api.put(`/admin/users/${id}/`, data);
            return response.data;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast.success(data.message || 'Usuario actualizado correctamente.');
        },
        onError: (error: any) => {
            const errorMsg = error.response?.data ? Object.values(error.response.data).flat().join(', ') : 'Error al actualizar usuario';
            toast.error(errorMsg);
        }
    });
}

// Hook para eliminar (desactivar) usuario
export function useDeleteUserMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string | number) => {
            const response = await api.delete(`/admin/users/${id}/`);
            return response.data;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast.success(data.message || 'Usuario desactivado correctamente.');
        },
        onError: (error: any) => {
            const errorMsg = error.response?.data?.error || 'Error al desactivar usuario';
            toast.error(errorMsg);
        }
    });
}

// Hook para consultar permisos
export function usePermissionsQuery() {
    return useQuery<Permission[]>({
        queryKey: ['permissions'],
        queryFn: async () => {
            const response = await api.get('/admin/permissions/');
            return response.data;
        }
    });
}

// Hook para consultar grupos
export function useGroupsQuery() {
    return useQuery<Group[]>({
        queryKey: ['groups'],
        queryFn: async () => {
            const response = await api.get('/admin/groups/');
            return response.data;
        }
    });
}

// Hook para crear un grupo
export function useCreateGroupMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (groupData: { name: string; permissions?: number[] }) => {
            const response = await api.post('/admin/groups/', groupData);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groups'] });
            toast.success('Grupo creado exitosamente.');
        },
        onError: (error: any) => {
            const errorMsg = error.response?.data?.error || 'Error al crear el grupo';
            toast.error(errorMsg);
        }
    });
}

// Hook para actualizar un grupo
export function useUpdateGroupMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: number; data: { name: string; permissions?: number[] } }) => {
            const response = await api.put(`/admin/groups/${id}/`, data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groups'] });
            toast.success('Grupo actualizado correctamente.');
        },
        onError: (error: any) => {
            const errorMsg = error.response?.data?.error || 'Error al actualizar el grupo';
            toast.error(errorMsg);
        }
    });
}

// Hook para eliminar un grupo
export function useDeleteGroupMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            const response = await api.delete(`/admin/groups/${id}/`);
            return response.data;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['groups'] });
            toast.success(data.message || 'Grupo eliminado correctamente.');
        },
        onError: (error: any) => {
            const errorMsg = error.response?.data?.error || 'Error al eliminar el grupo';
            toast.error(errorMsg);
        }
    });
}
