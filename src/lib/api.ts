import axios from 'axios';
import { encrypt, decrypt } from './security';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true, // For Laravel Sanctum cookie-based auth
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    }
});

// Request Interceptor: Encrypt payload & Add Token
api.interceptors.request.use((config) => {
    // 1. Add Token from Zustand
    if (typeof window !== 'undefined') {
        const authData = localStorage.getItem('auth-storage');
        if (authData) {
            const { state } = JSON.parse(authData);
            if (state.token) {
                config.headers.Authorization = `Bearer ${state.token}`;
            }
        }
    }

    // 2. Encrypt if JSON
    if (config.data && typeof config.data === 'object' && !(config.data instanceof FormData)) {
        config.data = encrypt(config.data);
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Response Interceptor: Decrypt payload
api.interceptors.response.use((response) => {
    // Check if the response is encrypted (has payload, iv, and salt)
    if (response.data && response.data.payload && response.data.iv && response.data.salt) {
        const decryptedData = decrypt(
            response.data.payload,
            response.data.iv,
            response.data.salt
        );
        
        if (decryptedData) {
            response.data = decryptedData;
        }
    }
    return response;
}, (error) => {
    // Decrypt error response if encrypted
    if (error.response && error.response.data && error.response.data.payload) {
        const decryptedError = decrypt(
            error.response.data.payload,
            error.response.data.iv,
            error.response.data.salt
        );
        if (decryptedError) {
            error.response.data = decryptedError;
        }
    }
    return Promise.reject(error);
});

export default api;
