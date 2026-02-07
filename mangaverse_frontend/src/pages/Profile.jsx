import { useContext, useEffect, useState, useRef, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import PostCard from '../components/PostCard';
import EditProfileModal from '../components/EditProfileModal';
import { 
    Camera, Info, Heart, Tv, Gamepad2, Bookmark, Edit2, 
    Users, Folder, Loader2, UserPlus, Check, MessageCircle, 
    UserCheck, Terminal, ShieldCheck, Activity, ZapOff,
    Hexagon, Box, Cpu, Share2
} from 'lucide-react';

export default function Profile() {
    const { id } = useParams();
    const { user: currentUser, setUser, loading: authLoading } = useContext(AuthContext);

    const API_URL = "http://localhost:5000";
    const fileInputRef = useRef(null);

    const isOwnProfile = useMemo(() => !id || (currentUser && id === currentUser.id), [id, currentUser]);
    const [viewedUser, setViewedUser] = useState(isOwnProfile ? currentUser : null);
    const [posts, setPosts] = useState([]);
    const [stats, setStats] = useState({ friends: 0, groups: 0 });
    const [uploading, setUploading] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [friendStatus, setFriendStatus] = useState('none');
    const [avatarStatus, setAvatarStatus] = useState('loading');

    // --- LOGIQUE FONCTIONNELLE (INTACTE) ---
    useEffect(() => { if (isOwnProfile && currentUser) setViewedUser(currentUser); }, [currentUser, isOwnProfile]);

    useEffect(() => {
        const fetchProfileData = async () => {
            const targetId = id || currentUser?.id;
            if (!targetId) return;
            try {
                const userRes = await api.get(`/users/${targetId}`);
                setViewedUser(userRes.data);
                const promises = [api.get(`/posts/user/${targetId}`), api.get(`/auth/profile/${targetId}`)];
                if (!isOwnProfile) promises.push(api.get(`/friends/check/${targetId}`));
                const [postsRes, statsRes, friendRes] = await Promise.all(promises);
                setPosts(postsRes.data);
                setStats({ friends: statsRes.data.friends_count || 0, groups: statsRes.data.groups?.length || 0 });
                if (friendRes) setFriendStatus(friendRes.data.status);
            } catch (err) { console.error("Identity_Link_Failure"); }
        };
        if (!authLoading) fetchProfileData();
    }, [id, authLoading, isOwnProfile, currentUser?.id]);

    const hasImage = useMemo(() => viewedUser?.avatar_url && viewedUser.avatar_url !== "null", [viewedUser]);
    const fullImgUrl = useMemo(() => hasImage ? `${API_URL}${viewedUser.avatar_url.startsWith('/') ? '' : '/'}${viewedUser.avatar_url}` : null, [viewedUser, hasImage]);
    const initial = useMemo(() => viewedUser?.username?.charAt(0).toUpperCase() || '?', [viewedUser]);

    useEffect(() => { setAvatarStatus('loading'); }, [fullImgUrl]);

    if (authLoading || (!viewedUser && isOwnProfile)) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-background">
                <div className="spinner-3d mb-4"><Loader2 className="text-primary" size={50}/></div>
                <p className="font-code text-primary tracking-[0.3em] animate-pulse">DECRYPTING_IDENTITY...</p>
            </div>
        );
    }

    if (!viewedUser) return <div className="text-center mt-20 font-code text-muted">ERROR: IDENTITY_NOT_FOUND</div>;

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-background text-foreground pb-20 theme-transition-all overflow-x-hidden perspective-1000">
            
            {/* OVERLAYS TACTIQUES */}
            <div className="bg-noise fixed inset-0 pointer-events-none opacity-[0.03] z-behind" />
            <div className="bg-scanlines fixed inset-0 pointer-events-none z-overlay opacity-[0.02]" />
            
            {/* BANNIÈRE 3D-LIFT */}
            <div className="h-72 tablet:h-[30rem] bg-card relative overflow-hidden">
                <div className="absolute inset-0 bg-manga-grid opacity-20" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-primary/5 z-10" />
                
                {/* Éléments de déco flottants */}
                <div className="absolute top-20 left-10 opacity-20 animate-float-3d"><Hexagon size={120} className="text-primary" /></div>
                <div className="absolute bottom-20 right-20 opacity-10 animate-spin-slow"><Cpu size={200} className="text-secondary" /></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 tablet:px-8 -mt-40 tablet:-mt-56 relative z-20">
                <div className="flex flex-col laptop:flex-row items-center laptop:items-end gap-10 mb-16">
                    
                    {/* AVATAR AVEC PROFONDEUR 3D */}
                    <div className="perspective-1000 group">
                        <div className="card-3d transform-3d w-56 h-56 tablet:w-72 tablet:h-72 rounded-[3.5rem] p-2 bg-gradient-primary shadow-3d relative">
                            <div className="w-full h-full rounded-[3rem] overflow-hidden bg-card relative flex items-center justify-center">
                                {fullImgUrl && (
                                    <img
                                        src={fullImgUrl}
                                        className={`w-full h-full object-cover transition-opacity duration-700 ${avatarStatus === 'success' ? 'opacity-100' : 'opacity-0'}`}
                                        onLoad={() => setAvatarStatus('success')}
                                    />
                                )}
                                {avatarStatus !== 'success' && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-card">
                                        <span className="text-3d text-9xl font-heading font-black text-primary italic leading-none">{initial}</span>
                                    </div>
                                )}
                                {uploading && <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20"><Loader2 className="animate-spin text-primary" size={40} /></div>}
                            </div>

                            {isOwnProfile && (
                                <button onClick={() => fileInputRef.current.click()} className="btn-3d absolute -bottom-2 -right-2 bg-primary text-background p-4 rounded-2xl z-30 border-4 border-background hover:scale-110 transition cursor-pointer">
                                    <Camera size={22} />
                                    <input type="file" ref={fileInputRef} onChange={async (e) => {
                                        const file = e.target.files[0];
                                        if (!file) return;
                                        const formData = new FormData(); formData.append('avatar', file);
                                        setUploading(true);
                                        try {
                                            const res = await api.put('/auth/me/avatar', formData);
                                            setUser({ ...currentUser, avatar_url: res.data.avatar_url });
                                        } catch (err) { alert("Upload_Failed"); } finally { setUploading(false); }
                                    }} className="hidden" accept="image/*" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* INFOS IDENTITÉ (TEXT-3D) */}
                    <div className="flex-1 pb-6 flex flex-col tablet:flex-row justify-between items-center tablet:items-end w-full gap-8 text-center tablet:text-left transform-3d">
                        <div className="space-y-4 depth-layer-3">
                            <div className="flex items-center justify-center tablet:justify-start gap-3">
                                <span className="w-8 h-[2px] bg-primary animate-shimmer" />
                                <span className="text-[10px] font-code uppercase tracking-[0.5em] text-primary neon-text">Authorized_Access_Only</span>
                            </div>
                            <h1 className="text-6xl tablet:text-8xl laptop:text-9xl font-heading font-black uppercase italic tracking-tighter text-foreground text-3d leading-none">
                                {viewedUser.username}
                            </h1>
                            <div className="flex flex-wrap justify-center tablet:justify-start gap-8 mt-4">
                                <div className="hologram-3d px-6 py-2 rounded-full flex items-center gap-3">
                                    <Users size={16} className="text-primary" />
                                    <span className="text-xs font-black uppercase tracking-widest">{stats.friends} Nodes</span>
                                </div>
                                <div className="hologram-3d px-6 py-2 rounded-full flex items-center gap-3">
                                    <Box size={16} className="text-secondary" />
                                    <span className="text-xs font-black uppercase tracking-widest">{stats.groups} Sectors</span>
                                </div>
                            </div>
                        </div>

                        {/* BOUTONS D'ACTION (BTN-NEON / BTN-3D) */}
                        <div className="flex gap-4 depth-layer-2">
                            {isOwnProfile ? (
                                <button onClick={() => setIsEditOpen(true)} className="btn-neon px-10 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-3">
                                    <Edit2 size={16} /> Update_Core_Data
                                </button>
                            ) : (
                                <>
                                    <Link to={`/chat/${viewedUser.id}`} className="backdrop-glass border-2 border-primary/20 hover:border-primary px-8 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition flex items-center gap-3">
                                        <MessageCircle size={18} /> Direct_Link
                                    </Link>
                                    <button 
                                        onClick={() => api.post(`/friends/request/${viewedUser.id}`).then(() => setFriendStatus('pending'))} 
                                        className={`btn-3d px-10 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-3 ${friendStatus === 'pending' ? 'bg-success text-background' : 'bg-primary text-background'}`}
                                    >
                                        {friendStatus === 'friend' ? <UserCheck size={18}/> : <UserPlus size={18}/>}
                                        {friendStatus === 'friend' ? 'Linked' : 'Establish_Link'}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* DASHBOARD TACTIQUE */}
                <div className="grid grid-cols-1 laptop:grid-cols-12 gap-10">
                    
                    {/* SIDEBAR (GLASS-HEAVY & DEPTH LAYERS) */}
                    <div className="laptop:col-span-4 space-y-10">
                        <div className="card-3d bg-card/60 backdrop-heavy border-2 border-border p-10 rounded-[3rem] relative overflow-hidden transform-3d group">
                            <div className="absolute -top-10 -right-10 opacity-5 group-hover:opacity-20 transition-all duration-700">
                                <Activity size={200} className="text-primary" />
                            </div>
                            <h3 className="flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.4em] text-primary mb-8 italic depth-layer-2">
                                <ShieldCheck size={20} className="animate-pulse-neon" /> Bio_Encryption
                            </h3>
                            <p className="text-xl leading-relaxed italic text-foreground/90 font-medium depth-layer-1">
                                {viewedUser.bio ? `"${viewedUser.bio}"` : "Entry_Not_Found: User has not initialized biography log."}
                            </p>
                            <div className="mt-10 pt-10 border-t border-primary/10 space-y-5 depth-layer-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-muted">Home_Sector</span>
                                    <span className="text-sm font-heading italic text-primary">{viewedUser.origin || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-muted">Neural_Sync</span>
                                    <span className="text-sm font-heading italic text-success">Optimized</span>
                                </div>
                            </div>
                        </div>

                        {/* INTERESTS MATRIX (MANA HALFTONES) */}
                        <div className="bg-card/40 backdrop-glass border-2 border-border p-10 rounded-[3rem] relative overflow-hidden transform-3d">
                            <div className="absolute inset-0 bg-manga-grid opacity-10" />
                            <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-secondary mb-10 flex items-center gap-3 italic">
                                <Cpu size={20} className="animate-spin-slow" /> Cognitive_Affinity
                            </h3>
                            <div className="space-y-10 relative z-10">
                                {['animes', 'mangas', 'games'].map(cat => (
                                    <div key={cat} className="space-y-5">
                                        <p className="text-[10px] font-black uppercase text-muted tracking-[0.3em] flex items-center gap-3">
                                            {cat === 'animes' && <Tv size={16} className="text-primary" />}
                                            {cat === 'games' && <Gamepad2 size={16} className="text-secondary" />}
                                            {cat === 'mangas' && <Bookmark size={16} className="text-accent" />}
                                            {cat}_Database
                                        </p>
                                        <div className="flex flex-wrap gap-3">
                                            {viewedUser.interests?.[cat]?.length > 0 ? (
                                                viewedUser.interests[cat].map(t => (
                                                    <span key={t} className="bg-background/80 border border-border px-5 py-2 rounded-2xl text-[10px] font-black text-foreground hover:border-primary hover:text-primary transition-all cursor-default italic uppercase tracking-tighter">
                                                        {t}
                                                    </span>
                                                ))
                                            ) : <span className="text-[10px] italic text-muted font-code tracking-widest">Null_Ptr</span>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* TRANSMISSIONS (POST FEED) */}
                    <div className="laptop:col-span-8 space-y-10">
                        <div className="flex items-center gap-6 border-b-2 border-border/30 pb-6 mb-4">
                            <div className="w-3 h-3 bg-primary rounded-full animate-pulse-neon" />
                            <h2 className="text-2xl font-heading font-black uppercase italic tracking-tighter text-foreground">
                                Broadcast_Log <span className="text-primary opacity-50 ml-2">[{posts.length}]</span>
                            </h2>
                            <div className="ml-auto flex gap-2">
                                <div className="w-10 h-1 bg-border rounded-full" />
                                <div className="w-20 h-1 bg-primary rounded-full animate-shimmer" />
                            </div>
                        </div>

                        <div className="space-y-10">
                            {posts.length > 0 ? (
                                posts.map(p => (
                                    <motion.div key={p.id} className="card-3d">
                                        <PostCard post={p} />
                                    </motion.div>
                                ))
                            ) : (
                                <div className="py-32 text-center border-4 border-dashed border-border rounded-[4rem] bg-card/5 perspective-500">
                                    <ZapOff size={60} className="mx-auto text-muted mb-6 opacity-10 animate-float-3d" />
                                    <p className="text-xs font-code uppercase tracking-[0.5em] text-muted animate-pulse">Silence_In_The_Void</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL (Hérite du style global via Context) */}
            {isOwnProfile && (
                <EditProfileModal 
                    isOpen={isEditOpen} 
                    onClose={() => setIsEditOpen(false)} 
                    user={currentUser} 
                    onUpdate={(d) => {setUser({...currentUser, ...d}); setViewedUser({...viewedUser, ...d});}} 
                />
            )}
        </motion.div>
    );
}