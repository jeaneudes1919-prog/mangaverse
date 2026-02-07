import { createContext, useState, useEffect, useContext } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    // 1. Persistance du Thème (10 thèmes dispo)
    const [theme, setTheme] = useState(localStorage.getItem('mangaverse_theme') || 'neon-darkmatter');
    
    // 2. Persistance du Mode (normal, competitive, streamer, epilepsy-safe)
    const [mode, setMode] = useState(localStorage.getItem('mangaverse_mode') || 'normal');

    useEffect(() => {
        const root = document.documentElement;
        
        // Application des attributs pour Tailwind
        root.setAttribute('data-theme', theme);
        root.setAttribute('data-mode', mode);
        
        // Sauvegarde
        localStorage.setItem('mangaverse_theme', theme);
        localStorage.setItem('mangaverse_mode', mode);
        
        // Petite astuce : on force un repaint pour les animations 3D complexes
        root.style.display = 'none';
        root.offsetHeight; // trigger reflow
        root.style.display = '';
    }, [theme, mode]);

    return (
        <ThemeContext.Provider value={{ theme, setTheme, mode, setMode }}>
            {/* Effets de fond globaux injectés partout */}
            <div className="bg-noise fixed inset-0 pointer-events-none z-behind opacity-[0.03]" />
            {mode !== 'competitive' && (
                <div className="bg-scanlines fixed inset-0 pointer-events-none z-overlay opacity-[0.02]" />
            )}
            
            <div className="theme-transition-all min-h-screen">
                {children}
            </div>
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);