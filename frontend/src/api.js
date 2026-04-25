import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

export const getHistory = async () => {
    try {
        const response = await apiClient.get('/history');
        return response.data;
    } catch (error) {
        console.error('Error fetching history:', error);
        throw error;
    }
};

export const saveHistory = async (data) => {
    try {
        const response = await apiClient.post('/history', data);
        return response.data;
    } catch (error) {
        console.error('Error saving history:', error);
        throw error;
    }
};

export default apiClient;
