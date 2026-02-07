import { useEffect, useState, useContext, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import PostCard from '../components/PostCard';
import CreatePost from '../components/CreatePost';
import { 
    Loader2, ZapOff, Radio, Sparkles, Gamepad2, 
    Tv, Users, Activity, Terminal, Wifi, ShieldCheck,
    Cpu, Globe, ChevronRight, Share2, Zap
} from 'lucide-react';

// --- ANIMATIONS D'ENTRÉE EXPLOSIVES ---
const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
    hidden: { opacity: 0, scale: 0.8, rotateX: -20 },
    show: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        transition: { type: "spring", stiffness: 100, damping: 15 } 
    }
};

export default function SocialFeed() {
    const { user, loading: authLoading } = useContext(AuthContext);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const socket = useSocket();

    // --- CHARGEMENT DES DONNÉES ---
    const fetchPosts = async () => {
        try {
            const res = await api.get('/posts/feed');
            setPosts(res.data);
        } catch (err) { console.error("Link_Interrupted"); }
        finally { setLoading(false); }
    };

    useEffect(() => { if (!authLoading && user) fetchPosts(); }, [authLoading, user]);

    // --- REAL-TIME SYNC ---
    useEffect(() => {
        if (!socket) return;
        socket.on('update_reaction', (data) => {
            setPosts(prev => prev.map(p => p.id === data.postId ? { ...p, reaction_count: (p.reaction_count || 0) + 1 } : p));
        });
        socket.on('new_post', (newPost) => setPosts(prev => [newPost, ...prev]));
        return () => { socket.off('update_reaction'); socket.off('new_post'); };
    }, [socket]);

    if (authLoading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-background">
            <div className="spinner-3d mb-6"><Cpu className="text-primary animate-spin-slow" size={60} /></div>
            <p className="font-heading italic text-primary tracking-[0.4em] animate-pulse">INITIALIZING_MANGAVERSE_OS...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-background text-foreground perspective-1000 theme-transition-all relative overflow-x-hidden">
            
            {/* OVERLAYS DE DÉCORATION (PC ONLY) */}
            <div className="fixed inset-0 pointer-events-none bg-manga-grid opacity-10 z-behind" />
            <div className="fixed inset-0 pointer-events-none bg-scanlines opacity-[0.02] z-overlay" />
            
            <div className="max-w-7xl mx-auto px-4 tablet:px-8 laptop:px-12 py-10 relative z-10">
                
                <div className="grid grid-cols-1 laptop:grid-cols-12 gap-10">
                    
                    {/* --- SIDEBAR GAUCHE (WIDGETS FLOTTANTS) --- */}
                    <aside className="hidden laptop:flex laptop:col-span-3 flex-col gap-8">
                        <div className="card-3d p-6 bg-card/40 backdrop-heavy border-2 border-border rounded-[2rem] transform-3d">
                            <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                <Activity size={14} className="animate-pulse-neon" /> Global_Status
                            </h3>
                            <div className="space-y-4">
                                <div className="hologram-3d p-3 rounded-xl flex items-center justify-between">
                                    <span className="text-[10px] font-bold opacity-50">SYNC_RATE</span>
                                    <span className="text-xs font-black text-primary">98.2%</span>
                                </div>
                                <div className="hologram-3d p-3 rounded-xl flex items-center justify-between">
                                    <span className="text-[10px] font-bold opacity-50">UPTIME</span>
                                    <span className="text-xs font-black text-success">482H</span>
                                </div>
                            </div>
                        </div>

                        <div className="card-3d p-6 bg-card/40 backdrop-glass border-2 border-border rounded-[2rem] transform-3d depth-layer-1">
                            <h3 className="text-[10px] font-black text-secondary uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                <Globe size={14} className="animate-spin-slow" /> Active_Sectors
                            </h3>
                            <ul className="space-y-3">
                                {['Konoha_Main', 'Soul_Society', 'Aethel_Tower'].map(s => (
                                    <li key={s} className="flex items-center gap-2 text-[10px] font-bold hover:text-primary transition-colors cursor-pointer group">
                                        <ChevronRight size={10} className="group-hover:translate-x-1 transition-transform" /> {s}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>

                    {/* --- FLUX CENTRAL --- */}
                    <main className="laptop:col-span-6 space-y-10">
                        
                        {/* HEADER TACTIQUE */}
                        <header className="relative mb-12 transform-3d depth-layer-3">
                            <div className="flex items-center gap-4 mb-2">
                                <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-success shadow-neon' : 'bg-danger'} animate-pulse`} />
                                <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary neon-text">
                                    {isOnline ? 'Network_Link_Established' : 'Warning: Link_Severed'}
                                </span>
                            </div>
                            <h1 className="text-5xl tablet:text-7xl font-heading font-black italic uppercase tracking-tighter text-3d">
                                Flux_<span className="text-primary">Social</span>
                            </h1>
                        </header>

                        {/* ZONE DE CRÉATION 3D */}
                        <div className="card-3d bg-card/80 backdrop-heavy border-2 border-border rounded-[2.5rem] p-1 shadow-3d overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-primary animate-shimmer" />
                            <CreatePost onPostCreated={(n) => setPosts([n, ...posts])} />
                        </div>

                        {/* LISTE DES POSTS AVEC ANIMATION EXPLOSIVE */}
                        <motion.div 
                            variants={containerVariants} initial="hidden" animate="show"
                            className="space-y-8"
                        >
                            <AnimatePresence mode="popLayout">
                                {loading ? (
                                    Array(3).fill(0).map((_, i) => (
                                        <div key={i} className="skeleton-card h-60 rounded-[2.5rem] opacity-40" />
                                    ))
                                ) : posts.length > 0 ? (
                                    posts.map((post) => (
                                        <motion.div key={post.id} variants={itemVariants} layout exit={{ opacity: 0, scale: 0.5 }}>
                                            <PostCard post={post} onPostDeleted={(id) => setPosts(p => p.filter(x => x.id !== id))} />
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="py-32 text-center border-4 border-dashed border-border rounded-[4rem] bg-card/10 perspective-1000">
                                        <ZapOff size={60} className="mx-auto text-muted mb-6 opacity-20 animate-float-3d" />
                                        <p className="font-heading italic text-muted text-sm tracking-widest">NO_SIGNALS_FOUND_IN_THE_VOID</p>
                                    </div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </main>

                    {/* --- SIDEBAR DROITE (NOTIFICATIONS / TRENDS) --- */}
                    <aside className="hidden laptop:flex laptop:col-span-3 flex-col gap-8">
                        <div className="card-3d p-8 bg-card/40 backdrop-glass border-2 border-border rounded-[2rem] transform-3d">
                            <h3 className="text-[10px] font-black text-accent uppercase tracking-[0.3em] mb-6 italic">
                                <Zap size={14} className="animate-pulse-neon" /> Hot_Transmissions
                            </h3>
                            <div className="space-y-6">
                                {[1, 2].map(i => (
                                    <div key={i} className="flex gap-4 items-center group cursor-pointer">
                                        <div className="w-10 h-10 rounded-xl bg-background border border-border flex items-center justify-center group-hover:border-primary transition-colors">
                                            <Share2 size={16} className="text-muted group-hover:text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-foreground uppercase tracking-tighter">#Gear_5_Hype</p>
                                            <p className="text-[8px] text-muted font-bold">4.2K Broadcasts</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* PETIT ELEMENT 3D DECO */}
                        <div className="w-full h-48 bg-gradient-primary rounded-[3rem] opacity-10 animate-morph" />
                    </aside>
                </div>
            </div>
        </div>
    );
}