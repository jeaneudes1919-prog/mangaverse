import { useContext, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import { 
    Loader2, Activity, ShoppingBag, Target, Terminal, 
    Cpu, Shield, Zap, Brain, Crosshair, BarChart3, ZapOff,
    Radar, Boxes, ChevronRight, Share2, MapPin, Sparkles
} from 'lucide-react';

// --- COMPOSANT INTERNE : IDENTITY CARD (Effet Flip 3D) ---
const IdentityCard = ({ data }) => {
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
                {/* RECTO : IDENTITÉ */}
                <div className="absolute inset-0 backface-hidden rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-card to-background border-2 border-primary/30 p-1 shadow-2xl">
                    <div className="h-full w-full rounded-[2.2rem] bg-card/40 relative flex flex-col">
                        <div className="p-6 flex justify-between items-start">
                            <div>
                                <h3 className="text-2xl font-heading font-black italic uppercase text-foreground leading-none truncate max-w-[150px]">{data.name}</h3>
                                <p className="text-[8px] font-code text-primary uppercase tracking-widest mt-1 italic">{data.lineage}</p>
                            </div>
                            <div className="bg-primary/20 p-2 rounded-xl border border-primary/40 shadow-neon-sm">
                                <span className="font-black italic text-primary">LVL {data.level}</span>
                            </div>
                        </div>
                        <div className="flex-1 flex items-center justify-center p-4">
                            <div className="w-40 h-40 rounded-full border-4 border-primary/20 bg-background/50 relative overflow-hidden group-hover:border-primary/50 transition-colors flex items-center justify-center">
                                <div className="absolute inset-0 bg-manga-grid opacity-20" />
                                <Sparkles size={60} className="text-primary opacity-20 animate-pulse" />
                            </div>
                        </div>
                        <div className="p-6 bg-primary/5 border-t border-primary/10 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <MapPin size={12} className="text-primary" />
                                <span className="text-[8px] font-black uppercase text-muted">Secteur: {data.current_world_id}</span>
                            </div>
                            <Share2 size={14} className="text-muted hover:text-primary transition-colors" />
                        </div>
                    </div>
                </div>

                {/* VERSO : STATS TECHNIQUES */}
                <div 
                    className="absolute inset-0 backface-hidden rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-primary/20 to-card border-2 border-primary/50 p-6 shadow-2xl flex flex-col"
                    style={{ transform: 'rotateY(180deg)' }}
                >
                    <h4 className="font-heading italic font-black text-primary text-xl uppercase mb-6 border-b border-primary/20 pb-2">Technical_Specs</h4>
                    <div className="space-y-6 flex-1">
                        <div className="space-y-2">
                            <div className="flex justify-between text-[8px] font-black uppercase italic">
                                <span>Expérience</span>
                                <span className="text-primary">{data.experience} / 1000</span>
                            </div>
                            <div className="w-full h-1.5 bg-background rounded-full overflow-hidden">
                                <div className="h-full bg-primary shadow-neon-sm" style={{ width: `${(data.experience / 1000) * 100}%` }} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-[8px] font-black uppercase italic">
                                <span>Aethel Orbs</span>
                                <span className="text-warning">{data.aethel_orbs}</span>
                            </div>
                            <div className="w-full h-1.5 bg-background rounded-full overflow-hidden">
                                <div className="h-full bg-warning shadow-neon-sm" style={{ width: '40%' }} />
                            </div>
                        </div>
                    </div>
                    <div className="p-3 bg-background/40 rounded-xl border border-border/50 text-[9px] font-code italic mt-4 opacity-70">
                         Synchronisation du Script : OK <br/>
                         Localisation : Monde_{data.current_world_id}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default function Dashboard() {
    const { character, setCharacter, loading: authLoading } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMe = async () => {
            try {
                const res = await api.get('/characters/me');
                setCharacter(res.data);
            } catch (err) { 
                console.error("No active character signal found."); 
            } finally { 
                setLoading(false); 
            }
        };
        fetchMe();
    }, [setCharacter]);

    // 1. Écran de chargement (Synchro)
    if (loading || authLoading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-background">
            <div className="spinner-3d mb-6"><Cpu className="text-primary animate-spin-slow" size={60} /></div>
            <p className="font-heading italic text-primary tracking-[0.4em] animate-pulse uppercase text-xs">Initializing_Core_System...</p>
        </div>
    );

    // 2. Redirection si le personnage n'existe pas encore
    if (!character) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-background p-6">
                <motion.div initial={{scale:0.9, opacity:0}} animate={{scale:1, opacity:1}} className="text-center card-3d p-12 bg-card/60 border-2 border-dashed border-primary/30 rounded-[3rem] max-w-md">
                    <ZapOff size={48} className="mx-auto text-muted mb-6 opacity-50" />
                    <h2 className="text-3xl font-heading font-black italic uppercase mb-2">Signal_Orphelin</h2>
                    <p className="text-muted font-code text-[10px] uppercase tracking-widest mb-8">Ton identité n'est pas encore gravée dans le Grand Script.</p>
                    <button onClick={() => navigate('/awaken')} className="btn-3d bg-primary text-background px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-neon">
                        Initialiser_L_Eveil
                    </button>
                </motion.div>
            </div>
        );
    }

    // 3. Préparation des statistiques
    const statWidgets = [
        { label: 'Force', val: character.strength || 10, icon: Crosshair, color: 'text-danger' },
        { label: 'Agilité', val: character.agility || 10, icon: Zap, color: 'text-warning' },
        { label: 'Intel', val: character.intelligence || 10, icon: Brain, color: 'text-primary' },
        { label: 'Défense', val: character.vitality || 10, icon: Shield, color: 'text-success' },
    ];

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-background text-foreground pb-20 perspective-1500">
            
            {/* HUD HEADER */}
            <header className="sticky top-0 z-40 bg-card/60 backdrop-heavy border-b-2 border-primary/20">
                <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col tablet:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-2xl border border-primary/30 shadow-neon-sm">
                            <Terminal size={24} className="text-primary" />
                        </div>
                        <div className="text-left">
                            <h1 className="text-3xl font-heading font-black italic uppercase tracking-tighter leading-none text-3d">Command_<span className="text-primary">Center</span></h1>
                            <p className="font-code text-[9px] text-muted uppercase tracking-[0.2em] mt-1">Status: Online | Operative: {character.name}</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <button className="btn-3d px-6 py-2 bg-card/40 border-2 border-border rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                            <Target size={14} className="animate-pulse" /> Mission_Log
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 laptop:grid-cols-12 gap-10">
                    
                    {/* COLONNE IDENTITÉ */}
                    <div className="laptop:col-span-4 transform-3d">
                        <div className="sticky top-32 space-y-8">
                            <IdentityCard data={character} />
                            <div className="card-3d bg-card/30 border-2 border-border p-6 rounded-3xl">
                                <h4 className="text-[10px] font-black uppercase text-primary mb-4 flex items-center gap-2 italic">
                                    <Activity size={14} /> Neural_Integrity
                                </h4>
                                <div className="flex items-end gap-1.5 h-10">
                                    {[1,2,3,4,5,6,7,8,9,10].map(i => (
                                        <div key={i} className={`flex-1 rounded-full ${i <= 8 ? 'bg-primary shadow-neon-sm' : 'bg-border opacity-20'}`} style={{ height: i <= 8 ? '100%' : '30%' }} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* COLONNE TACTIQUE */}
                    <div className="laptop:col-span-8 space-y-10">
                        {/* STATS GRID */}
                        <div className="grid grid-cols-2 tablet:grid-cols-4 gap-6">
                            {statWidgets.map((stat) => (
                                <div key={stat.label} className="card-3d bg-card/40 border-2 border-border hover:border-primary p-6 rounded-[2rem] group transition-all">
                                    <div className="flex justify-between items-start mb-4">
                                        <stat.icon size={20} className={stat.color} />
                                        <span className="font-code text-[10px] text-muted uppercase">{stat.label}</span>
                                    </div>
                                    <div className="text-4xl font-heading font-black italic mb-4">{stat.val}</div>
                                    <div className="w-full h-1 bg-background rounded-full overflow-hidden">
                                        <div className={`h-full ${stat.color.replace('text', 'bg')} shadow-neon`} style={{ width: `${(stat.val / 30) * 100}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* MISSION TERMINAL */}
                        <div className="card-3d bg-card/60 border-2 border-primary/20 rounded-[3.5rem] overflow-hidden">
                            <div className="p-8 border-b-2 border-border/30 bg-primary/5 flex justify-between items-center">
                                <h3 className="text-2xl font-heading font-black uppercase italic tracking-tighter">Operational_Grid</h3>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full animate-ping" />
                                    <span className="text-[9px] font-black uppercase">Scanning_Sectors...</span>
                                </div>
                            </div>
                            <div className="p-16 flex flex-col items-center justify-center text-center">
                                <ZapOff size={48} className="text-muted opacity-20 mb-6" />
                                <p className="font-heading italic text-xl text-muted uppercase tracking-widest mb-10">No_Active_Threats_Detected</p>
                                <button className="btn-3d px-12 py-4 bg-primary text-background rounded-2xl font-black uppercase text-[10px] tracking-[0.3em] flex items-center gap-4">
                                    <Crosshair size={18} /> Sync_New_Quests
                                </button>
                            </div>
                        </div>

                        {/* SYSTEM LOGS */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-4 px-4">
                                <Boxes size={16} className="text-muted" />
                                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-muted italic">System_Transmissions</h3>
                            </div>
                            <div className="bg-card/20 backdrop-glass border-2 border-border rounded-[2.5rem] p-6 font-code text-[10px] space-y-3">
                                <div className="flex gap-4 text-success"><span className="font-black">[ OK ]</span> Synchronisation avec le Secteur_{character.current_world_id} établie.</div>
                                <div className="flex gap-4 text-primary"><span className="font-black">[ INFO ]</span> Le Grand Script est en cours de lecture...</div>
                                <div className="flex gap-4 text-muted opacity-50"><span className="font-black">[ SYS ]</span> Nettoyage des buffers d'Aethel terminé.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </motion.div>
    );
}