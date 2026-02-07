import { createContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [character, setCharacter] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fonction stable pour mettre à jour le personnage sans boucle infinie
    const updateUserCharacter = useCallback((data) => {
        setCharacter((prev) => {
            // Si c'est exactement la même donnée, on ne touche à rien
            if (prev && data && prev.id === data.id && prev.level === data.level) {
                return prev;
            }
            return data;
        });
    }, []);

    // --- NOUVEAU : Fonction de Login Centralisée ---
    const login = async (email, password) => {
        // 1. Appel API pour avoir le token
        const res = await api.post('/auth/login', { email, password });
        const { token } = res.data;
        
        // 2. Sauvegarde du token
        localStorage.setItem('mangaverse_token', token);
        
        // 3. On force la récupération immédiate du profil et du perso
        await checkStatus(); 
        
        return res.data;
    };

    const logout = useCallback(() => {
        localStorage.removeItem('mangaverse_token');
        setUser(null);
        setCharacter(null);
        // On utilise window.location pour forcer un nettoyage complet de la mémoire
        window.location.href = '/login';
    }, []);

    const checkStatus = async () => {
        const token = localStorage.getItem('mangaverse_token');
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            // 1. Récupérer l'utilisateur
            const userRes = await api.get('/auth/me'); // Vérifie que c'est bien la bonne route (/users/me ou /auth/me)
            setUser(userRes.data);

            // 2. Récupérer le personnage
            try {
                const charRes = await api.get('/characters/me');
                if (charRes.data && charRes.data.id) {
                    setCharacter(charRes.data);
                } else {
                    setCharacter(null);
                }
            } catch (err) {
                // Pas de personnage trouvé (404), c'est normal pour un nouveau compte
                setCharacter(null);
            }
        } catch (err) {
            console.error("Erreur d'authentification ou Token expiré");
            // Ne pas appeler logout() ici automatiquement pour éviter les boucles de redirection si le serveur bug
            localStorage.removeItem('mangaverse_token');
            setUser(null);
            setCharacter(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkStatus();
    }, []);

    return (
        <AuthContext.Provider value={{ 
            user, 
            setUser, 
            character, 
            setCharacter: updateUserCharacter, 
            loading, 
            login, // <--- On exporte la nouvelle fonction
            logout,
            checkStatus 
        }}>
            {children}
        </AuthContext.Provider>
    );
};