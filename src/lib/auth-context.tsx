import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { User, UserRole } from './types';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<User | void>;
    register: (data: RegisterData) => Promise<void>;
    requestAccess: (data: any) => Promise<void>;
    demoLogin: (role: string) => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
    checkAuth: () => Promise<void>;
}

interface RegisterData {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    [key: string]: unknown;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

import api from './api';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUser = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setIsLoading(false);
            return;
        }
        try {
            const response = await api.get('/auth/me');
            if (response.data.success) {
                const userData = response.data.data;
                if (userData && userData.role) {
                    userData.role = userData.role.toLowerCase();
                }
                setUser(userData);
            } else {
                localStorage.removeItem('token');
                setUser(null);
            }
        } catch (error) {
            localStorage.removeItem('token');
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const login = useCallback(async (email: string, password: string) => {
        setIsLoading(true);
        try {
            const response = await api.post('/auth/login', { email, password });
            if (response.data.success) {
                const { token, user: userData } = response.data.data;
                if (userData && userData.role) userData.role = userData.role.toLowerCase();
                localStorage.setItem('token', token);
                setUser(userData);
                return userData; // Return user data
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const register = useCallback(async (data: RegisterData) => {
        setIsLoading(true);
        try {
            const response = await api.post('/auth/register', data);
            if (response.data.success) {
                const { token, user: userData } = response.data.data;
                if (userData && userData.role) userData.role = userData.role.toLowerCase();
                localStorage.setItem('token', token);
                setUser(userData);
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Registration failed');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const requestAccess = useCallback(async (data: any) => {
        setIsLoading(true);
        try {
            await api.post('/auth/request-access', data);
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Request failed');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const demoLogin = useCallback(async (role: string) => {
        setIsLoading(true);
        try {
            const response = await api.post('/auth/demo-login', { role: role.toUpperCase() });
            if (response.data.success) {
                const { token, user: userData } = response.data.data;
                if (userData && userData.role) userData.role = userData.role.toLowerCase();
                localStorage.setItem('token', token);
                setUser(userData);
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Demo login failed');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        localStorage.removeItem('token');
    }, []);

    const contextValue = useMemo(
        () => ({
            user,
            isLoading,
            login,
            register,
            requestAccess,
            demoLogin,
            logout,
            isAuthenticated: !!user,
            checkAuth: fetchUser,
        }),
        [user, isLoading, login, register, requestAccess, demoLogin, logout, fetchUser]
    );

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
