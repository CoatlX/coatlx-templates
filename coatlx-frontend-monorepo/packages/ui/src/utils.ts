import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes safely and efficiently.
 * Combines 'clsx' and 'tailwind-merge'.
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/**
 * Utility function to format and clean user photo URLs.
 * Replaces hardcoded port 8000 with the correct backend URL.
 */
export function getPhotoUrl(foto: string | null | undefined) {
    if (!foto) return null;
    const apiHost = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
    if (foto.startsWith('http')) {
        return foto.replace('http://127.0.0.1:8000', apiHost).replace('http://localhost:8000', apiHost);
    }
    const path = foto.startsWith('/') ? foto : `/${foto}`;
    return `${apiHost}${path}`;
}
