import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
    baseURL: apiBaseUrl,
});

// Interceptor to add the token to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        // Send the user's Gemini key only to endpoints that generate AI content.
        const geminiKey = localStorage.getItem('gemini_api_key');
        const requestPath = (config.url || '').split('?')[0];
        const isAiRequest = (config.method || 'get').toLowerCase() === 'post'
            && ['/summaries', '/summaries/generate-all', '/quizzes', '/flashcards'].includes(requestPath);
        if (geminiKey && isAiRequest) {
            config.headers['X-Gemini-Key'] = geminiKey;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor to handle expired/invalid tokens globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            // Token is expired or invalid — clear it and redirect to login
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
