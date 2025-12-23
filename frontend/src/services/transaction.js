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

// Transaction endpoints
export const getBalance = () => 
    apiCall('/transactions/balance');

export const transferFunds = (transferData) => 
    apiCall('/transactions/transfer', {
        method: 'POST',
        body: JSON.stringify(transferData)
    });

export const getTransactionHistory = (page = 1, limit = 20) => 
    apiCall(`/transactions/history?page=${page}&limit=${limit}`);

export const getAllUsers = () => 
    apiCall('/auth/users');