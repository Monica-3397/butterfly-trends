import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser } from '../services/api';

const AuthContext = createContext(null);

// Hardcoded users
const USERS = [
    { username: 'admin', password: '123', role: 'admin' },
    { username: 'manager', password: '123', role: 'manager' },
];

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

    const login = (username, password) => {
        const found = USERS.find(
            (u) => u.username === username && u.password === password
        );
        if (found) {
            const userData = { username: found.username, role: found.role };

            setUser(userData);
            return { success: true };
        }
        return { success: false, message: 'Invalid username or password' };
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
