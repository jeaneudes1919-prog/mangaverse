// src/components/TacticalCard.jsx
import { useState } from 'react';

export default function TacticalCard({ title, subtitle, icon: Icon }) {
    const [rotate, setRotate] = useState({ x: 0, y: 0 });

    // Calcul de l'inclinaison 3D (Seulement sur Desktop pour économiser le GPU)
    const handleMouseMove = (e) => {
        if (window.innerWidth < 1024) return; 
        const card = e.currentTarget.getBoundingClientRect();
        const x = (e.clientY - card.top) / card.height;
        const y = (e.clientX - card.left) / card.width;
        setRotate({ x: (x - 0.5) * 20, y: (y - 0.5) * -20 });
    };

    return (
        <div 
            className="perspective-1000 w-full max-w-sm"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setRotate({ x: 0, y: 0 })}
        >
            <div 
                className="card-3d optimize-3d bg-card border-gradient p-8 rounded-[2.5rem] relative"
                style={{ transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)` }}
            >
                {/* Effet Hologramme au sommet */}
                <div className="hologram-3d depth-layer-5 absolute -top-4 -right-4 w-16 h-16 rounded-full flex items-center justify-center">
                    <Icon className="text-primary animate-pulse-neon" size={24} />
                </div>

                <div className="depth-layer-2">
                    <h3 className="text-3d text-3xl font-heading uppercase italic mb-2">{title}</h3>
                    <div className="w-12 h-1 bg-primary rounded-full mb-4 animate-shimmer" />
                    <p className="text-muted font-code text-sm uppercase tracking-tighter">{subtitle}</p>
                </div>

                {/* Grille de fond Manga */}
                <div className="absolute inset-0 bg-grid-pattern opacity-10 rounded-[2.5rem] pointer-events-none" />
            </div>
        </div>
    );
}