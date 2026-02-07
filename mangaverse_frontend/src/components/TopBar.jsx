import { useState, useEffect, useContext, useMemo } from 'react';
import { 
    Bell, MessageCircle, X, Check, Settings, Trash2, Palette, 
    LogOut, Loader2, ShieldAlert, Cpu, Activity, Zap, 
    Moon, Sun, Monitor, ZapOff, Fingerprint, ChevronRight 
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { io } from 'socket.io-client';

// --- COMPOSANT AVATAR MINIATURE (Version Infaillible 3D) ---
const MiniAvatar = ({ avatar_url, username, size = "w-10 h-10" }) => {
    const API_URL = "http://localhost:5000";
    const [status, setStatus] = useState('loading');

    const fullUrl = useMemo(() => {
        if (!avatar_url || avatar_url === "null" || avatar_url === "undefined") return null;
        if (avatar_url.startsWith('http')) return avatar_url;
        return `${API_URL}${avatar_url.startsWith('/') ? '' : '/'}${avatar_url}`;
    }, [avatar_url]);

    const initial = username?.[0]?.toUpperCase() || '?';

    return (
        <div className={`${size} shrink-0 relative card-3d transform-3d rounded-full overflow-hidden border border-primary/40 bg-card flex items-center justify-center shadow-neon-sm`}>
            <div className="absolute inset-0 bg-gradient-primary flex items-center justify-center z-0">
                <span className="text-[14px] font-black text-background italic text-3d select-none">
                    {initial}
                </span>
            </div>
            {fullUrl && (
                <img
                    src={fullUrl}
                    onLoad={() => setStatus('success')}
                    onError={() => setStatus('error')}
                    className={`absolute inset-0 w-full h-full object-cover z-10 transition-opacity duration-500 ${status === 'success' ? 'opacity-100' : 'opacity-0'}`}
                    alt=""
                />
            )}
            <div className="absolute inset-0 bg-manga-grid opacity-10 z-20 pointer-events-none" />
        </div>
    );
};

const THEME_GROUPS = {
    dark: [
        { id: 'neon-darkmatter', label: 'Néon', color: 'bg-[#00f3ff]' },
        { id: 'blood-shinobi', label: 'Shinobi', color: 'bg-[#ff0033]' },
        { id: 'vapor-tokyo', label: 'Vapor', color: 'bg-[#ff00ff]' },
        { id: 'abyssal-gold', label: 'Abyssal', color: 'bg-[#f59e0b]' },
        { id: 'acid-jungle', label: 'Acid', color: 'bg-[#ccff00]' },
    ],
    light: [
        { id: 'celestial-cloud', label: 'Heaven', color: 'bg-[#3b82f6]' },
        { id: 'sakura-pastel', label: 'Sakura', color: 'bg-[#ff85a2]' },
        { id: 'mecha-hangar', label: 'Mecha', color: 'bg-[#f97316]' },
        { id: 'mana-academy', label: 'Mana', color: 'bg-[#8b5cf6]' },
        { id: 'desert-punk', label: 'Punk', color: 'bg-[#2a9d8f]' },
    ]
};

export default function TopBar() {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();
    
    const [showNotifs, setShowNotifs] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [requests, setRequests] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0); 

    const API_URL = "http://localhost:5000";

    const fetchInitialData = async () => {
        try {
            const [reqRes, msgRes] = await Promise.all([
                api.get('/friends/pending'),
                api.get('/messages/unread/count')
            ]);
            setRequests(reqRes.data);
            setUnreadCount(msgRes.data.count || 0);
        } catch (err) { console.error("HUD Sync Error"); }
    };

    useEffect(() => {
        if (!user) return;
        fetchInitialData();
        const socket = io(API_URL, { transports: ['polling', 'websocket'] });
        socket.emit("join_chat", user.id);
        socket.on("receive_message", (data) => {
            if (!location.pathname.includes(`/chat/${data.sender_id}`)) {
                setUnreadCount(prev => prev + 1);
            }
        });
        return () => { socket.off(); socket.disconnect(); };
    }, [user, location.pathname]);

    useEffect(() => {
        if (location.pathname.startsWith('/chat')) setUnreadCount(0);
    }, [location.pathname]);

    const changeTheme = (themeId) => {
        document.documentElement.setAttribute('data-theme', themeId);
        localStorage.setItem('mangaverse_theme', themeId);
    };

    const handleDeleteAccount = async () => {
        if (window.confirm("WARNING: IRREVERSIBLE ACTION.\nDelete your identity from the network?")) {
            try {
                await api.delete('/users/me');
                logout();
                navigate('/login');
            } catch (err) { alert("Deletion Protocol Failed"); }
        }
    };

    if (!user) return null;

    return (
        <div className="fixed top-0 right-0 p-4 lg:p-6 z-[100] flex items-center gap-3 perspective-1000">
            
            {/* 1. MESSAGES */}
            <Link 
                to="/chat" 
                className="bg-card/80 backdrop-glass border border-border p-3 rounded-full text-muted hover:text-primary hover:border-primary transition-all shadow-lg hover:scale-110 relative group"
            >
                <MessageCircle size={20} />
                {unreadCount > 0 && (
                    <motion.span 
                        initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 bg-primary text-background text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-background shadow-neon animate-bounce"
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.span>
                )}
            </Link>

            {/* 2. NOTIFICATIONS */}
            <div className="relative transform-3d">
                <button 
                    onClick={() => { setShowNotifs(!showNotifs); setShowSettings(false); }}
                    className={`bg-card/80 backdrop-glass border p-3 rounded-full transition-all shadow-lg hover:scale-110 relative ${showNotifs ? 'border-primary text-primary' : 'border-border text-muted hover:text-primary hover:border-primary'}`}
                >
                    <Bell size={20} />
                    {requests.length > 0 && (
                        <span className="absolute top-0 right-0 w-3 h-3 bg-danger rounded-full animate-pulse border-2 border-background shadow-neon-sm"></span>
                    )}
                </button>

                <AnimatePresence>
                    {showNotifs && (
                        <motion.div 
                            initial={{ opacity: 0, y: 15, rotateX: -10 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: 15, rotateX: -10 }}
                            className="absolute right-0 mt-4 w-80 card-3d bg-card/95 backdrop-strong border border-border rounded-2xl shadow-glow overflow-hidden origin-top-right transform-3d"
                        >
                            <div className="p-3 border-b border-border flex justify-between items-center bg-black/40">
                                <h4 className="font-code uppercase text-[10px] tracking-widest text-muted flex items-center gap-2">
                                    <ShieldAlert size={12} className="text-primary"/> Signals_Detected
                                </h4>
                                <button onClick={() => setShowNotifs(false)} className="text-muted hover:text-foreground"><X size={14}/></button>
                            </div>
                            <div className="max-h-64 overflow-y-auto">
                                {requests.length > 0 ? requests.map(req => (
                                    <div key={req.id} className="p-3 border-b border-border/50 hover:bg-white/5 transition flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 text-left">
                                            <MiniAvatar avatar_url={req.avatar_url} username={req.username} />
                                            <div>
                                                <p className="font-bold text-sm text-foreground truncate max-w-[120px]">{req.username}</p>
                                                <p className="text-[9px] font-code uppercase text-primary">Neural_Request</p>
                                            </div>
                                        </div>
                                        <button onClick={() => api.put(`/friends/accept/${req.id}`).then(fetchInitialData)} className="p-2 bg-success/20 text-success rounded-lg hover:bg-success hover:text-background transition">
                                            <Check size={16} />
                                        </button>
                                    </div>
                                )) : (
                                    <div className="p-8 text-center text-muted">
                                        <p className="font-code text-xs uppercase opacity-50 italic">No_Active_Signals</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* 3. SETTINGS & THEMES (Rotation Icone Restaurée) */}
            <div className="relative transform-3d">
                <button 
                    onClick={() => { setShowSettings(!showSettings); setShowNotifs(false); }}
                    className={`bg-card/80 backdrop-glass border p-3 rounded-full transition-all shadow-lg hover:scale-110 ${showSettings ? 'border-primary text-primary' : 'border-border text-muted hover:text-primary hover:border-primary'}`}
                >
                    {/* LA ROTATION EST ICI : animate-spin-slow quand showSettings est vrai */}
                    <Settings size={20} className={showSettings ? 'animate-spin-slow' : ''} />
                </button>

                <AnimatePresence>
                    {showSettings && (
                        <motion.div 
                            initial={{ opacity: 0, y: 15, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 15, scale: 0.95 }}
                            className="absolute right-0 mt-4 w-80 bg-card/95 backdrop-strong border border-border rounded-2xl shadow-glow overflow-hidden origin-top-right p-4 space-y-6 transform-3d"
                        >
                            <div className="absolute inset-0 bg-manga-grid opacity-5 pointer-events-none" />
                            
                            {/* THEMES SECTION */}
                            <div className="relative z-10">
                                <h4 className="font-heading italic text-[11px] tracking-widest text-primary mb-4 flex items-center gap-3">
                                    <Palette size={14} /> HUD_INTERFACE_CORE
                                </h4>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-5 gap-2">
                                        {THEME_GROUPS.dark.map(t => (
                                            <button 
                                                key={t.id} onClick={() => changeTheme(t.id)}
                                                className={`w-full aspect-square rounded-lg ${t.color} hover:scale-110 transition-all border-2 border-transparent hover:border-white shadow-md active:scale-90`}
                                                title={t.label}
                                            />
                                        ))}
                                    </div>
                                    <div className="grid grid-cols-5 gap-2">
                                        {THEME_GROUPS.light.map(t => (
                                            <button 
                                                key={t.id} onClick={() => changeTheme(t.id)}
                                                className={`w-full aspect-square rounded-lg ${t.color} hover:scale-110 transition-all border-2 border-transparent hover:border-black shadow-md active:scale-90`}
                                                title={t.label}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* ACCOUNT SECTION */}
                            <div className="border-t border-border pt-4 space-y-2 relative z-10">
                                <h4 className="font-code uppercase text-[10px] tracking-widest text-muted mb-2 italic">System_Management</h4>
                                
                                <button onClick={logout} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-muted hover:text-foreground transition text-xs font-black uppercase tracking-wider italic">
                                    <LogOut size={16} /> Disconnect_User
                                </button>

                                <button onClick={handleDeleteAccount} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-danger/10 text-danger/70 hover:text-danger transition text-xs font-black uppercase tracking-wider italic group">
                                    <Trash2 size={16} className="group-hover:animate-bounce-slight" /> Wipe_Identity
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* 4. USER UNIT (Desktop Layout) */}
            <Link 
                to={`/profile/${user.id}`} 
                className="hidden md:flex items-center gap-3 bg-card/80 backdrop-glass border border-border pl-1.5 pr-4 py-1.5 rounded-full hover:border-primary transition-all group ml-2 shadow-sm"
            >
                <MiniAvatar avatar_url={user.avatar_url} username={user.username} size="w-8 h-8" />
                <div className="flex flex-col text-left">
                    <span className="font-heading italic font-black text-[10px] uppercase tracking-tighter text-foreground group-hover:text-primary transition-colors max-w-[90px] truncate leading-none">
                        {user.username}
                    </span>
                    <span className="text-[7px] font-code text-primary uppercase opacity-60 tracking-widest mt-0.5">OPERATIVE_SYNC</span>
                </div>
            </Link>

        </div>
    );
}