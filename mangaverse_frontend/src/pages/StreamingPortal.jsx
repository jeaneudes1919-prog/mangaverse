import { useEffect, useState, useMemo } from 'react';
import api from '../api/axios';
import StreamCard from '../components/StreamCard';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Tv, Key, Info, Radio, Signal, Wifi, 
    Monitor, Loader2, ZapOff, ShieldAlert, Cpu, ChevronRight 
} from 'lucide-react';

// --- VARIANTES D'ANIMATION TACTIQUES ---
const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
    hidden: { y: 30, opacity: 0, rotateX: -10 },
    show: { 
        y: 0, opacity: 1, rotateX: 0,
        transition: { type: "spring", stiffness: 100, damping: 15 } 
    }
};

export default function StreamingPortal() {
    const [activeStreams, setActiveStreams] = useState([]);
    const [myStreamKey, setMyStreamKey] = useState(null);
    const [showKey, setShowKey] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchStreams = async () => {
        try {
            const res = await api.get('/streams/active');
            setActiveStreams(res.data);
        } catch (err) { console.error("Signal_Interrupted"); } 
        finally { setLoading(false); }
    };

    const getMyKey = async () => {
        try {
            const res = await api.get('/streams/settings');
            setMyStreamKey(res.data.stream_key);
            setShowKey(true);
        } catch (err) { alert("Handshake_Failed: Impossible de récupérer la clé."); }
    };

    useEffect(() => {
        fetchStreams();
        const interval = setInterval(fetchStreams, 30000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-background">
            <div className="spinner-3d mb-6 shadow-neon"><Radio className="text-primary animate-pulse" size={60} /></div>
            <p className="font-heading italic text-primary tracking-[0.4em] animate-pulse">SYNCHRONIZING_GLOBAL_UPLINKS...</p>
        </div>
    );

    return (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="min-h-screen bg-background text-foreground pb-20 perspective-1500 overflow-x-hidden relative theme-transition-all"
        >
            {/* OVERLAYS TACTIQUES */}
            <div className="bg-noise fixed inset-0 pointer-events-none opacity-[0.03] z-behind" />
            <div className="bg-scanlines fixed inset-0 pointer-events-none z-overlay opacity-[0.02]" />
            <div className="bg-manga-grid fixed inset-0 pointer-events-none opacity-10" />

            <div className="max-w-7xl mx-auto px-4 tablet:px-8 py-10 tablet:py-16 relative z-10">
                
                {/* --- HEADER : BROADCAST CONTROL --- */}
                <header className="flex flex-col tablet:row justify-between items-start tablet:items-end mb-20 gap-8 transform-3d">
                    <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="border-l-4 border-primary pl-8 py-2">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-[2px] bg-primary animate-shimmer" />
                            <span className="text-[10px] font-code uppercase tracking-[0.5em] text-primary neon-text">Archégyre_Live_Feed</span>
                        </div>
                        <h1 className="text-5xl tablet:text-7xl font-heading font-black italic tracking-tighter uppercase text-foreground text-3d leading-none">
                            Broadcast <span className="text-primary">Uplink</span>
                        </h1>
                        <p className="font-code text-[11px] text-muted uppercase tracking-[0.2em] mt-6 flex items-center gap-2">
                            <Signal size={14} className="animate-pulse text-primary" /> Monitoring_The_Awakened_In_Real_Time
                        </p>
                    </motion.div>
                    
                    <motion.button 
                        whileHover={{ scale: 1.05, translateY: -5 }} whileTap={{ scale: 0.95 }}
                        onClick={getMyKey}
                        className="btn-3d flex items-center gap-4 bg-card/60 backdrop-heavy border-2 border-primary/20 px-10 py-5 rounded-2xl group transition-all"
                    >
                        <Key size={20} className="text-primary group-hover:rotate-45 transition-transform duration-500" />
                        <span className="font-black text-[11px] uppercase tracking-[0.3em]">Studio_Access</span>
                    </motion.button>
                </header>

                {/* --- MODULE CLÉ DE STREAM (HOLOGRAPHIQUE) --- */}
                <AnimatePresence>
                    {showKey && (
                        <motion.div 
                            initial={{ height: 0, opacity: 0, scale: 0.9, rotateX: -20 }}
                            animate={{ height: 'auto', opacity: 1, scale: 1, rotateX: 0 }}
                            exit={{ height: 0, opacity: 0, scale: 0.9, rotateX: -20 }}
                            className="mb-20 overflow-visible transform-3d depth-layer-3"
                        >
                            <div className="hologram-3d p-8 tablet:p-12 rounded-[3rem] border-2 border-primary/30 flex flex-col tablet:row items-center gap-10 shadow-3d relative">
                                <div className="absolute top-4 right-4 text-primary opacity-20"><Fingerprint size={40} /></div>
                                
                                <div className="flex-1 space-y-4">
                                    <h3 className="font-heading italic font-black text-2xl text-primary flex items-center gap-4 uppercase tracking-tighter">
                                        <ShieldAlert size={24} className="animate-glitch" /> Private_Encryption_Key
                                    </h3>
                                    <p className="text-xs text-muted font-code uppercase tracking-widest leading-relaxed">
                                        Inject this frequency into your OBS software to begin broadcasting to the sector. Do not share.
                                    </p>
                                    <div className="relative group/key mt-6">
                                        <div className="absolute -inset-1 bg-primary/20 blur-md rounded-xl opacity-0 group-hover/key:opacity-100 transition" />
                                        <div className="relative bg-background/80 p-6 rounded-2xl border-2 border-border font-code text-sm break-all select-all text-primary shadow-inner tracking-tighter">
                                            {myStreamKey}
                                        </div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setShowKey(false)} 
                                    className="btn-3d px-8 py-3 bg-card border-2 border-border text-muted hover:text-foreground rounded-xl text-[10px] font-black uppercase tracking-widest"
                                >
                                    Close_Channel
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* --- GRILLE DES FLUX (3D SCAN) --- */}
                <div className="flex items-center gap-4 mb-10 border-b border-border pb-6">
                    <Radio size={20} className="text-primary animate-pulse" />
                    <h2 className="text-xs font-black uppercase tracking-[0.4em] text-muted">Active_Sectors_Found</h2>
                    <div className="ml-auto flex gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                        <span className="text-[10px] font-code text-primary uppercase">Live</span>
                    </div>
                </div>

                <motion.div 
                    variants={containerVariants} initial="hidden" animate="show"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                >
                    {activeStreams.length > 0 ? (
                        activeStreams.map(stream => (
                            <motion.div key={stream.id} variants={itemVariants} className="h-full transform-3d">
                                <StreamCard stream={stream} />
                            </motion.div>
                        ))
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            className="col-span-full py-32 flex flex-col items-center justify-center border-4 border-dashed border-border/30 rounded-[4rem] bg-card/5 backdrop-glass transform-3d"
                        >
                            <div className="relative mb-8">
                                <div className="absolute inset-0 bg-primary/20 blur-3xl animate-pulse" />
                                <Tv size={80} className="text-muted/20 relative animate-float-3d" />
                            </div>
                            <h3 className="text-2xl font-heading font-black uppercase italic text-muted tracking-widest text-3d">Static_Interference</h3>
                            <p className="text-muted/40 font-code text-[10px] mt-4 uppercase tracking-[0.4em]">The Aethel is currently stable. No broadcasts detected.</p>
                            <button onClick={fetchStreams} className="mt-10 text-primary font-black uppercase text-[10px] tracking-widest border-b-2 border-primary pb-1 flex items-center gap-2 hover:opacity-70 transition">
                                Refresh_Radar <ChevronRight size={12}/>
                            </button>
                        </motion.div>
                    )}
                </motion.div>
            </div>
        </motion.div>
    );
}