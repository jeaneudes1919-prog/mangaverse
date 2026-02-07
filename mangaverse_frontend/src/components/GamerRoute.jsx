import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function GamerRoute({ children }) {
    const { character, loading } = useContext(AuthContext);

    if (loading) return null;
    
    // Si pas de perso, on le renvoie sur le feed social
    if (!character) {
        return <Navigate to="/feed" replace />;
    }

    return children;
}