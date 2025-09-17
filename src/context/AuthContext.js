import React, { createContext, useState, useContext, useEffect } from 'react';
import * as authApi from '../api/auth';

const AuthContext = createContext();

// createContext() creates a context, and useContext(AuthContext) returns the context. The key here is to enable different components to access these contents.
export function useAuth() {
    return useContext(AuthContext);
}

// "children" is the page to be redirected
export function AuthProvider({ children }) {
    // User
    const [currentUser, setCurrentUser] = useState(null);
    // Login status
    const [loading, setLoading] = useState(true);

    // Automatically obtain the users of localStorage. If there is any, save it to currentUser and then set loading to logged-in
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setCurrentUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    // Log in. Obtain the user id and password, and call the interface authApi.login
    const login = async (account, password) => {
        try {
            const response = await authApi.login(account, password);
            const user = {
                id: response.data.user.id,
                name: response.data.user.username,
                token: response.data.user.id
            };
            // Call the repository to store the user
            setCurrentUser(user);
            // Store in localStorage
            localStorage.setItem('user', JSON.stringify(user));
            return response;
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    };

    // Register. The data obtained from the user
    const register = async (userData) => {
        try {
            // Call authApi.register
            const response = await authApi.register(userData);
            // Log in
            const loginResponse = await authApi.login(userData.account, userData.password);
            const user = {
                id: loginResponse.data.user.id,
                name: loginResponse.data.user.username,
                token: loginResponse.data.user.id
            };
            setCurrentUser(user);
            localStorage.setItem('user', JSON.stringify(user));
            return response;
        } catch (error) {
            console.error("Registration failed", error);
            throw error;
        }
    };

    // log out
    const logout = () => {
        // Clear the currentuse data in the warehouse
        setCurrentUser(null);
        // Clear the user data of localStorage
        localStorage.removeItem('user');
    };

    // Exposure method.
    const value = {
        currentUser,
        login,
        register,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {/* If loading is false (that is, when logged in), jump to the next page; otherwise, do not jump */}
            {!loading && children}
        </AuthContext.Provider>
    );
}