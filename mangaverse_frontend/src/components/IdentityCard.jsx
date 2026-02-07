import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Star, Zap, Info, Share2, MapPin } from 'lucide-react';

export default function IdentityCard({ data }) {
    const [isFlipped, setIsFlipped] = useState(false);

    return (
        <div 
            className="relative w-full aspect-[2/3] cursor-pointer perspective-1000 group"
            onClick={() => setIsFlipped(!isFlipped)}
        >
            <motion.div
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.7, type: "spring", stiffness: 260, damping: 20 }}
                className="w-full h-full preserve-3d relative"
            >
                {/* --- FACE A (RECTO) : IDENTITÉ --- */}
                <div className="absolute inset-0 backface-hidden rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-card to-background border-2 border-primary/30 p-1 shadow-2xl">
                    <div className="h-full w-full rounded-[2.2rem] bg-card/40 relative flex flex-col">
                        {/* Header de Carte */}
                        <div className="p-6 flex justify-between items-start">
                            <div>
                                <h3 className="text-2xl font-heading font-black italic uppercase text-foreground leading-none">{data.name}</h3>
                                <p className="text-[8px] font-code text-primary uppercase tracking-widest mt-1 italic">{data.lineage}</p>
                            </div>
                            <div className="bg-primary/20 p-2 rounded-xl border border-primary/40">
                                <span className="font-black italic text-primary">LVL {data.level}</span>
                            </div>
                        </div>

                        {/* Avatar Placeholder (3D Look) */}
                        <div className="flex-1 flex items-center justify-center p-4">
                            <div className="w-full aspect-square rounded-full border-4 border-primary/20 bg-background/50 relative overflow-hidden group-hover:border-primary/50 transition-colors">
                                <div className="absolute inset-0 bg-manga-grid opacity-20" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Star size={80} className="text-primary opacity-20 animate-pulse" />
                                </div>
                            </div>
                        </div>

                        {/* Footer de Carte */}
                        <div className="p-6 bg-primary/5 border-t border-primary/10 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <MapPin size={12} className="text-primary" />
                                <span className="text-[8px] font-black uppercase text-muted truncate max-w-[100px]">M-ID: {data.current_world_id}</span>
                            </div>
                            <Info size={16} className="text-muted" />
                        </div>
                    </div>
                </div>

                {/* --- FACE B (VERSO) : STATS & EXPLOITS --- */}
                <div 
                    className="absolute inset-0 backface-hidden rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-primary/20 to-card border-2 border-primary/50 p-6 shadow-2xl flex flex-col"
                    style={{ transform: 'rotateY(180deg)' }}
                >
                    <h4 className="font-heading italic font-black text-primary text-xl uppercase mb-6 border-b border-primary/20 pb-2">Technical_Specs</h4>
                    
                    <div className="space-y-6 flex-1">
                        <StatItem label="Expérience" current={data.experience} max={1000} color="bg-primary" />
                        <StatItem label="Aethel Orbs" current={data.aethel_orbs} max={5000} color="bg-warning" />
                        
                        <div className="pt-4 space-y-2">
                            <p className="text-[8px] font-black text-muted uppercase">Derniers Exploits</p>
                            <div className="p-3 bg-background/40 rounded-xl border border-border/50 text-[9px] font-code italic">
                                 [SYSTEM] Synchronisation réussie au Secteur d'Éveil.
                            </div>
                        </div>
                    </div>

                    <button className="mt-auto w-full py-3 bg-primary text-background rounded-xl font-black uppercase text-[10px] flex items-center justify-center gap-2">
                        <Share2 size={12} /> Exporter_Identity
                    </button>
                </div>
            </motion.div>
        </div>
    );
}

function StatItem({ label, current, max, color }) {
    const percentage = Math.min((current / max) * 100, 100);
    return (
        <div className="space-y-2">
            <div className="flex justify-between text-[8px] font-black uppercase italic">
                <span>{label}</span>
                <span className="text-primary">{current} / {max}</span>
            </div>
            <div className="w-full h-1.5 bg-background rounded-full overflow-hidden">
                <motion.div initial={{width:0}} animate={{width: `${percentage}%`}} className={`h-full ${color} shadow-neon-sm`} />
            </div>
        </div>
    );
}