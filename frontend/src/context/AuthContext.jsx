import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const saved = sessionStorage.getItem('bt_user');
        return saved ? JSON.parse(saved) : null;
    });

    useEffect(() => {
        if (user) {
            sessionStorage.setItem('bt_user', JSON.stringify(user));
        } else {
            sessionStorage.removeItem('bt_user');
        }
    }, [user]);

    const login = async (username, password) => {
        try {
            const result = await loginUser(username, password);
            const userData = {
                user_id: result.user_id,
                username: result.username,
                name: result.name,
                role: result.role,
            };
            setUser(userData);
            return { success: true };
        } catch (err) {
            return { success: false, message: err.message || 'Login failed' };
        }
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
