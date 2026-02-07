import { useState } from 'react';
import { Play, Eye, User, Radio, Activity, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StreamCard({ stream }) {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <motion.div 
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            whileHover={{ rotateY: 5, rotateX: -5, y: -10 }}
            className="card-3d group relative bg-card/40 backdrop-heavy rounded-[2rem] overflow-hidden border-2 border-border hover:border-primary/50 transition-all duration-500 shadow-3d transform-3d"
        >
            {/* --- ZONE THUMBNAIL (VISUEL GLITCH) --- */}
            <div className="relative aspect-video bg-background flex items-center justify-center overflow-hidden">
                {/* Background Image avec filtre de thème */}
                <img 
                    src={stream.avatar_url || 'https://via.placeholder.com/400x225'} 
                    className={`w-full h-full object-cover transition-all duration-700 ${isHovered ? 'scale-110 opacity-40 blur-sm' : 'opacity-60 grayscale-[0.5]'}`} 
                    alt="Stream Preview" 
                />

                {/* EFFET GLITCH (Apparaît au hover) */}
                {isHovered && (
                    <div className="absolute inset-0 pointer-events-none z-10">
                        <div className="absolute inset-0 bg-primary/10 animate-glitch opacity-30" />
                        <div className="absolute inset-0 bg-manga-grid opacity-20" />
                        {/* Lignes de scan horizontales rapides */}
                        <div className="absolute inset-0 bg-scanlines opacity-20 animate-scan" />
                    </div>
                )}
                
                {/* BADGE LIVE TACTIQUE */}
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-background/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-danger/50 z-20 shadow-neon-sm">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-danger"></span>
                    </span>
                    <span className="text-[9px] font-black text-foreground tracking-[0.2em] uppercase italic">Signal_Live</span>
                </div>

                {/* VIEWER COUNT HUD */}
                <div className="absolute top-4 right-4 hologram-3d px-3 py-1 rounded-lg text-[9px] font-black flex items-center gap-2 text-primary z-20">
                    <Activity size={12} className="animate-pulse" />
                    {stream.viewer_count || 0} NODES
                </div>

                {/* BOUTON PLAY CENTRAL (3D) */}
                <div className="absolute inset-0 flex items-center justify-center z-30 opacity-0 group-hover:opacity-100 transition-all duration-500 transform-3d depth-layer-4">
                    <div className="btn-3d bg-primary p-5 rounded-full text-background shadow-neon hover:scale-110 transition-transform">
                        <Play fill="currentColor" size={28} className="ml-1" />
                    </div>
                </div>
                
                {/* Overlay dégradé sombre bas */}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80 z-10" />
            </div>

            {/* --- INFOS STREAMER (NEURAL DATA) --- */}
            <div className="p-5 flex items-center gap-4 relative z-20 transform-3d depth-layer-2">
                {/* Avatar miniature avec bordure de thème */}
                <div className="relative">
                    <img 
                        src={stream.avatar_url} 
                        className="w-12 h-12 rounded-2xl object-cover border-2 border-primary/30 group-hover:border-primary transition-colors shadow-sm" 
                        alt="" 
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-background rounded-full border border-border flex items-center justify-center">
                        <Zap size={10} className="text-primary" />
                    </div>
                </div>

                <div className="overflow-hidden flex-1">
                    <h4 className="text-foreground font-heading italic font-black text-lg uppercase tracking-tighter truncate group-hover:text-primary transition-colors">
                        {stream.character_name}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5">
                        <span className="w-4 h-[1px] bg-primary/40" />
                        <p className="text-[9px] text-muted font-code uppercase tracking-widest truncate">
                            {stream.lineage || 'CITIZEN'} — SYNC_LEVEL_{Math.floor(Math.random() * 99)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Décoration technique de fond */}
            <div className="absolute -bottom-2 -right-2 opacity-[0.05] group-hover:opacity-10 transition-opacity pointer-events-none">
                <Radio size={80} className="text-primary rotate-12" />
            </div>
        </motion.div>
    );
}