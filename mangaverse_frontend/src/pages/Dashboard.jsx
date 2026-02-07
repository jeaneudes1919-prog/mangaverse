import { useContext, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import IdentityCard from '../components/IdentityCard';
import { 
    Loader2, Activity, ShoppingBag, Target, Terminal, 
    Cpu, Shield, Zap, Brain, Crosshair, BarChart3, ZapOff,
    Radar, Boxes, ChevronRight, Share2
} from 'lucide-react';

// --- ANIMATIONS TACTIQUES ---
const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.12 } }
};

const itemVariants = {
    hidden: { y: 30, opacity: 0, rotateX: -15, scale: 0.95 },
    show: { 
        y: 0, 
        opacity: 1, 
        rotateX: 0, 
        scale: 1,
        transition: { type: "spring", stiffness: 120, damping: 14 } 
    }
};

export default function Dashboard() {
    const { character, setCharacter } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);

    // --- LOGIQUE FONCTIONNELLE (INTACTE) ---
    useEffect(() => {
        const fetchMe = async () => {
            try {
                const res = await api.get('/characters/me');
                setCharacter(res.data);
            } catch (err) { console.error("Sync_Error"); } 
            finally { setLoading(false); }
        };
        fetchMe();
    }, [setCharacter]);

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-background">
            <div className="spinner-3d mb-6 shadow-neon"><Cpu className="text-primary animate-spin-slow" size={60} /></div>
            <p className="font-heading italic text-primary tracking-[0.4em] animate-pulse">INITIALIZING_CORE_SYSTEM...</p>
        </div>
    );

    const statWidgets = [
        { label: 'Force', val: character?.stats?.strength || 10, icon: Crosshair, color: 'text-danger', glow: 'shadow-danger/20' },
        { label: 'Agilité', val: character?.stats?.agility || 12, icon: Zap, color: 'text-warning', glow: 'shadow-warning/20' },
        { label: 'Intel', val: character?.stats?.intelligence || 15, icon: Brain, color: 'text-primary', glow: 'shadow-primary/20' },
        { label: 'Défense', val: character?.stats?.defense || 8, icon: Shield, color: 'text-success', glow: 'shadow-success/20' },
    ];

    return (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="min-h-screen bg-background text-foreground pb-20 perspective-1500 overflow-x-hidden relative theme-transition-all"
        >
            {/* OVERLAYS DE DÉCORATION */}
            <div className="bg-noise fixed inset-0 pointer-events-none opacity-[0.03] z-behind" />
            <div className="bg-scanlines fixed inset-0 pointer-events-none z-overlay opacity-[0.02]" />
            <div className="bg-manga-grid fixed inset-0 pointer-events-none opacity-10" />

            {/* --- HUD TACTIQUE (HEADER) --- */}
            <header className="sticky top-0 z-40 bg-card/60 backdrop-heavy border-b-2 border-primary/20 transform-3d depth-layer-5">
                <div className="max-w-7xl mx-auto px-4 tablet:px-8 py-5 flex flex-col tablet:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-2xl border border-primary/30 animate-pulse-neon shadow-neon-sm">
                            <Terminal size={24} className="text-primary" />
                        </div>
                        <div className="text-left">
                            <h1 className="text-3xl tablet:text-4xl font-heading font-black italic uppercase tracking-tighter leading-none text-3d">
                                Command_<span className="text-primary">Center</span>
                            </h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="w-2 h-2 rounded-full bg-success animate-pulse shadow-neon" />
                                <p className="font-code text-[10px] text-muted uppercase tracking-[0.2em]">
                                    Active_Operative: {character.name}
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex gap-4">
                        <button className="btn-3d px-8 py-3 bg-card/40 border-2 border-border rounded-2xl text-[10px] font-black uppercase tracking-widest hover:border-primary transition flex items-center gap-3 group">
                            <Target size={16} className="group-hover:text-primary animate-pulse" /> Mission_Log
                        </button>
                        <button className="btn-3d px-8 py-3 bg-primary text-background rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-neon hover:shadow-neon-lg transition flex items-center gap-3">
                            <ShoppingBag size={16} /> Supply_Market
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 tablet:px-8 py-12 relative z-10">
                <div className="grid grid-cols-1 laptop:grid-cols-12 gap-10">
                    
                    {/* --- COLONNE GAUCHE : IDENTITY (STICKY 3D) --- */}
                    <div className="laptop:col-span-4 transform-3d">
                        <div className="sticky top-32 space-y-8">
                            <motion.div 
                                initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                                className="card-3d bg-card/60 backdrop-heavy border-2 border-primary/20 p-2 rounded-[3rem] shadow-3d group"
                            >
                                <div className="absolute inset-0 bg-manga-grid opacity-5 pointer-events-none" />
                                <IdentityCard data={character} />
                                
                                {/* ÉLÉMENT DE DÉCO 3D */}
                                <div className="absolute -top-6 -right-6 w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-neon opacity-0 group-hover:opacity-100 transition-all duration-500 depth-layer-5">
                                    <Radar size={24} className="text-background animate-spin-slow" />
                                </div>
                            </motion.div>
                            
                            {/* WIDGET INTEGRITY HOLOGRAPHIQUE */}
                            <div className="card-3d bg-card/30 backdrop-glass border-2 border-border p-6 rounded-3xl transform-3d">
                                <h4 className="text-[10px] font-black uppercase text-primary mb-4 flex items-center gap-2 italic">
                                    <Activity size={14} /> Neural_Integrity
                                </h4>
                                <div className="flex items-end gap-1.5 h-10">
                                    {[1,2,3,4,5,6,7,8,9,10,11,12].map(i => (
                                        <motion.div 
                                            key={i} 
                                            initial={{ height: 0 }} animate={{ height: i <= 9 ? '100%' : '20%' }}
                                            className={`flex-1 rounded-full ${i <= 9 ? 'bg-primary shadow-neon-sm' : 'bg-border opacity-30'}`} 
                                        />
                                    ))}
                                </div>
                                <p className="mt-4 font-code text-[9px] text-muted text-right uppercase tracking-widest">Stability: 85%</p>
                            </div>
                        </div>
                    </div>

                    {/* --- COLONNE DROITE : TACTICAL GRID --- */}
                    <motion.div 
                        variants={containerVariants} initial="hidden" animate="show"
                        className="laptop:col-span-8 space-y-10 transform-3d"
                    >
                        {/* WIDGET : PERFORMANCE METRICS (HALFTONES) */}
                        <motion.div variants={itemVariants} className="depth-layer-2">
                            <div className="flex items-center justify-between mb-6 px-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-[2px] bg-primary animate-shimmer" />
                                    <h3 className="text-xs font-black uppercase tracking-[0.4em] text-foreground italic">Biometric_Data</h3>
                                </div>
                                <div className="flex gap-2">
                                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                                    <div className="w-2 h-2 bg-border rounded-full" />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 mobile:grid-cols-2 tablet:grid-cols-4 gap-6">
                                {statWidgets.map((stat) => (
                                    <div key={stat.label} className="card-3d bg-card/40 backdrop-heavy border-2 border-border hover:border-primary p-6 rounded-[2rem] transform-3d group transition-all duration-500">
                                        <div className="absolute inset-0 bg-manga-grid opacity-10" />
                                        <div className="flex justify-between items-start mb-4 relative z-10">
                                            <div className={`p-2 rounded-xl bg-background/50 ${stat.color} ${stat.glow}`}>
                                                <stat.icon size={20} />
                                            </div>
                                            <span className="font-code text-[10px] text-muted uppercase tracking-widest">{stat.label}</span>
                                        </div>
                                        <div className="text-4xl font-heading font-black italic text-3d relative z-10">{stat.val}</div>
                                        
                                        {/* Jauge Holographique */}
                                        <div className="w-full h-1.5 bg-background mt-4 rounded-full overflow-hidden relative z-10">
                                            <motion.div 
                                                initial={{ width: 0 }} animate={{ width: `${(stat.val / 20) * 100}%` }}
                                                className={`h-full ${stat.color === 'text-danger' ? 'bg-danger shadow-neon' : stat.color === 'text-warning' ? 'bg-warning shadow-neon' : stat.color === 'text-success' ? 'bg-success shadow-neon' : 'bg-primary shadow-neon'}`} 
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* WIDGET : MISSION TERMINAL (GLASS-HEAVY) */}
                        <motion.div variants={itemVariants} className="card-3d bg-card/60 backdrop-heavy border-2 border-primary/20 rounded-[3.5rem] overflow-hidden shadow-3d transform-3d depth-layer-1 group">
                            <div className="p-8 border-b-2 border-border/30 flex justify-between items-center bg-primary/5">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-primary/10 rounded-2xl"><BarChart3 className="text-primary" size={24} /></div>
                                    <h3 className="text-2xl font-heading font-black uppercase italic tracking-tighter text-foreground">Operational_Grid</h3>
                                </div>
                                <div className="hologram-3d px-6 py-2 rounded-full flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full animate-ping" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Standby_Mode</span>
                                </div>
                            </div>
                            
                            <div className="p-16 flex flex-col items-center justify-center text-center relative">
                                <div className="absolute inset-0 bg-manga-grid opacity-[0.03] pointer-events-none" />
                                <div className="relative mb-8 transform-3d group-hover:scale-110 transition-transform duration-700">
                                    <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full animate-pulse-neon" />
                                    <div className="card-3d p-8 bg-background/50 rounded-full border-2 border-border/50">
                                        <ZapOff size={60} className="relative text-muted opacity-30 animate-float-3d" />
                                    </div>
                                </div>
                                <p className="font-heading italic text-xl text-muted uppercase tracking-[0.2em] mb-10">Signals_Lost_In_The_Abyss</p>
                                <button className="btn-3d px-12 py-5 bg-primary text-background rounded-2xl font-black uppercase text-xs tracking-[0.3em] flex items-center gap-4 group/btn">
                                    <Crosshair size={20} className="group-hover/btn:animate-spin-slow" /> Initialize_Quest_Protocol
                                </button>
                            </div>
                        </motion.div>

                        {/* WIDGET : CONSOLE LOGS (TERMINAL STYLE) */}
                        <motion.div variants={itemVariants} className="space-y-6">
                            <div className="flex items-center gap-4 px-4">
                                <Boxes size={18} className="text-secondary" />
                                <h3 className="text-xs font-black uppercase tracking-[0.4em] text-muted italic">System_Transmissions</h3>
                            </div>
                            <div className="bg-card/20 backdrop-glass border-2 border-border rounded-[2.5rem] p-8 font-code text-[11px] uppercase space-y-4 shadow-inner">
                                <div className="flex items-center gap-6 p-4 rounded-2xl bg-success/5 border-l-4 border-success group hover:bg-success/10 transition-colors">
                                    <span className="text-success font-black">[ SUCCESS ]</span>
                                    <span className="text-foreground/70">Sync_Complete: Identity confirmed with Aethel_Tower</span>
                                    <span className="ml-auto text-muted/50 flex items-center gap-2 italic">10:42 <ChevronRight size={12}/></span>
                                </div>
                                <div className="flex items-center gap-6 p-4 rounded-2xl bg-primary/5 border-l-4 border-primary group hover:bg-primary/10 transition-colors">
                                    <span className="text-primary font-black">[ INFO ]</span>
                                    <span className="text-foreground/70">Protocol_Update: New Supply_Drops detected in Sector_B</span>
                                    <span className="ml-auto text-muted/50 flex items-center gap-2 italic">10:41 <ChevronRight size={12}/></span>
                                </div>
                                <div className="flex items-center gap-6 p-4 rounded-2xl bg-white/5 border-l-4 border-border group hover:bg-white/10 transition-colors opacity-50">
                                    <span className="font-black">[ SYSTEM ]</span>
                                    <span className="text-foreground/70">Maintenance: Automated cleanup performed on cache_layer</span>
                                    <span className="ml-auto text-muted/50 flex items-center gap-2 italic">09:00 <ChevronRight size={12}/></span>
                                </div>
                            </div>
                        </motion.div>

                    </motion.div>
                </div>
            </main>
        </motion.div>
    );
}