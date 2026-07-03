import { createContext, useContext, useState, useEffect } from 'react';
import { getAll, KEYS, setAll, pushNotification } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('hms_session');
        return saved ? JSON.parse(saved) : null;
    });

    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('hms_theme') || 'dark';
    });

    const [currentBranch, setCurrentBranch] = useState(() => {
        return localStorage.getItem(KEYS.HOSTEL_BRANCH) || 'Colombo';
    });

    const [sosActive, setSosActive] = useState(() => {
        return localStorage.getItem('hms_sos_active') === 'true';
    });

    // Apply theme class to document element on mount and theme change
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('hms_theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    const changeBranch = (branch) => {
        localStorage.setItem(KEYS.HOSTEL_BRANCH, branch);
        setCurrentBranch(branch);
    };

    const triggerSOS = (studentName) => {
        localStorage.setItem('hms_sos_active', 'true');
        setSosActive(true);
        // Push notifications to all Wardens and Admins
        const staff = getAll(KEYS.USERS).filter(u => u.role === 'warden' || u.role === 'admin');
        staff.forEach(s => {
            pushNotification(s.id, `🚨 EMERGENCY SOS! Triggered by ${studentName}`, 'danger');
        });
    };

    const resolveSOS = () => {
        localStorage.setItem('hms_sos_active', 'false');
        setSosActive(false);
    };

    const login = (email, password) => {
        const users = getAll(KEYS.USERS);
        const found = users.find(u => u.email === email && u.password === password);
        if (!found) throw new Error('Invalid email or password');
        localStorage.setItem('hms_session', JSON.stringify(found));
        setUser(found);
        return found;
    };

    const logout = () => {
        localStorage.removeItem('hms_session');
        setUser(null);
    };

    const unreadCount = () => {
        if (!user) return 0;
        return getAll(KEYS.NOTIFICATIONS).filter(n => n.userId === user.id && !n.read).length;
    };

    return (
        <AuthContext.Provider value={{
            user, login, logout, unreadCount,
            theme, toggleTheme,
            currentBranch, changeBranch,
            sosActive, triggerSOS, resolveSOS
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
