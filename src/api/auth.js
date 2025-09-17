import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const login = async (account, password) => {
    try {
        const response = await axios.post(`${API_URL}/login`, {
            account,
            password
        });
        return response.data;
    } catch (error) {
        if (error.response) {
            throw new Error(error.response.data.message || 'Login failed');
        } else {
            throw new Error('Network error');
        }
    }
};

export const register = async (userData) => {
    try {
        const response = await axios.post(`${API_URL}/register`, userData);
        return response.data;
    } catch (error) {
        if (error.response) {
            throw new Error(error.response.data.message || 'Registration failed');
        } else {
            throw new Error('Network error');
        }
    }
};

export const getUserProfile = async (token) => {
    try {
        const response = await axios.get(`${API_URL}/profile`, {
            headers: {
                Authorization: token
            }
        });
        return response.data;
    } catch (error) {
        if (error.response) {
            throw new Error(error.response.data.message || 'Failed to get profile');
        } else {
            throw new Error('Network error');
        }
    }
};