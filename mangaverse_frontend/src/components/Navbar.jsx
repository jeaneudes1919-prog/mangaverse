import { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
    Home, Compass, Users, ShoppingCart, Tv, Shield, 
    User, LayoutDashboard, LogOut, Gamepad2, Loader2, 
    Terminal, Zap, Activity, ChevronRight
} from 'lucide-react';

export default function Navbar() {
    const { character, user, loading, logout } = useContext(AuthContext);
        
    const location = useLocation();
    
    const isGamer = !loading && character && character.id;

    const NavLink = ({ path, icon, label, isAction = false }) => {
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
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full shadow-neon" />
                )}
                <span className={`relative z-10 ${isActive ? "animate-pulse-neon" : "group-hover:scale-110 transition-transform"}`}>
                    {icon}
                </span>
                <span className={`hidden lg:inline font-bold text-sm uppercase tracking-wider relative z-10 ${isActive ? 'font-black' : 'font-medium'}`}>
                    {label}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            </Link>
        );
    };

    if (loading) return (
        <nav className="fixed bottom-0 lg:top-0 lg:left-0 lg:h-screen w-full lg:w-72 bg-card border-t lg:border-r border-border p-6 z-50 flex items-center justify-center">
            <Loader2 className="animate-spin text-primary" size={24} />
        </nav>
    );

    return (
        <nav className="fixed bottom-0 lg:top-0 lg:left-0 lg:h-screen w-full lg:w-72 bg-card/90 backdrop-heavy border-t lg:border-t-0 lg:border-r border-border p-2 lg:p-6 z-[90] flex lg:flex-col shadow-2xl transition-all duration-500">
            
            {/* HEADER (Desktop Only) */}
            <div className="hidden lg:block mb-10 px-2 pt-2">
                <div className="flex items-center gap-3 mb-1">
                    <Terminal size={24} className="text-primary" />
                    <h1 className="text-2xl font-heading font-black italic text-foreground uppercase tracking-tighter">
                        Manga<span className="text-primary text-shadow-neon">Verse</span>
                    </h1>
                </div>
                <div className="flex items-center gap-2 px-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-success animate-pulse shadow-neon" />
                    <p className="text-[9px] font-code text-muted uppercase tracking-[0.3em]">Neural_Link_Stable</p>
                </div>
            </div>

            {/* CONTENEUR DES LIENS */}
            <div className="flex lg:flex-col w-full gap-2 lg:gap-3 overflow-x-auto lg:overflow-y-auto no-scrollbar items-center lg:items-stretch justify-start px-2 lg:px-0">
                
                {/* SECTION SOCIALE */}
                <div className="flex lg:flex-col gap-2 lg:gap-1">
                    <p className="hidden lg:flex text-[10px] text-muted/50 px-3 uppercase font-black mb-2 tracking-[0.2em] items-center gap-2 italic">
                        <Activity size={10} /> Network_Grid
                    </p>
                    <NavLink path="/feed" icon={<Home size={20} />} label="Flux" />
                    <NavLink path="/groups" icon={<Compass size={20} />} label="Secteurs" />
                    <NavLink path="/friends" icon={<Users size={20} />} label="Alliances" />
                </div>

                <div className="hidden lg:block w-full h-px bg-gradient-to-r from-transparent via-border to-transparent my-4 opacity-50"></div>

                {/* SECTION ARCHÉGYRE (Conditionnelle) */}
                {isGamer ? (
                    <div className="flex lg:flex-col gap-2 lg:gap-1">
                        <p className="hidden lg:flex text-primary/70 text-[10px] px-3 uppercase font-black mb-2 tracking-[0.2em] items-center gap-2 italic">
                            <Zap size={10} /> Combat_Units
                        </p>
                        <NavLink path="/dashboard" icon={<LayoutDashboard size={20} />} label="Terminal" />
                        <NavLink path="/streaming" icon={<Tv size={20} />} label="Directs" />
                        <NavLink path="/market" icon={<ShoppingCart size={20} />} label="Bazar" />
                        <NavLink path="/clan" icon={<Shield size={20} />} label="Clan" />
                    </div>
                ) : (
                    /* BLOC D'ÉVEIL (Visible Partout) */
                    <div className="flex lg:flex-col gap-2 lg:gap-0 lg:mt-4">
                        {/* Version Mobile : simple icône stylée */}
                        <div className="lg:hidden">
                            <NavLink path="/awaken" icon={<Gamepad2 size={20} className="text-primary animate-pulse" />} label="Éveil" />
                        </div>

                        {/* Version Desktop : Carte Tactique complète */}
                        <div className="hidden lg:block p-6 bg-card/40 rounded-[2rem] border-2 border-dashed border-primary/20 group hover:border-primary/50 transition-all relative overflow-hidden">
                            <div className="absolute inset-0 bg-manga-grid opacity-10" />
                            <div className="relative z-10 flex flex-col items-center text-center">
                                <p className="text-[9px] text-muted uppercase font-black mb-3 tracking-[0.3em] italic">Statut: Dormant</p>
                                <Link 
                                    to="/awaken" 
                                    className="btn-3d w-full flex items-center justify-center gap-2 bg-primary text-background py-3 rounded-xl font-black text-[10px] uppercase hover:scale-105 active:scale-95 shadow-neon-sm"
                                >
                                    <Gamepad2 size={16} /> S'Éveiller
                                </Link>
                                <p className="mt-4 text-[8px] text-muted/40 uppercase font-code">Neural_Sync_Required</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            {/* FOOTER (Profil & Déconnexion) */}
            <div className="mt-auto lg:border-t border-border pt-0 lg:pt-6 flex lg:flex-col items-center gap-2">
                {user && (
                    <div className="lg:hidden">
                         <NavLink path={`/profile/${user.id}`} icon={<User size={20} />} label="Moi" />
                    </div>
                )}
                
                <button 
                    onClick={logout}
                    className="flex items-center justify-center lg:justify-start gap-4 p-3 lg:p-4 rounded-xl text-muted hover:text-danger hover:bg-danger/10 border border-transparent hover:border-danger/20 w-auto lg:w-full transition-all group"
                >
                    <LogOut className="group-hover:-translate-x-1 transition-transform" size={20} /> 
                    <span className="hidden lg:inline font-bold text-sm uppercase tracking-widest">Off-Link</span>
                </button>
            </div>
        </nav>
    );
}