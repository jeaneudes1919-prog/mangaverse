import { useEffect, useState, useContext, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import CreatePost from '../components/CreatePost';
import { 
    Shield, Info, Loader2, Lock, Terminal, 
    Activity, Radio, MapPin, Crown, Zap, Settings, 
    CheckCircle, XCircle, AlertTriangle, UserMinus, 
    ChevronUp, ChevronDown, ToggleLeft, ToggleRight,
    Hexagon, Cpu, Target, Boxes
} from 'lucide-react';

const API_URL = "http://localhost:5000";

// --- ANIMATIONS 3D EXPLOSIVES ---
const pageVariants = {
    initial: { opacity: 0, rotateX: 10 },
    animate: { opacity: 1, rotateX: 0, transition: { staggerChildren: 0.1 } }
};

const card3DVariants = {
    initial: { y: 40, opacity: 0, rotateY: -15, scale: 0.9 },
    animate: { 
        y: 0, 
        opacity: 1, 
        rotateY: 0, 
        scale: 1, 
        transition: { type: "spring", stiffness: 100, damping: 12 } 
    }
};

export default function GroupDetail() {
    const { id } = useParams();
    const { user, loading: authLoading } = useContext(AuthContext);
    
    const [group, setGroup] = useState(null);
    const [posts, setPosts] = useState([]);
    const [members, setMembers] = useState([]);
    const [isMember, setIsMember] = useState(false);
    const [dataLoading, setDataLoading] = useState(true);
    const [pendingPosts, setPendingPosts] = useState([]);

    // --- LOGIQUE FONCTIONNELLE (INTACTE) ---
    const fetchGroupData = async () => {
        try {
            setDataLoading(true);
            const [groupRes, postsRes, membersRes] = await Promise.all([
                api.get(`/groups/${id}`),
                api.get(`/posts/group/${id}`), 
                api.get(`/groups/${id}/members`)
            ]);
            setGroup(groupRes.data);
            setMembers(membersRes.data);
            const allPosts = postsRes.data;
            setPosts(allPosts.filter(p => p.status !== 'pending'));
            setPendingPosts(allPosts.filter(p => p.status === 'pending'));
            setIsMember(membersRes.data.some(m => m.user_id === user.id));
        } catch (err) { console.error("Sector_Sync_Error"); } 
        finally { setDataLoading(false); }
    };

    useEffect(() => { if (!authLoading && user) fetchGroupData(); }, [id, user, authLoading]);

    const currentUserRole = useMemo(() => members.find(m => m.user_id === user?.id)?.role || 'Guest', [members, user]);
    const isAdmin = currentUserRole === 'Admin';
    const isMonitor = currentUserRole === 'Moniteur';
    const canModerate = isAdmin || isMonitor;

    // --- ACTIONS (FONCTIONNELLES) ---
    const handlePromote = async (memberId, currentRole) => {
        const newRole = currentRole === 'Member' ? 'Moniteur' : 'Admin';
        try {
            await api.put(`/groups/${id}/members/${memberId}`, { role: newRole });
            setMembers(members.map(m => m.user_id === memberId ? { ...m, role: newRole } : m));
        } catch (err) { alert("Promotion Failed"); }
    };

    const handleDemote = async (memberId, currentRole) => {
        const newRole = currentRole === 'Admin' ? 'Moniteur' : 'Member';
        try {
            await api.put(`/groups/${id}/members/${memberId}`, { role: newRole });
            setMembers(members.map(m => m.user_id === memberId ? { ...m, role: newRole } : m));
        } catch (err) { alert("Demotion Failed"); }
    };

    const handleKick = async (memberId) => {
        if (!window.confirm("Confirm ejection?")) return;
        try {
            await api.delete(`/groups/${id}/members/${memberId}`);
            setMembers(members.filter(m => m.user_id !== memberId));
        } catch (err) { alert("Ejection Failed"); }
    };

    const handleApprovePost = async (postId) => {
        try {
            await api.put(`/groups/${id}/posts/${postId}/approve`);
            const postToMove = pendingPosts.find(p => p.id === postId);
            setPendingPosts(pendingPosts.filter(p => p.id !== postId));
            setPosts([postToMove, ...posts]);
        } catch (err) { alert("Approval Error"); }
    };

    const toggleModeration = async () => {
        try {
            const newVal = !group.requires_approval;
            await api.put(`/groups/${id}`, { requires_approval: newVal });
            setGroup({ ...group, requires_approval: newVal });
        } catch (err) { alert("Update Failed"); }
    };

    // --- AVATAR 3D ---
    const MemberAvatar = ({ member }) => {
        const avatarUrl = useMemo(() => {
            if (!member.avatar_url || member.avatar_url === "null") return null;
            if (member.avatar_url.startsWith('http')) return member.avatar_url;
            return `${API_URL}${member.avatar_url.startsWith('/') ? '' : '/'}${member.avatar_url}`;
        }, [member.avatar_url]);

        return (
            <div className="w-12 h-12 rounded-xl bg-card border-2 border-primary/20 overflow-hidden relative transform-3d depth-layer-2 shadow-neon-sm group-hover:border-primary transition-all">
                {avatarUrl ? (
                    <img src={avatarUrl} className="w-full h-full object-cover" alt="" />
                ) : (
                    <div className="absolute inset-0 bg-gradient-primary flex items-center justify-center font-black text-background italic">
                        {member.username.charAt(0)}
                    </div>
                )}
            </div>
        );
    };

    if (authLoading || (dataLoading && !group)) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-background">
                <div className="spinner-3d mb-6"><Cpu className="text-primary animate-spin-slow" size={60} /></div>
                <p className="font-heading italic text-primary tracking-[0.4em] animate-pulse">SYNCING_SECTOR_DATA...</p>
            </div>
        );
    }

    return (
        <motion.div initial="initial" animate="animate" variants={pageVariants} className="min-h-screen bg-background text-foreground pb-20 perspective-1500 overflow-x-hidden relative theme-transition-all">
            
            {/* OVERLAYS TACTIQUES */}
            <div className="bg-noise fixed inset-0 pointer-events-none opacity-[0.03] z-behind" />
            <div className="bg-scanlines fixed inset-0 pointer-events-none z-overlay opacity-[0.02]" />
            <div className="bg-manga-grid fixed inset-0 pointer-events-none opacity-10" />

            <div className="max-w-7xl mx-auto px-4 tablet:px-8 py-8 relative z-10">
                
                {/* --- BANNIÈRE 3D MAJESTUEUSE --- */}
                <motion.div variants={card3DVariants} className="card-3d transform-3d h-80 tablet:h-[30rem] w-full rounded-[3.5rem] relative overflow-hidden shadow-3d mb-16 group">
                    <img 
                        src={group.cover_url?.startsWith('http') ? group.cover_url : `${API_URL}${group.cover_url}`}
                        className="w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-1000" 
                        alt="" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-primary/10" />
                    
                    {/* Éléments flottants derrière le texte */}
                    <div className="absolute top-10 right-20 opacity-20 animate-float-3d"><Boxes size={150} className="text-primary" /></div>

                    <div className="absolute bottom-10 left-10 tablet:bottom-16 tablet:left-16 max-w-2xl transform-3d depth-layer-5">
                        <div className="flex items-center gap-4 mb-6">
                            <span className="hologram-3d px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                                <Terminal size={14} /> Sector: {group.category}
                            </span>
                            {group.requires_approval && (
                                <span className="bg-warning/20 border border-warning/40 text-warning text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest flex items-center gap-2 shadow-neon-sm animate-pulse-neon">
                                    <Shield size={14} /> SECURE_LINK_ACTIVE
                                </span>
                            )}
                        </div>
                        <h1 className="text-6xl tablet:text-8xl font-heading font-black italic text-foreground uppercase tracking-tighter leading-none text-3d mb-4">
                            {group.name}
                        </h1>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 laptop:grid-cols-12 gap-10">
                    
                    {/* --- FLUX CENTRAL (8/12) --- */}
                    <main className="laptop:col-span-8 space-y-10">
                        
                        {isMember ? (
                            <motion.div variants={card3DVariants} className="card-3d bg-card/60 backdrop-heavy border-2 border-border p-1 rounded-[3rem] shadow-3d relative">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-primary animate-shimmer" />
                                <CreatePost 
                                    onPostCreated={(newPostData) => {
                                        const enrichedPost = { ...newPostData, username: user.username, avatar_url: user.avatar_url, likes_count: 0, comments_count: 0, has_liked: false };
                                        if (group.requires_approval && !canModerate) {
                                            alert("Transmission sent to interceptors for validation.");
                                        } else {
                                            setPosts([enrichedPost, ...posts]);
                                        }
                                    }} 
                                    groupId={id} 
                                />
                            </motion.div>
                        ) : (
                            <div className="card-3d bg-card/40 backdrop-heavy p-16 rounded-[3rem] border-2 border-border text-center transform-3d">
                                <Lock className="mx-auto text-primary mb-6 animate-float-3d" size={48} />
                                <h3 className="text-3xl font-heading font-black uppercase italic mb-4">Access_Denied</h3>
                                <p className="text-muted font-code text-sm uppercase mb-8 tracking-widest">Initialization of sector link required</p>
                                <button className="btn-neon px-12 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs">Establish_Connection</button>
                            </div>
                        )}

                        {/* MODÉRATION STYLE TERMINAL */}
                        {canModerate && pendingPosts.length > 0 && (
                            <div className="card-3d bg-danger/5 border-2 border-danger/30 p-8 rounded-[3rem] transform-3d">
                                <h3 className="text-danger text-xs font-black uppercase tracking-[0.4em] mb-6 flex items-center gap-3">
                                    <AlertTriangle size={20} className="animate-glitch" /> INTERCEPTED_TRANS_LOGS ({pendingPosts.length})
                                </h3>
                                <div className="space-y-4">
                                    {pendingPosts.map(p => (
                                        <div key={p.id} className="hologram-3d bg-background/50 p-6 rounded-2xl border border-danger/20 flex justify-between items-center group">
                                            <div>
                                                <p className="font-bold text-foreground mb-1">"{p.content}"</p>
                                                <p className="text-[10px] text-muted uppercase font-black tracking-widest">Source_ID: {p.username || "Anon"}</p>
                                            </div>
                                            <div className="flex gap-3">
                                                <button onClick={() => handleApprovePost(p.id)} className="btn-3d p-3 bg-success text-background rounded-xl hover:scale-110"><CheckCircle size={18}/></button>
                                                <button onClick={() => handleRejectPost(p.id)} className="btn-3d p-3 bg-danger text-background rounded-xl hover:scale-110"><XCircle size={18}/></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* FLUX DE POSTS */}
                        <div className="space-y-10">
                            <AnimatePresence mode="popLayout">
                                {posts.length > 0 ? (
                                    posts.map((post) => (
                                        <motion.div key={post.id} variants={card3DVariants} layout className="card-3d">
                                            <PostCard 
                                                post={post} 
                                                onPostDeleted={(pid) => setPosts(prev => prev.filter(p => p.id !== pid))}
                                                canDelete={canModerate || post.user_id === user.id}
                                            /> 
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="py-32 text-center border-4 border-dashed border-border rounded-[4rem] bg-card/5 perspective-1000">
                                        <Zap size={60} className="mx-auto text-muted mb-6 opacity-10 animate-float-3d" />
                                        <p className="font-heading italic text-muted text-sm tracking-widest uppercase">No_Active_Signals_In_This_Sector</p>
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>
                    </main>

                    {/* --- SIDEBAR TACTIQUE (4/12) --- */}
                    <aside className="laptop:col-span-4 space-y-8">
                        
                        {/* WIDGET CONFIGURATION */}
                        {isAdmin && (
                            <div className="card-3d bg-card/60 backdrop-heavy p-8 rounded-[3rem] border-2 border-primary/20 shadow-neon transform-3d group">
                                <h3 className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.4em] text-primary mb-8 italic">
                                    <Settings size={18} className="animate-spin-slow" /> PROTOCOL_MGMT
                                </h3>
                                <div className="flex items-center justify-between p-4 bg-background/50 rounded-2xl border border-border group-hover:border-primary/50 transition-colors">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-muted">Secure_Link_Enforcement</span>
                                    <button onClick={toggleModeration} className={`transition-all ${group.requires_approval ? 'text-primary' : 'text-muted'}`}>
                                        {group.requires_approval ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* HIÉRARCHIE DU SECTEUR */}
                        <div className="card-3d bg-card/40 backdrop-glass p-10 rounded-[3.5rem] border-2 border-border shadow-3d relative overflow-hidden transform-3d">
                            <div className="absolute inset-0 bg-manga-grid opacity-10" />
                            <h3 className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.4em] text-secondary mb-10 italic relative z-10">
                                <Target size={20} className="animate-pulse-neon" /> COMMAND_HIERARCHY
                            </h3>
                            <div className="space-y-4 relative z-10">
                                {members.map((member) => (
                                    <div key={member.user_id} className="group relative p-3 rounded-2xl hover:bg-primary/10 transition-all border border-transparent hover:border-primary/20 transform-3d">
                                        <Link to={`/profile/${member.user_id}`} className="flex items-center gap-5">
                                            <MemberAvatar member={member} />
                                            <div className="overflow-hidden depth-layer-2">
                                                <p className="text-sm font-black text-foreground truncate font-heading uppercase italic tracking-tighter">
                                                    {member.username}
                                                </p>
                                                <p className={`text-[9px] font-code uppercase tracking-[0.2em] flex items-center gap-2 ${
                                                    member.role === 'Admin' ? 'text-danger' : 
                                                    member.role === 'Moniteur' ? 'text-warning' : 'text-muted'
                                                }`}>
                                                    {member.role === 'Admin' && <Crown size={10} className="animate-pulse" />}
                                                    {member.role === 'Moniteur' && <Shield size={10} />}
                                                    {member.role}
                                                </p>
                                            </div>
                                        </Link>

                                        {/* ACTIONS ADMIN RAPIDES */}
                                        {isAdmin && member.user_id !== user.id && (
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                                <button onClick={() => handlePromote(member.user_id, member.role)} title="Promote" className="p-2 bg-success/20 text-success rounded-xl hover:bg-success hover:text-background transition"><ChevronUp size={14} /></button>
                                                <button onClick={() => handleKick(member.user_id)} title="Eject" className="p-2 bg-danger/20 text-danger rounded-xl hover:bg-danger hover:text-background transition"><UserMinus size={14} /></button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </motion.div>
    );
}