import { createContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [character, setCharacter] = useState(null);
    const [loading, setLoading] = useState(true);

    const logout = useCallback(() => {
        localStorage.removeItem('mangaverse_token');
        setUser(null);
        setCharacter(null);
        window.location.href = '/login';
    }, []);

    const checkStatus = async () => {
        const token = localStorage.getItem('mangaverse_token');
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            // 1. Récupérer le profil
            const userRes = await api.get('/auth/me');
            setUser(userRes.data);

            // 2. Récupérer le perso
            try {
                const charRes = await api.get('/characters/me');
                // SÉCURITÉ : On vérifie si l'objet reçu a bien un ID
                if (charRes.data && charRes.data.id) {
                    setCharacter(charRes.data);
                } else {
                    setCharacter(null);
                }
            } catch (err) {
                setCharacter(null);
            }
        } catch (err) {
            console.error("Session expirée ou corrompue");
            logout();
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkStatus();
    }, []); // On ne l'exécute qu'une seule fois !

    return (
        <AuthContext.Provider value={{ user, setUser, character, setCharacter, loading, logout }}>
            {children}
        </AuthContext.Provider>
    );
};