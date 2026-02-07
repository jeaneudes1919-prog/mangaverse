import { Users, ChevronRight, Terminal, Activity, Zap, Boxes, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useMemo, useEffect } from 'react';

export default function GroupCard({ group, onJoin }) {
    const API_URL = "http://localhost:5000";
    const [imgError, setImgError] = useState(false);

    // --- LOGIQUE D'IMAGE (INTACTE) ---
    const displayImage = useMemo(() => {
        const rawUrl = group.image_url || group.cover_url;
        if (!rawUrl || rawUrl === "null" || rawUrl === "") return null;
        if (rawUrl.startsWith('http')) return rawUrl;
        return `${API_URL}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
    }, [group.image_url, group.cover_url]);

    useEffect(() => { setImgError(false); }, [displayImage]);
    
    const initial = group.name ? group.name.charAt(0).toUpperCase() : '?';

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -10 }}
            className="perspective-1000 h-full"
        >
            <div className="card-3d transform-3d bg-card/40 backdrop-heavy rounded-[2.5rem] overflow-hidden border-2 border-border hover:border-primary/50 transition-all group shadow-3d h-full flex flex-col relative">
                
                {/* OVERLAYS TACTIQUES INTERNES */}
                <div className="absolute inset-0 bg-manga-grid opacity-10 pointer-events-none" />
                <div className="absolute inset-0 bg-scanlines opacity-0 group-hover:opacity-10 pointer-events-none z-0 transition-opacity" />

                {/* --- HEADER : ZONE DE VISUALISATION --- */}
                <div className="h-44 relative overflow-hidden bg-black/40 border-b-2 border-border/50 transform-3d">
                    
                    {displayImage && !imgError ? (
                        <>
                            <img 
                                src={displayImage} 
                                alt={group.name} 
                                onError={() => setImgError(true)}
                                className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-primary/10 opacity-80" />
                        </>
                    ) : (
                        /* FALLBACK 3D */
                        <div className="w-full h-full flex items-center justify-center relative">
                            <div className="absolute inset-0 bg-manga-grid opacity-20" />
                            <div className="card-3d w-20 h-20 rounded-2xl bg-card border-2 border-primary/30 flex items-center justify-center shadow-neon depth-layer-3">
                                <span className="text-4xl font-heading font-black text-primary italic text-3d select-none">
                                    {initial}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Badge Catégorie Holographique */}
                    <div className="absolute top-4 left-4 z-20 depth-layer-5">
                        <span className="hologram-3d px-4 py-1.5 rounded-xl text-[10px] text-primary font-black uppercase tracking-[0.3em] flex items-center gap-2">
                            <Terminal size={12} className="animate-pulse-neon" /> {group.category || 'SECTOR'}
                        </span>
                    </div>

                    {/* Icône de type de secteur */}
                    <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                        {group.is_private ? (
                            <ShieldAlert size={18} className="text-warning animate-glitch" />
                        ) : (
                            <Zap size={18} className="text-primary animate-pulse-neon" />
                        )}
                    </div>
                </div>

                {/* --- CORPS : DATA STREAM --- */}
                <div className="p-8 flex flex-col flex-1 relative z-10 transform-3d">
                    
                    {/* Statut de fréquence */}
                    <div className="flex items-center gap-3 mb-4 depth-layer-1">
                        <div className="w-2 h-2 rounded-full bg-success shadow-neon animate-pulse" />
                        <span className="text-[9px] font-code text-primary/70 font-black uppercase tracking-[0.4em]">Freq_Active_Link</span>
                    </div>
                    
                    <h3 className="text-3xl font-heading font-black text-foreground uppercase italic tracking-tighter mb-4 leading-none text-3d group-hover:text-primary transition-colors line-clamp-1 depth-layer-2">
                        {group.name}
                    </h3>
                    
                    <p className="text-muted text-xs line-clamp-2 mb-10 font-medium leading-relaxed group-hover:text-foreground/90 transition-colors italic depth-layer-1">
                        {group.description || "Warning: Sector description database is empty. No tactical logs found."}
                    </p>

                    {/* --- FOOTER : ACTIONS & STATS --- */}
                    <div className="flex items-center justify-between border-t border-primary/10 pt-6 mt-auto transform-3d depth-layer-3">
                        <div className="flex items-center gap-3 text-muted group-hover:text-primary transition-all">
                            <div className="p-2 bg-primary/5 rounded-lg border border-primary/10">
                                <Users size={16} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[12px] font-heading italic font-black leading-none">
                                    {group.member_count || 0}
                                </span>
                                <span className="text-[8px] font-code uppercase tracking-widest opacity-50">Units</span>
                            </div>
                        </div>
                        
                        <button 
                            onClick={(e) => {
                                e.stopPropagation(); 
                                onJoin(e);
                            }} 
                            className="btn-3d group/btn bg-primary text-background p-3 rounded-2xl hover:scale-110 active:scale-95 transition-all"
                        >
                            <ChevronRight size={22} className="group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>

                {/* Petite barre de chargement déco en bas */}
                <div className="absolute bottom-0 left-0 w-0 group-hover:w-full h-1 bg-gradient-primary transition-all duration-700 ease-out opacity-50" />
            </div>
        </motion.div>
    );
}