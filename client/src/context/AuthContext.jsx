import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const checkAuth = async () => {
        try {
            const response = await api.get("/users/me");
            if (response.data && response.data.user) {
                setUser(response.data.user);
            }
        } catch (err) {
            setUser(null);
            console.log("Not authenticated or session expired");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const login = async (email, password) => {
        setError(null);
        try {
            await api.post("/auth/login", { email, password });
            const profileResponse = await api.get("/users/me");
            if (profileResponse.data && profileResponse.data.user) {
                setUser(profileResponse.data.user);
                return profileResponse.data.user;
            }
            throw new Error("Failed to load user profile");
        } catch (err) {
            const errMsg = err.response?.data?.message || err.message || "Login failed";
            setError(errMsg);
            throw new Error(errMsg);
        }
    };

    const register = async (userData) => {
        setError(null);
        try {
            await api.post("/auth/register", userData);
            // Auto login after registration
            return await login(userData.email, userData.password);
        } catch (err) {
            const errMsg = err.response?.data?.message || err.message || "Registration failed";
            setError(errMsg);
            throw new Error(errMsg);
        }
    };

    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } catch (err) {
            console.error("Logout request error:", err);
        } finally {
            setUser(null);
        }
    };

    const updateProfile = async (profileData) => {
        try {
            const response = await api.put("/users/me", profileData);
            if (response.data && response.data.user) {
                setUser(response.data.user);
                return response.data.user;
            }
        } catch (err) {
            const errMsg = err.response?.data?.message || "Failed to update profile";
            throw new Error(errMsg);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, error, login, register, logout, checkAuth, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
