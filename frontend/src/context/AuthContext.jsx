import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedUser = sessionStorage.getItem('bt_user');
        const savedToken = sessionStorage.getItem('bt_token');
        if (savedUser && savedToken) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            const result = await loginUser(username, password);
            if (result && result.token) {
                const userData = result.user || {
                    id: result.user_id,
                    username: result.username,
                    name: result.name,
                    role: result.role
                };

                setUser(userData);
                sessionStorage.setItem('bt_user', JSON.stringify(userData));
                sessionStorage.setItem('bt_token', result.token);
                return { success: true };
            }
            return { success: false, message: result.error || 'Invalid username or password' };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: error.message || 'Login failed' };
        }
    };

    const logout = () => {
        setUser(null);
        sessionStorage.removeItem('bt_user');
        sessionStorage.removeItem('bt_token');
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
