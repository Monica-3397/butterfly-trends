import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const saved = sessionStorage.getItem('bt_user');
        if (saved) {
            setUser(JSON.parse(saved));
        }
        // Simulate a small delay for the initialization to show the loader
        const timer = setTimeout(() => {
            setLoading(false);
        }, 800);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (loading) return;
        if (user) {
            sessionStorage.setItem('bt_user', JSON.stringify(user));
        } else {
            sessionStorage.removeItem('bt_user');
        }
    }, [user, loading]);

    const login = async (username, password) => {
        try {
            const result = await loginUser(username, password);
            if (result && (result.username || result.user_id)) {
                const userData = {
                    id: result.user_id,
                    username: result.username,
                    name: result.name,
                    role: result.role || (result.username.toLowerCase() === 'admin' ? 'admin' : 'manager')
                };

                setUser(userData);
                return { success: true };
            }
            return { success: false, message: 'Invalid response from server' };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: error.message || 'Invalid username or password' };
        }
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
