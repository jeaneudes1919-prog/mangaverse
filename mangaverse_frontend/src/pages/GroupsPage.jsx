import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import GroupCard from '../components/GroupCard';
import CreateGroupModal from '../components/CreateGroupModal';
import { 
    Plus, Search, Loader2, ZapOff, Terminal, 
    Layers, Hash, Filter, Radar, Globe, Cpu, ChevronRight
} from 'lucide-react';

const CATEGORIES = ['Tout', 'Manga', 'Anime', 'Jeux Vidéo', 'RolePlay', 'Discussion', 'Autre'];
const API_URL = "http://localhost:5000";

// --- ANIMATIONS D'ENTRÉE TACTIQUES ---
const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const itemVariants = {
    hidden: { y: 40, opacity: 0, rotateX: -15 },
    show: { 
        y: 0, 
        opacity: 1, 
        rotateX: 0,
        transition: { type: "spring", stiffness: 100, damping: 12 }
    }
};

export default function GroupsPage() {
    const [groups, setGroups] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Tout');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    
    const navigate = useNavigate();

    // --- LOGIQUE FONCTIONNELLE (INTACTE) ---
    const fetchGroups = async () => {
        try {
            const res = await api.get('/groups');
            setGroups(res.data);
        } catch (err) { console.error("Network_Sync_Error"); } 
        finally { setLoading(false); }
    };

    useEffect(() => { fetchGroups(); }, []);

    const handleJoin = async (groupId) => {
        try {
            await api.post(`/groups/${groupId}/join`);
            fetchGroups(); 
        } catch (err) { alert(err.response?.data?.message || "Join_Protocol_Failed"); }
    };

    const processedGroups = useMemo(() => {
        return groups
            .filter(g => {
                const matchesSearch = g.name.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesCategory = selectedCategory === 'Tout' || g.category === selectedCategory;
                return matchesSearch && matchesCategory;
            })
            .map(g => {
                let fixedImageUrl = null;
                if (g.image_url) {
                    fixedImageUrl = g.image_url.startsWith('http') 
                        ? g.image_url 
                        : `${API_URL}${g.image_url.startsWith('/') ? '' : '/'}${g.image_url}`;
                }
                return { ...g, image_url: fixedImageUrl };
            });
    }, [groups, searchTerm, selectedCategory]);

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-background">
            <div className="spinner-3d mb-6"><Cpu className="text-primary animate-spin-slow" size={60} /></div>
            <p className="font-heading italic text-primary tracking-[0.4em] animate-pulse">SCANNING_ACTIVE_SECTORS...</p>
        </div>
    );

    return (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="min-h-screen bg-background text-foreground w-full pb-20 relative overflow-x-hidden perspective-1500 theme-transition-all"
        >
            {/* OVERLAYS DÉCORATIFS */}
            <div className="bg-noise fixed inset-0 pointer-events-none opacity-[0.03] z-behind" />
            <div className="bg-scanlines fixed inset-0 pointer-events-none z-overlay opacity-[0.02]" />
            <div className="bg-manga-grid fixed inset-0 pointer-events-none opacity-10" />

            <div className="max-w-7xl mx-auto px-4 tablet:px-8 py-10 tablet:py-16 relative z-10">

                {/* --- HEADER TACTIQUE (3D LIFT) --- */}
                <div className="flex flex-col laptop:flex-row justify-between items-start laptop:items-end mb-20 gap-10 transform-3d">
                    <motion.div initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="border-l-4 border-primary pl-8 py-2 depth-layer-3">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-[2px] bg-primary animate-shimmer" />
                            <span className="text-[10px] font-code uppercase tracking-[0.5em] text-primary neon-text">Authorized_Sector_Scanner</span>
                        </div>
                        <h1 className="text-5xl tablet:text-8xl font-heading font-black italic tracking-tighter uppercase text-foreground text-3d leading-none">
                            Sector <span className="text-primary">Alliances</span>
                        </h1>
                        <p className="font-code text-[10px] text-muted uppercase tracking-[0.3em] mt-6 flex items-center gap-2">
                            <Globe size={14} className="animate-spin-slow" /> Detect_Nodes_And_Synchronize
                        </p>
                    </motion.div>

                    <div className="flex flex-col tablet:flex-row w-full laptop:w-auto gap-6 depth-layer-2">
                        {/* RECHERCHE RADAR STYLE */}
                        <div className="relative flex-1 laptop:w-96 group">
                            <div className="absolute -inset-1 bg-primary/10 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition" />
                            <div className="relative bg-card/60 backdrop-heavy border-2 border-border group-focus-within:border-primary rounded-2xl flex items-center overflow-hidden transition-all">
                                <div className="pl-5 text-primary animate-pulse">
                                    <Radar size={22} />
                                </div>
                                <input
                                    type="text"
                                    placeholder="SCAN_FREQUENCY..."
                                    className="w-full bg-transparent p-5 text-xs font-black outline-none text-foreground placeholder:text-muted/50 font-code uppercase tracking-widest"
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                <div className="pr-5 opacity-20"><Terminal size={18} /></div>
                            </div>
                        </div>

                        {/* BOUTON INITIALIZE (3D) */}
                        <motion.button
                            whileHover={{ scale: 1.05, translateY: -2 }} whileTap={{ scale: 0.95 }}
                            onClick={() => setIsModalOpen(true)}
                            className="btn-3d bg-primary text-background px-10 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-3"
                        >
                            <Plus size={20} /> Initialize_New_Unit
                        </motion.button>
                    </div>
                </div>

                {/* --- FILTRES HOLOGRAPHIQUES --- */}
                <div className="flex items-center gap-6 mb-12 overflow-x-auto pb-6 no-scrollbar">
                    <div className="flex items-center gap-3 text-primary pr-6 border-r-2 border-primary/10 shrink-0">
                        <Filter size={20} />
                        <span className="text-[11px] font-black uppercase tracking-[0.3em]">Query_Filters</span>
                    </div>
                    <div className="flex gap-4">
                        {CATEGORIES.map((cat, i) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`whitespace-nowrap px-8 py-3 rounded-2xl border-2 font-black uppercase tracking-[0.2em] text-[10px] transition-all transform-3d
                                    ${selectedCategory === cat 
                                        ? 'hologram-3d border-primary text-primary shadow-neon scale-105' 
                                        : 'bg-card/30 border-border text-muted hover:border-primary/40 hover:text-foreground'
                                    }`}
                            >
                                <span className="flex items-center gap-2">
                                    <Hash size={14} className={selectedCategory === cat ? 'text-primary' : 'text-muted'} />
                                    {cat}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* --- GRILLE DE DÉTECTION 3D --- */}
                <motion.div 
                    variants={containerVariants} initial="hidden" animate="show"
                    className="grid grid-cols-1 tablet:grid-cols-2 laptop:grid-cols-3 gap-10 pb-20"
                >
                    <AnimatePresence mode='popLayout'>
                        {processedGroups.length > 0 ? (
                            processedGroups.map(group => (
                                <motion.div 
                                    key={group.id} 
                                    variants={itemVariants}
                                    layout
                                    className="h-full"
                                    onClick={() => navigate(`/groups/${group.id}`)}
                                >
                                    <GroupCard
                                        group={group}
                                        onJoin={(e) => {
                                            e.stopPropagation();
                                            handleJoin(group.id);
                                        }}
                                    />
                                </motion.div>
                            ))
                        ) : (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9, rotateY: 20 }} animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                                className="col-span-full py-32 text-center border-4 border-dashed border-border rounded-[4rem] bg-card/5 backdrop-glass perspective-1000 transform-3d"
                            >
                                <div className="relative inline-block mb-10 depth-layer-3">
                                    <div className="absolute inset-0 bg-danger/20 blur-3xl rounded-full animate-pulse" />
                                    <ZapOff size={80} className="text-muted relative animate-float-3d" />
                                </div>
                                <h3 className="text-3xl font-heading font-black uppercase italic text-foreground mb-4 text-3d">Signal_Interrupted</h3>
                                <p className="text-muted font-code text-xs uppercase tracking-[0.4em] px-10">No matching sectors found in this quadrant. Recalibrate sensors.</p>
                                <button onClick={() => {setSearchTerm(''); setSelectedCategory('Tout')}} className="mt-10 text-primary font-black uppercase text-[10px] tracking-widest border-b-2 border-primary pb-1 hover:opacity-70 transition-opacity">
                                    Reset_Detection_Link
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>

            <CreateGroupModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onGroupCreated={fetchGroups}
                categories={CATEGORIES.filter(c => c !== 'Tout')}
            />
        </motion.div>
    );
}