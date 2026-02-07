import { useContext, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Home, Compass, Users, ShoppingCart, Tv, Shield, 
    User, LayoutDashboard, LogOut, Gamepad2, Loader2, 
    Terminal, Zap, Activity, ChevronRight, Lock
} from 'lucide-react';


export default function Navbar() {
    const { character, loading, logout, user } = useContext(AuthContext);
    const location = useLocation();
    
    // Détection ultra-sensible : On cherche n'importe quelle trace de personnage
    const isGamer = useMemo(() => {
        if (!character) return false;
        
        // On vérifie tous les noms de propriétés possibles que ton backend pourrait envoyer
        return !!(
            character.id || 
            character.character_name || 
            character.name || 
            character.lineage
        );
    }, [character]);

    // Ce log va te confirmer quand le "null" devient enfin un "Object"
    console.log("📡 [Navbar Sync] Status:", isGamer ? "ÉVEILLÉ" : "DORMANT", "| Data:", character);

    if (loading) return null; // Ne rien afficher pendant le chargement initial
    const NavLink = ({ path, icon, label }) => {
        const isActive = location.pathname === path || (location.pathname.startsWith(path) && path !== '/');
        
        return (
            <Link 
                to={path} 
                className={`relative flex items-center gap-4 p-3 rounded-xl transition-all duration-300 group overflow-hidden shrink-0 ${
                    isActive 
                    ? 'bg-primary/10 text-primary border border-primary/20 shadow-neon-sm' 
                    : 'text-muted hover:text-foreground hover:bg-white/5 border border-transparent'
                }`}
            >
                {isActive && (
                    <motion.div 
                        layoutId="activeTab"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full shadow-neon" 
                    />
                )}
                <span className={`relative z-10 ${isActive ? "animate-pulse-neon" : "group-hover:scale-110 transition-transform"}`}>
                    {icon}
                </span>
                <span className={`hidden lg:inline font-bold text-[11px] uppercase tracking-widest relative z-10 ${isActive ? 'font-black' : 'font-medium'}`}>
                    {label}
                </span>
            </Link>
        );
    };

    if (loading) return (
        <nav className="fixed bottom-0 lg:top-0 lg:left-0 lg:h-screen w-full lg:w-72 bg-card border-t lg:border-r border-border p-6 z-50 flex items-center justify-center">
            <Loader2 className="animate-spin text-primary" size={24} />
        </nav>
    );

    return (
        <nav className="fixed bottom-0 lg:top-0 lg:left-0 lg:h-screen w-full lg:w-72 bg-card/95 backdrop-heavy border-t lg:border-t-0 lg:border-r border-border p-2 lg:p-6 z-[90] flex lg:flex-col shadow-2xl transition-all duration-500">
            
            {/* HEADER (Desktop Only) */}
            <div className="hidden lg:block mb-10 px-2 pt-2">
                <div className="flex items-center gap-3 mb-1">
                    <Terminal size={22} className="text-primary" />
                    <h1 className="text-2xl font-heading font-black italic text-foreground uppercase tracking-tighter">
                        Manga<span className="text-primary text-shadow-neon">Verse</span>
                    </h1>
                </div>
                <div className="flex items-center gap-2 px-1">
                    <div className="h-1 w-1 rounded-full bg-success animate-ping" />
                    <p className="text-[8px] font-code text-muted/60 uppercase tracking-[0.3em]">Script_Engine_Active</p>
                </div>
            </div>

            {/* CONTENEUR DES LIENS SCROLLABLE */}
            <div className="flex lg:flex-col w-full gap-2 lg:gap-4 overflow-x-auto lg:overflow-y-auto no-scrollbar items-center lg:items-stretch justify-start px-2 lg:px-0">
                
                {/* 1. SECTION SOCIALE (Toujours visible) */}
                <div className="flex lg:flex-col gap-2 lg:gap-1">
                    <p className="hidden lg:flex text-[9px] text-muted/40 px-3 uppercase font-black mb-2 tracking-[0.2em] items-center gap-2 italic">
                        <Activity size={10} /> Public_Grid
                    </p>
                    <NavLink path="/feed" icon={<Home size={20} />} label="Flux" />
                    <NavLink path="/groups" icon={<Compass size={20} />} label="Secteurs" />
                    <NavLink path="/friends" icon={<Users size={20} />} label="Alliances" />
                </div>

                <div className="hidden lg:block w-full h-px bg-gradient-to-r from-transparent via-border to-transparent my-2 opacity-50" />

                {/* 2. SECTION JEU (Apparition Dynamique) */}
                <AnimatePresence mode="wait">
                    {isGamer ? (
                        <motion.div 
                            key="gamer-menu"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex lg:flex-col gap-2 lg:gap-1"
                        >
                            <p className="hidden lg:flex text-primary/70 text-[9px] px-3 uppercase font-black mb-2 tracking-[0.2em] items-center gap-2 italic">
                                <Zap size={10} className="animate-pulse" /> Combat_Units_Unlocked
                            </p>
                            {/* TOUS LES LIENS DU JEU SONT ICI */}
                            <NavLink path="/dashboard" icon={<LayoutDashboard size={20} />} label="Terminal" />
                            <NavLink path="/streaming" icon={<Tv size={20} />} label="Directs" />
                            <NavLink path="/market" icon={<ShoppingCart size={20} />} label="Bazar" />
                            <NavLink path="/clan" icon={<Shield size={20} />} label="Clan" />
                        </motion.div>
                    ) : (
                        <motion.div 
                            key="awaken-prompt"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="flex lg:flex-col gap-2 lg:gap-0 lg:mt-2"
                        >
                            {/* Bouton S'éveiller (Mobile) */}
                            <div className="lg:hidden">
                                <NavLink path="/awaken" icon={<Gamepad2 size={20} className="text-primary animate-pulse" />} label="S'Éveiller" />
                            </div>

                            {/* Carte S'éveiller (Desktop) */}
                            <Link 
                                to="/awaken"
                                className="hidden lg:flex flex-col items-center p-6 bg-primary/5 rounded-[2.5rem] border-2 border-dashed border-primary/20 hover:border-primary/50 transition-all group relative overflow-hidden text-center cursor-pointer"
                            >
                                <div className="absolute inset-0 bg-manga-grid opacity-10" />
                                <Lock size={16} className="text-muted mb-3 opacity-30 group-hover:rotate-12 transition-transform" />
                                <span className="text-[10px] font-black uppercase text-primary tracking-widest mb-1">Statut: Dormant</span>
                                <span className="text-[8px] font-code text-muted/60 uppercase">Initialiser_L_Eveil</span>
                                <ChevronRight size={14} className="mt-4 text-primary animate-bounce-sideways" />
                            </Link>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            
            {/* FOOTER */}
            <div className="mt-auto lg:border-t border-border pt-0 lg:pt-6 flex lg:flex-col items-center gap-2">
                {user && (
                    <div className="lg:hidden">
                         <NavLink path={`/profile/${user.id}`} icon={<User size={20} />} label="Moi" />
                    </div>
                )}
                <button 
                    onClick={logout}
                    className="flex items-center justify-center lg:justify-start gap-4 p-3 lg:p-4 rounded-xl text-muted/60 hover:text-danger hover:bg-danger/10 w-auto lg:w-full transition-all group"
                >
                    <LogOut size={18} /> 
                    <span className="hidden lg:inline font-bold text-[10px] uppercase tracking-widest">Disconnect</span>
                </button>
            </div>
        </nav>
    );
}