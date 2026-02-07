import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Middleware pour ajouter le token de l'Éveillé
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('mangaverse_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;