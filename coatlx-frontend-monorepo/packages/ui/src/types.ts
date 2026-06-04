export type MenuItem = {
    id: string;
    label: string;
    icon: any;
    path: string;
    adminOnly?: boolean;
};

export type User = {
    id: string | number;
    username: string;
    nombres: string;
    apellidos: string;
    genero: string;
    email: string;
    image?: string;
    is_staff?: boolean;
    is_active?: boolean;
    is_superuser?: boolean;
    groups?: any[];
    foto?: string;
};

