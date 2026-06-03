export { default as api, configureAuthAPI } from './api';
export { useAuthStore } from './store';
export type { User } from './store';

/**
 * Check if a user is authenticated (checks token presence in localStorage)
 */
export function isAuthenticated(): boolean {
    return !!localStorage.getItem('accessToken');
}

/**
 * Retrieve the current access token from localStorage
 */
export function getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
}

/**
 * Save authorization token
 */
export function setAuthToken(token: string): void {
    localStorage.setItem('accessToken', token);
}

/**
 * Clear authentication session and storage
 */
export function clearAuthSession(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
}
