import axios, { InternalAxiosRequestConfig } from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api', // Use relative path with proxy
    headers: {
        'Content-Type': 'application/json',
    },
});

const getTenantSlug = () => {
    const host = window.location.hostname;
    const parts = host.split('.');
    let slug = null;

    if (host.includes('localhost')) {
        if (parts.length >= 2) slug = parts[0];
    } else if (parts.length >= 3) {
        slug = parts[0];
    }

    const reserved = ['www', 'api', 'admin', 'app'];
    if (slug && reserved.includes(slug.toLowerCase())) return null;
    return slug;
};

// Request interceptor to add token and tenant slug
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        const slug = getTenantSlug();
        if (slug) {
            config.headers['X-College-Slug'] = slug;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;

