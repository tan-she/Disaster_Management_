import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initialize auth state from localStorage
    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));

            // Set axios default header
            axios.defaults.headers.common['x-auth-token'] = storedToken;

            // Verify token is still valid
            verifyToken(storedToken);
        } else {
            setLoading(false);
        }
    }, []);

    const verifyToken = async (authToken) => {
        try {
            const res = await axios.get(`${API_URL}/auth/me`, {
                headers: { 'x-auth-token': authToken }
            });
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
            setLoading(false);
        } catch (err) {
            console.error('Token verification failed:', err);
            logout();
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const res = await axios.post(`${API_URL}/auth/login`, { email, password });
            const { token: authToken, user: userData } = res.data;

            // Store in localStorage
            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(userData));

            // Set state
            setToken(authToken);
            setUser(userData);

            // Set axios default header
            axios.defaults.headers.common['x-auth-token'] = authToken;

            return { success: true, user: userData };
        } catch (err) {
            console.error('Login error:', err);
            return {
                success: false,
                error: err.response?.data?.msg || 'Login failed. Please try again.'
            };
        }
    };

    const register = async (userData) => {
        try {
            const res = await axios.post(`${API_URL}/auth/register`, userData);
            const { token: authToken, user: newUser } = res.data;

            // Store in localStorage
            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(newUser));

            // Set state
            setToken(authToken);
            setUser(newUser);

            // Set axios default header
            axios.defaults.headers.common['x-auth-token'] = authToken;

            return { success: true, user: newUser };
        } catch (err) {
            console.error('Registration error:', err);
            return {
                success: false,
                error: err.response?.data?.msg || 'Registration failed. Please try again.'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        delete axios.defaults.headers.common['x-auth-token'];
    };

    const isAuthenticated = () => {
        return !!token && !!user;
    };

    const getDashboardRoute = () => {
        if (!user) return '/login';

        switch (user.role) {
            case 'admin':
                return '/admin/dashboard';
            case 'volunteer':
                return '/volunteer/dashboard';
            case 'citizen':
            default:
                return '/citizen/dashboard';
        }
    };

    const value = {
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated,
        getDashboardRoute
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
