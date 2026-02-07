import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ShieldCheck, Zap, Cpu, Activity } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { setUser, setCharacter } = useContext(AuthContext);
    const navigate = useNavigate();

    // Récupération du thème au montage pour l'ambiance
    useEffect(() => {
        const savedTheme = localStorage.getItem('mangaverse_theme') || 'neon-darkmatter';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/login', { email, password });
            localStorage.setItem('mangaverse_token', res.data.token);
            setUser(res.data.user);
            setCharacter(res.data.character || null);

            res.data.character ? navigate('/dashboard') : navigate('/feed');
        } catch (err) {
            alert("Accès refusé. Signal corrompu ou identifiants invalides.");
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 overflow-hidden relative w-full perspective-1500 theme-transition-all">
            
            {/* --- ÉLÉMENTS DE DÉCOR TACTIQUES --- */}
            <div className="bg-noise fixed inset-0 pointer-events-none opacity-[0.03]" />
            <div className="bg-scanlines fixed inset-0 pointer-events-none opacity-[0.05]" />
            <div className="bg-manga-grid fixed inset-0 pointer-events-none opacity-10" />
            
            {/* Orbes de mana flottants */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full animate-pulse-neon" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[100px] rounded-full" />

            <motion.div 
                initial={{ opacity: 0, y: 40, rotateX: 15 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                className="z-10 w-full max-w-md transform-3d"
            >
                {/* --- LE TERMINAL DE CONNEXION --- */}
                <form 
                    onSubmit={handleLogin} 
                    className="card-3d bg-card/60 backdrop-heavy p-8 lg:p-12 rounded-[3rem] border-2 border-primary/20 shadow-3d relative overflow-hidden group"
                >
                    {/* Overlay de scan au survol */}
                    <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                    {/* HEADER DU LOGIN */}
                    <div className="text-center mb-12 transform-3d depth-layer-3">
                        <div className="flex justify-center mb-4">
                            <div className="p-4 bg-primary/10 rounded-2xl border border-primary/30 animate-float-3d">
                                <Cpu className="text-primary animate-pulse-neon" size={32} />
                            </div>
                        </div>
                        <h1 className="text-5xl font-heading font-black text-foreground italic tracking-tighter uppercase text-3d leading-none">
                            Manga<span className="text-primary">Verse</span>
                        </h1>
                        <div className="flex items-center justify-center gap-3 mt-4 opacity-60">
                            <div className="w-8 h-[1px] bg-primary" />
                            <p className="font-code text-[10px] uppercase tracking-[0.4em] text-primary">Initialize_Sequence</p>
                            <div className="w-8 h-[1px] bg-primary" />
                        </div>
                    </div>

                    {/* CHAMPS D'ENTRÉE */}
                    <div className="space-y-6 transform-3d depth-layer-2">
                        <div className="group/input relative">
                            <input 
                                type="email" placeholder="NEURAL_EMAIL" required
                                className="w-full p-5 bg-background/50 border-2 border-border rounded-2xl focus:border-primary outline-none transition-all font-code text-xs uppercase tracking-widest placeholder:text-muted/30 focus:shadow-neon-sm"
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <Terminal size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-muted group-focus-within/input:text-primary transition-colors" />
                        </div>
                        
                        <div className="group/input relative">
                            <input 
                                type="password" placeholder="ACCESS_CODE" required
                                className="w-full p-5 bg-background/50 border-2 border-border rounded-2xl focus:border-primary outline-none transition-all font-code text-xs uppercase tracking-widest placeholder:text-muted/30 focus:shadow-neon-sm"
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <ShieldCheck size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-muted group-focus-within/input:text-primary transition-colors" />
                        </div>
                    </div>

                    {/* BOUTON D'ACTION D'ÉVEIL */}
                    <button className="btn-3d w-full mt-10 bg-primary text-background font-black py-5 rounded-2xl transition-all uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-3 shadow-neon group/btn transform-3d depth-layer-4 active:scale-95">
                        <Zap size={18} className="group-hover/btn:animate-pulse-neon" /> 
                        S'Éveiller
                    </button>

                    {/* FOOTER : INSCRIPTION */}
                    <div className="mt-10 text-center transform-3d depth-layer-1">
                        <p className="text-muted font-code text-[10px] uppercase tracking-widest">
                            No_Profile_Detected? 
                            <Link to="/register" className="ml-2 text-foreground font-black hover:text-primary underline decoration-primary/30 transition-all italic">
                                Create_Identity
                            </Link>
                        </p>
                    </div>

                    {/* Décoration d'angle système */}
                    <div className="absolute bottom-4 right-4 opacity-20 group-hover:opacity-100 transition-opacity">
                        <Activity size={40} className="text-primary stroke-[1px]" />
                    </div>
                </form>

                {/* Micro-infos sous le formulaire */}
                <div className="mt-8 flex justify-between px-6 font-code text-[9px] text-muted/40 uppercase tracking-[0.5em]">
                    <span>Secure_Layer_v4.2</span>
                    <span className="animate-pulse">Awaiting_Handshake...</span>
                </div>
            </motion.div>
        </div>
    );
}