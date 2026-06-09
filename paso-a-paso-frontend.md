# Guía Paso a Paso: Creación de la Aplicación Frontend (React + TypeScript + Vite)

Esta guía describe detalladamente los pasos, el código y la arquitectura necesarios para construir la aplicación cliente frontend utilizando **React**, **Zustand** y **React Query**, y cómo se conecta y sincroniza con las APIs del backend de Django REST Framework.

Cada archivo incluye comentarios descriptivos para cada componente, función y hook.

---

## 📂 Paso 1: Estructura del Frontend (Monorepo con npm Workspaces)

Para compartir componentes visuales y lógica de autenticación entre múltiples aplicaciones, estructuramos el frontend como un monorepositorio utilizando **npm Workspaces**.

### Estructura de carpetas:
```
coatlx-frontend-monorepo/
├── package.json (Configura workspaces)
├── apps/
│   └── starter-app/ (SPA React principal de usuario)
└── packages/
    ├── ui/ (Componentes visuales reutilizables)
    └── auth/ (Módulo de autenticación y cliente Axios)
```

En la raíz del monorepositorio, el archivo `package.json` define los espacios de trabajo:
```json
{
  "name": "coatlx-frontend-monorepo",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ]
}
```

---

## 🔒 Paso 2: Cliente HTTP con Interceptores JWT (Axios)

El cliente Axios centraliza las llamadas a la API de Django en el puerto `8001`. Utiliza interceptores para inyectar automáticamente el token de acceso y manejar de forma transparente la expiración de las credenciales mediante el refresh token.

Se define en `@coatlx/auth` (o en una carpeta de servicios `src/lib/api.ts`):

```typescript
// packages/auth/src/api.ts
import axios from 'axios';
import { useAuthStore } from './store';

// Instancia de Axios configurada con la dirección base de la API del backend Django
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api/` : 'http://127.0.0.1:8001/api/',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Variables para controlar la cola de peticiones mientras se refresca el token
let isRefreshing = false;
let failedQueue: any[] = [];

/**
 * Procesa la cola de peticiones fallidas volviendo a intentarlas con el nuevo token.
 */
const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

// ===================================================================
// INTERCEPTOR DE PETICIÓN (Request Interceptor)
// Inyecta el token Bearer en el header de cada llamada saliente.
// ===================================================================
api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().accessToken;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ===================================================================
// INTERCEPTOR DE RESPUESTA (Response Interceptor)
// Si el backend devuelve 401 (token expirado), solicita un nuevo token
// de acceso usando el token de refresco y re-ejecuta la petición original.
// ===================================================================
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Si el error es 401 y no se ha reintentado la petición aún
        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                // Si ya hay una renovación de token en curso, encola la petición
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return api(originalRequest);
                    })
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const refreshToken = useAuthStore.getState().refreshToken;

            try {
                // Llama al endpoint de refresco del backend Django
                const response = await axios.post(
                    `${api.defaults.baseURL}token/refresh/`,
                    { refresh: refreshToken }
                );

                const { access } = response.data;
                
                // Actualiza los tokens en el store de Zustand
                useAuthStore.getState().setTokens(access, refreshToken || '');
                processQueue(null, access);
                isRefreshing = false;

                // Re-intenta la petición original con el nuevo token
                originalRequest.headers.Authorization = `Bearer ${access}`;
                return api(originalRequest);
            } catch (refreshError) {
                // Si la renovación falla (refresh token expirado), cierra sesión automáticamente
                processQueue(refreshError, null);
                useAuthStore.getState().logout();
                isRefreshing = false;
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);
```

---

## 💾 Paso 3: Store de Autenticación de Estado Global (Zustand)

El store gestiona el estado de inicio de sesión, almacena el perfil del usuario actual y los tokens JWT persistiendo los datos en `localStorage`.

```typescript
// packages/auth/src/store.ts
import { create } from 'zustand';

// Interfaz para representar la estructura del usuario autenticado
export interface User {
    id: number;
    username: string;
    email: string;
    nombres: string;
    apellidos: string;
    is_staff: boolean;
    is_superuser: boolean;
    foto?: string;
    groups: any[];
}

// Interfaz para el estado y acciones de autenticación
interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    setTokens: (accessToken: string, refreshToken: string) => void;
    login: (user: User, accessToken: string, refreshToken: string) => void;
    logout: () => void;
    initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,

    /**
     * Actualiza únicamente los tokens en memoria y local storage (usado por el interceptor de refresco).
     */
    setTokens: (accessToken, refreshToken) => {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        set({ accessToken, refreshToken });
    },

    /**
     * Inicia sesión del usuario, guarda su perfil y sus tokens JWT en memoria y en localStorage.
     */
    login: (user, accessToken, refreshToken) => {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));
        set({ user, accessToken, refreshToken, isAuthenticated: true });
    },

    /**
     * Cierra la sesión activa limpiando el estado en memoria y eliminando las llaves del localStorage.
     */
    logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
    },

    /**
     * Restaura la sesión persistida al inicializar la SPA (recupera datos de localStorage si existen).
     */
    initialize: () => {
        const accessToken = localStorage.getItem('accessToken');
        const refreshToken = localStorage.getItem('refreshToken');
        const userStr = localStorage.getItem('user');

        if (accessToken && refreshToken && userStr) {
            set({
                accessToken,
                refreshToken,
                user: JSON.parse(userStr),
                isAuthenticated: true,
            });
        }
    },
}));
```

---

## 🛡️ Paso 4: Guards de Enrutamiento y Seguridad (React Router)

Implementamos componentes que envuelven las páginas privadas y públicas para restringir el acceso según el estado del token y los roles del usuario.

```typescript
// apps/starter-app/src/components/RouteGuards.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@coatlx/auth';

/**
 * Guardia de Ruta Protegida. 
 * Redirige al login si el usuario no está autenticado, o al dashboard si requiere ser administrador y no posee los privilegios.
 */
export function ProtectedRoute({ adminOnly = false }: { adminOnly?: boolean }) {
    const { isAuthenticated, user } = useAuthStore();

    if (!isAuthenticated) {
        // Redirige al login de manera forzada
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && !user?.is_staff && !user?.is_superuser) {
        // Redirige al dashboard si intenta ver configuraciones administrativas sin permisos
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

/**
 * Guardia de Ruta Pública.
 * Impide que un usuario autenticado acceda a la vista de login, redirigiéndolo automáticamente al panel.
 */
export function PublicRoute() {
    const { isAuthenticated } = useAuthStore();

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
```

---

## 🔄 Paso 5: Custom Hooks para Sincronizar Datos con la API (React Query)

Encapsulamos la comunicación con la API del backend en hooks reutilizables de React Query para automatizar los estados de carga (`isLoading`), errores (`isError`) e invalidación/refresco de datos en tiempo real.

```typescript
// apps/starter-app/src/hooks/useUsers.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@coatlx/auth';

// Definición de Interfaces
export interface Group {
    id: number;
    name: string;
    permissions: any[];
}

export interface User {
    id: number;
    username: string;
    email: string;
    nombres: string;
    apellidos: string;
    is_staff: boolean;
    is_active: boolean;
    groups: Group[];
}

/**
 * Hook para consultar todos los usuarios del sistema. Mapea la respuesta del backend.
 */
export function useUsersQuery() {
    return useQuery<User[]>({
        queryKey: ['users'],
        queryFn: async () => {
            const response = await api.get('/admin/users/');
            return response.data;
        }
    });
}

/**
 * Hook para invitar/crear un nuevo usuario. Invalida la lista de usuarios al finalizar con éxito.
 */
export function useCreateUserMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (userData: any) => {
            const response = await api.post('/admin/users/', userData);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
        }
    });
}

/**
 * Hook para actualizar los datos, roles y grupos de un usuario.
 */
export function useUpdateUserMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const response = await api.put(`/admin/users/${id}/`, data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
        }
    });
}

/**
 * Hook para obtener los grupos/roles del sistema.
 */
export function useGroupsQuery() {
    return useQuery<Group[]>({
        queryKey: ['groups'],
        queryFn: async () => {
            const response = await api.get('/admin/groups/');
            return response.data;
        }
    });
}
```

---

## 🖥️ Paso 6: Vista de Gestión de Usuarios y Conexión de Checkboxes

Este componente renderiza la lista de usuarios y el modal de edición. El modal de edición implementa una conversión crítica de datos:
* **Entrada**: Los checkboxes nativos usan `strings`. Por ello, `openEditModal` convierte los IDs de los grupos del usuario a strings (`String(g.id)`). Esto permite a React Hook Form activar las casillas en la interfaz.
* **Salida**: En `onEditSubmit` convertimos los IDs de nuevo a números (`map(Number)`) antes de enviar el JSON al backend.

```tsx
// apps/starter-app/src/pages/Users.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { 
    useUsersQuery, 
    useCreateUserMutation, 
    useUpdateUserMutation, 
    useGroupsQuery 
} from '../hooks/useUsers';

export default function Users() {
    const { data: users = [] } = useUsersQuery();
    const { data: groups = [] } = useGroupsQuery();
    const updateUserMutation = useUpdateUserMutation();
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any | null>(null);

    // Configuración del formulario con React Hook Form usando string[] para los checkboxes de grupos
    const { register: registerEdit, handleSubmit: handleEditSubmit, reset: resetEdit } = useForm({
        defaultValues: {
            email: '',
            nombres: '',
            apellidos: '',
            genero: 'M',
            is_staff: false,
            is_active: true,
            groups: [] as string[] // Declarado como array de strings para enlazar con las casillas HTML
        }
    });

    /**
     * Mapea y prepara el objeto con los tipos de datos correctos antes de enviarlo al backend Django.
     */
    const onEditSubmit = (data: any) => {
        if (!editingUser) return;
        
        // Conversión crítica: transforma el array de strings a números para la validación del backend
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

    /**
     * Inicializa los datos del formulario de edición.
     * Mapea los grupos activos del usuario de números a strings para que coincidan con los inputs checkbox.
     */
    const openEditModal = (user: any) => {
        setEditingUser(user);
        setIsEditOpen(true);
        resetEdit({
            email: user.email || '',
            nombres: user.nombres || '',
            apellidos: user.apellidos || '',
            genero: user.genero || 'M',
            is_staff: !!user.is_staff,
            is_active: user.is_active !== false,
            // Conversión crítica: mapea la relación del usuario de number a string
            groups: Array.isArray(user.groups) ? user.groups.map((g: any) => String(g.id)) : []
        });
    };

    return (
        <div className="p-6">
            <h1 className="text-xl font-bold mb-4">Gestión de Usuarios</h1>
            
            {/* Tabla de Usuarios */}
            <table className="w-full border mb-6">
                <thead>
                    <tr className="bg-neutral-100">
                        <th className="p-2 border text-left">Usuario</th>
                        <th className="p-2 border text-left">Nombre</th>
                        <th className="p-2 border text-left">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(u => (
                        <tr key={u.id} className="border-b">
                            <td className="p-2 border">{u.username}</td>
                            <td className="p-2 border">{u.nombres} {u.apellidos}</td>
                            <td className="p-2 border">
                                <button 
                                    onClick={() => openEditModal(u)}
                                    className="px-2.5 py-1 border hover:bg-neutral-50 transition-colors"
                                >
                                    Editar
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Modal de Edición de Usuario */}
            {isEditOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white p-6 max-w-md w-full border">
                        <h2 className="text-lg font-bold mb-4">Editar Usuario: @{editingUser?.username}</h2>
                        
                        <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase mb-1">Nombres</label>
                                <input type="text" {...registerEdit('nombres')} className="w-full p-2 border" />
                            </div>
                            
                            <div>
                                <label className="block text-xs font-bold uppercase mb-1">Correo Electrónico</label>
                                <input type="email" {...registerEdit('email')} className="w-full p-2 border" />
                            </div>

                            {/* Listado de Checkboxes de Grupos */}
                            <div>
                                <label className="block text-xs font-bold uppercase mb-1">Roles / Grupos</label>
                                <div className="border p-3 space-y-2 max-h-32 overflow-y-auto">
                                    {groups.map(g => (
                                        <label key={g.id} className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                value={g.id} // El DOM interpretará esto como string
                                                {...registerEdit('groups')}
                                                className="h-4 w-4"
                                            />
                                            {g.name}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-2 justify-end pt-2">
                                <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 border">Cancelar</button>
                                <button type="submit" className="px-4 py-2 bg-black text-white">Guardar Cambios</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
```
