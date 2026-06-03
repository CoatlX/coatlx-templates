import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes safely and efficiently.
 * Combines 'clsx' and 'tailwind-merge'.
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
