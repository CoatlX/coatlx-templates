import axios from 'axios';
import { useAuthStore } from './store';

// Create customizable Axios client
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api/` : 'http://127.0.0.1:8000/api/',
});

/**
 * Configure dynamic base URL for authentication endpoints in different projects.
 */
export function configureAuthAPI(baseURL: string) {
    // Ensure URL ends with a slash and /api/ suffix if not present
    let formattedURL = baseURL;
    if (!formattedURL.includes('/api')) {
        formattedURL = formattedURL.endsWith('/') ? `${formattedURL}api/` : `${formattedURL}/api/`;
    } else {
        formattedURL = formattedURL.endsWith('/') ? formattedURL : `${formattedURL}/`;
    }
    api.defaults.baseURL = formattedURL;
}


// Auto attach authorization token to requests using simple JWT Bearer scheme
api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Handle token expiration and automatic refreshing
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(prom => {
        if (token) {
            prom.resolve(token);
        } else {
            prom.reject(error);
        }
    });
    failedQueue = [];
};

api.interceptors.response.use((response) => {
    return response;
}, async (error) => {
    const originalRequest = error.config;
    
    // Check if error is 401 Unauthorized and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then(token => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return api(originalRequest);
            }).catch(err => {
                return Promise.reject(err);
            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const refreshToken = useAuthStore.getState().refreshToken;
        if (!refreshToken) {
            useAuthStore.getState().logout();
            isRefreshing = false;
            return Promise.reject(error);
        }

        try {
            const refreshUrl = import.meta.env.VITE_API_URL 
                ? `${import.meta.env.VITE_API_URL}/api/token/refresh/` 
                : 'http://127.0.0.1:8000/api/token/refresh/';
                
            // Use standard axios to prevent infinite interceptor loops
            const response = await axios.post(refreshUrl, { refresh: refreshToken });
            const { access, refresh } = response.data;
            
            // Save new tokens to store
            useAuthStore.getState().refreshTokens(access, refresh);
            
            isRefreshing = false;
            processQueue(null, access);
            
            originalRequest.headers.Authorization = `Bearer ${access}`;
            return api(originalRequest);
        } catch (refreshError) {
            useAuthStore.getState().logout();
            isRefreshing = false;
            processQueue(refreshError, null);
            return Promise.reject(refreshError);
        }
    }
    
    return Promise.reject(error);
});

export default api;
