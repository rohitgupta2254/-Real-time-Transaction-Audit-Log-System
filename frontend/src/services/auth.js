const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers
    };

    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    } catch (error) {
        console.error('API call error:', error);
        throw error;
    }
};

// Auth endpoints
export const login = (credentials) => 
    apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
    });

export const register = (userData) => 
    apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
    });

export const logout = () => {
    // Clear local storage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

export const getProfile = () => 
    apiCall('/auth/profile');