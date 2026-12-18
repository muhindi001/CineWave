import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const isAuthenticated = Boolean(user);

    const loadUser = useCallback(async () => {
        const accessToken = localStorage.getItem("access_token");

        if (!accessToken) {
            setUser(null);
            setLoading(false);
            return;
        }

        try {
            const profile = await authService.getProfile();
            setUser(profile);
        } catch (error) {
            authService.logout();
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUser();

        const handleLogout = () => {
            setUser(null);
        };

        window.addEventListener("auth:logout", handleLogout);

        return () => {
            window.removeEventListener("auth:logout", handleLogout);
        };
    }, [loadUser]);

    const login = async (credentials) => {
        await authService.login(credentials);
        const profile = await authService.getProfile();
        setUser(profile);

        return profile;
    };

    const register = async (userData) => {
        return authService.register(userData);
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    const value = {
        user,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        refreshUser: loadUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}