import { useState, useEffect, useContext, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
    Search, UserPlus, Users, Loader2, UserCheck, Clock, 
    ShieldAlert, Terminal, Radar, Signal, Wifi, Cpu,
    Zap, ChevronRight, Activity, Crosshair, Fingerprint, Layers
} from 'lucide-react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

// --- VARIANTES D'ANIMATION (PLUS AGRESSIVES) ---
const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.12 } }
};

const itemVariants = {
    hidden: { y: 40, opacity: 0, rotateX: -20, scale: 0.9 },
    show: { 
        y: 0, 
        opacity: 1, 
        rotateX: 0, 
        scale: 1,
        transition: { type: "spring", stiffness: 120, damping: 14 } 
    }
};

export default function FriendsPage() {
    const { user, loading: authLoading } = useContext(AuthContext);
    
    const [requests, setRequests] = useState([]); 
    const [usersList, setUsersList] = useState([]); 
    const [friends, setFriends] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [sentRequests, setSentRequests] = useState([]); 

    const API_URL = "http://localhost:5000";

    // --- LOGIQUE FONCTIONNELLE (INTACTE) ---
    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                setLoading(true);
                const [reqRes, listRes, friendRes, sentRes] = await Promise.all([
                    api.get('/friends/pending'),     
                    api.get('/users/search'),        
                    api.get('/friends'),             
                    api.get('/friends/sent')         
                ]);
                setRequests(reqRes.data);
                const senderIds = reqRes.data.map(r => r.id || r.from_id);
                setUsersList(listRes.data.filter(u => !senderIds.includes(u.id)));
                setFriends(friendRes.data);
                setSentRequests(sentRes.data);
            } catch (err) { console.error("Network_Sync_Error"); } 
            finally { setLoading(false); }
        };
        fetchData();
    }, [user]);

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (!user) return;
            try {
                const res = await api.get(`/users/search?q=${query}`);
                setUsersList(res.data.filter(u => u.id !== user.id));
            } catch (err) { console.error(err); }
        }, 300);
        return () => clearTimeout(timer);
    }, [query, user]);

    const sendRequest = async (targetId) => {
        setSentRequests(prev => [...prev, targetId]);
        try { await api.post(`/friends/request/${targetId}`); } 
        catch (err) { setSentRequests(prev => prev.filter(id => id !== targetId)); }
    };

    const acceptRequest = async (requestId) => {
        try {
            await api.put(`/friends/accept/${requestId}`);
            setRequests(requests.filter(r => r.id !== requestId));
            window.location.reload(); 
        } catch (err) { alert("Handshake_Failed"); }
    };

    // --- COMPOSANT AVATAR 3D (STYLE NEURAL) ---
    const AvatarVisual = ({ u, size = "w-20 h-20" }) => {
    const [status, setStatus] = useState('loading');

    const fullUrl = useMemo(() => {
        // Nettoyage strict des fausses URLs
        if (!u?.avatar_url || u.avatar_url === "null" || u.avatar_url === "undefined") return null;
        if (u.avatar_url.startsWith('http')) return u.avatar_url;
        return `${API_URL}${u.avatar_url.startsWith('/') ? '' : '/'}${u.avatar_url}`;
    }, [u?.avatar_url]);

    const initial = (u?.username?.[0] || '?').toUpperCase();

    return (
        <div className={`${size} shrink-0 relative card-3d transform-3d rounded-3xl overflow-hidden border-2 border-primary/30 bg-card group-hover:border-primary transition-all duration-500 shadow-neon-sm`}>
            
            {/* --- COUCHE 1 : LE FOND COLORÉ ET L'INITIALE (Toujours visible par défaut) --- */}
            <div className="absolute inset-0 bg-gradient-primary flex items-center justify-center z-0">
                <span className="text-background font-black text-4xl italic text-3d select-none transform-3d depth-layer-3">
                    {initial}
                </span>
            </div>

            {/* --- COUCHE 2 : L'IMAGE (Vient se poser par-dessus) --- */}
            {fullUrl && (
                <img
                    src={fullUrl}
                    alt={u.username}
                    onLoad={() => setStatus('success')}
                    onError={() => setStatus('error')}
                    className={`absolute inset-0 w-full h-full object-cover z-10 transition-opacity duration-700 group-hover:scale-110 ${
                        status === 'success' ? 'opacity-100' : 'opacity-0'
                    }`}
                />
            )}

            {/* --- COUCHE 3 : LA TRAME MANA GRID (Pour le style final) --- */}
            <div className="absolute inset-0 bg-manga-grid opacity-20 z-20 pointer-events-none" />
            
            {/* Effet de brillance (Shimmer) au survol */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 z-30 pointer-events-none" />
        </div>
    );
};

    if (authLoading || !user) return (
        <div className="h-screen flex flex-col items-center justify-center bg-background">
            <div className="spinner-3d mb-8 shadow-neon"><Cpu className="text-primary animate-spin-slow" size={80} /></div>
            <p className="font-heading italic text-primary tracking-[0.5em] animate-pulse">DECRYPTING_NEURAL_DIRECTORY...</p>
        </div>
    );

    return (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
            className="min-h-screen bg-background text-foreground pb-20 relative overflow-x-hidden perspective-1500 theme-transition-all"
        >
            {/* OVERLAYS DÉCORATIFS HAUTE DÉFINITION */}
            <div className="bg-noise fixed inset-0 pointer-events-none opacity-[0.04] z-behind" />
            <div className="bg-scanlines fixed inset-0 pointer-events-none z-overlay opacity-[0.03]" />
            <div className="bg-manga-grid fixed inset-0 pointer-events-none opacity-[0.12]" />

            <div className="max-w-6xl mx-auto px-4 tablet:px-8 pt-12 tablet:pt-20 relative z-10">
                
                {/* --- HEADER COMMAND CENTER --- */}
                <header className="mb-20 transform-3d depth-layer-5">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-[2px] bg-primary animate-shimmer" />
                        <span className="text-[10px] font-code uppercase tracking-[0.6em] text-primary neon-text">Accessing_Global_Operatives</span>
                    </div>
                    <h1 className="text-6xl tablet:text-8xl font-heading font-black uppercase italic tracking-tighter text-foreground text-3d leading-none mb-4">
                        Network_<span className="text-primary">Ops</span>
                    </h1>
                    <div className="flex items-center gap-3 text-muted/50 font-code text-[10px] uppercase tracking-widest pl-2">
                        <Fingerprint size={14} className="text-primary" /> biometric_scan_active
                    </div>
                </header>

                {/* --- SCANNER RADAR AVANCÉ --- */}
                <div className="relative mb-20 group transform-3d depth-layer-3">
                    <div className="absolute -inset-2 bg-gradient-primary rounded-[2.5rem] blur-lg opacity-10 group-focus-within:opacity-40 transition-all duration-700" />
                    <div className="relative bg-card/60 backdrop-heavy border-2 border-border group-focus-within:border-primary rounded-[2.5rem] flex items-center overflow-hidden shadow-3d">
                        <div className="pl-8 text-primary animate-pulse-neon">
                            <Radar size={32} />
                        </div>
                        <input 
                            type="text" 
                            placeholder="INITIALIZE_GLOBAL_OPERATIVE_SEARCH..." 
                            className="w-full bg-transparent p-7 text-xl font-black outline-none text-foreground placeholder:text-muted/40 font-code uppercase tracking-[0.15em]"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        <div className="pr-8 flex gap-4 opacity-30">
                            <Activity size={24} className="animate-bounce" />
                            <Layers size={24} />
                        </div>
                    </div>
                </div>

                {/* --- 1. SIGNAUX INTERCEPTÉS (DEMANDES) --- */}
                <AnimatePresence>
                    {requests.length > 0 && (
                        <motion.div 
                            initial={{ height: 0, opacity: 0, scale: 0.95 }} 
                            animate={{ height: 'auto', opacity: 1, scale: 1 }} 
                            exit={{ height: 0, opacity: 0 }}
                            className="mb-20 overflow-visible"
                        >
                            <div className="flex items-center gap-4 mb-10">
                                <ShieldAlert size={24} className="text-danger animate-glitch"/>
                                <h2 className="text-[12px] font-black uppercase tracking-[0.5em] text-danger italic drop-shadow-lg">
                                    CRITICAL_HANDSHAKE_REQUIRED ({requests.length})
                                </h2>
                                <div className="flex-1 h-[1px] bg-danger/20" />
                            </div>

                            <div className="grid grid-cols-1 laptop:grid-cols-2 gap-8">
                                {requests.map(req => (
                                    <div key={req.id} className="card-3d bg-danger/5 backdrop-heavy p-8 rounded-[3rem] border-2 border-danger/40 flex items-center justify-between group shadow-3d transform-3d hover:border-danger transition-all">
                                        <div className="flex items-center gap-6 depth-layer-2">
                                            <Link to={`/profile/${req.from_id || req.id}`} className="hover:scale-110 transition-transform duration-500">
                                                <AvatarVisual u={req} size="w-20 h-20" />
                                            </Link>
                                            <div className="space-y-1">
                                                <h3 className="font-heading italic font-black text-2xl uppercase tracking-tighter text-foreground group-hover:text-danger transition-colors">{req.username}</h3>
                                                <p className="text-[10px] text-danger font-black uppercase tracking-widest flex items-center gap-2">
                                                    <Signal size={12} className="animate-pulse" /> Signal_Locked
                                                </p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => acceptRequest(req.id)} 
                                            className="btn-3d px-10 py-4 bg-danger text-background rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] shadow-neon-sm depth-layer-3"
                                        >
                                            AUTHORIZE
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* --- 2. OPERATIVES DIRECTORY --- */}
                <div className="transform-3d">
                    <div className="flex items-center justify-between mb-12 border-b-2 border-primary/20 pb-8">
                        <h2 className="text-[12px] font-black uppercase tracking-[0.5em] text-primary flex items-center gap-4 italic neon-text">
                            <Crosshair size={24} className="animate-pulse-neon"/> 
                            {query ? 'FILTERED_SEARCH_QUADRANT' : 'DATABASE_CORE_RECORDS'}
                        </h2>
                        <div className="hologram-3d px-6 py-2 rounded-xl text-[10px] font-black text-primary uppercase tracking-[0.3em] border border-primary/30">
                            {usersList.length} Nodes Sync
                        </div>
                    </div>
                    
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40 opacity-40">
                            <div className="spinner-3d mb-8"><Loader2 className="animate-spin text-primary" size={50}/></div>
                            <p className="text-[11px] font-code uppercase tracking-[0.6em] animate-pulse">Syncing_Tactical_Layers...</p>
                        </div>
                    ) : (
                        <motion.div 
                            variants={containerVariants} initial="hidden" animate="show"
                            className="grid grid-cols-1 gap-8"
                        >
                            {usersList.map(u => {
                                const isFriend = friends.some(f => f.id === u.id);
                                const isSent = sentRequests.includes(u.id);

                                return (
                                    <motion.div 
                                        key={u.id} 
                                        variants={itemVariants}
                                        className="card-3d flex items-center justify-between p-8 bg-card/20 backdrop-glass rounded-[3.5rem] border-2 border-border hover:border-primary/50 group transition-all transform-3d hover:shadow-3d shadow-sm"
                                    >
                                        <div className="flex items-center gap-8 depth-layer-2">
                                            <Link to={`/profile/${u.id}`} className="hover:scale-110 transition-transform duration-500 relative">
                                                <AvatarVisual u={u} />
                                                <div className="absolute -inset-2 border-2 border-primary/0 group-hover:border-primary/20 rounded-[2.5rem] transition-all duration-700 animate-spin-slow" />
                                            </Link>
                                            <div className="space-y-2">
                                                <h3 className="font-heading italic font-black text-3xl tablet:text-4xl uppercase tracking-tighter text-foreground group-hover:text-primary transition-colors text-3d">
                                                    {u.username}
                                                </h3>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-8 h-[2px] bg-primary/30 group-hover:w-16 transition-all duration-500" />
                                                    <p className="text-[11px] text-muted font-black uppercase tracking-[0.2em]">{u.origin || 'ORIGIN_UNSTABLE'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="depth-layer-4">
                                            {isFriend ? (
                                                <div className="hologram-3d px-8 py-4 rounded-[2rem] text-[11px] font-black uppercase text-success flex items-center gap-4 shadow-neon-sm">
                                                    <UserCheck size={18} className="animate-bounce" /> NEURAL_LINK_ACTIVE
                                                </div>
                                            ) : isSent ? (
                                                <div className="px-8 py-4 bg-background/40 border-2 border-border rounded-[2rem] text-[11px] font-black uppercase text-muted flex items-center gap-4 opacity-50 cursor-not-allowed">
                                                    <Clock size={18} className="animate-spin-slow"/> UPLINK_PENDING
                                                </div>
                                            ) : (
                                                <button 
                                                    onClick={() => sendRequest(u.id)}
                                                    className="btn-3d px-12 py-5 bg-primary text-background rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.25em] flex items-center gap-4 shadow-neon hover:shadow-neon-lg transition-all"
                                                >
                                                    <UserPlus size={20}/> CONNECT_NODE
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}