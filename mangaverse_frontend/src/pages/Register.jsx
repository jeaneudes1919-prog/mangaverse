import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, ShieldPlus, Sparkles, Fingerprint, Activity } from 'lucide-react';

export default function Register() {
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const navigate = useNavigate();

    // Synchronisation du thème dès le montage
    useEffect(() => {
        const savedTheme = localStorage.getItem('mangaverse_theme') || 'neon-darkmatter';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', formData);
            // Petit effet sonore ou visuel ici possible
            navigate('/login');
        } catch (err) {
            alert(err.response?.data?.message || "Protocol_Error: Échec de l'incarnation.");
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 overflow-hidden relative w-full perspective-1500 theme-transition-all">
            
            {/* --- LAYERS TACTIQUES --- */}
            <div className="bg-noise fixed inset-0 pointer-events-none opacity-[0.03]" />
            <div className="bg-scanlines fixed inset-0 pointer-events-none opacity-[0.05]" />
            <div className="bg-manga-grid fixed inset-0 pointer-events-none opacity-10" />

            {/* Orbes de puissance (Adaptés au thème) */}
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/10 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute top-[-5%] left-[-5%] w-[30%] h-[30%] bg-primary/10 blur-[80px] rounded-full" />

            <motion.div 
                initial={{ opacity: 0, x: 60, rotateY: -15 }}
                animate={{ opacity: 1, x: 0, rotateY: 0 }}
                transition={{ type: "spring", stiffness: 80, damping: 20 }}
                className="z-10 w-full max-w-md transform-3d"
            >
                <form 
                    onSubmit={handleSubmit} 
                    className="card-3d bg-card/60 backdrop-heavy p-8 lg:p-12 rounded-[3rem] border-2 border-primary/20 shadow-3d relative group overflow-hidden"
                >
                    {/* Effet de scanline vertical mobile */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-[2000ms] pointer-events-none" />

                    <div className="text-center mb-12 transform-3d depth-layer-3">
                        <div className="flex justify-center mb-4">
                            <div className="p-4 bg-secondary/10 rounded-2xl border border-secondary/30 animate-bounce-slight shadow-neon-secondary">
                                <ShieldPlus className="text-secondary" size={32} />
                            </div>
                        </div>
                        <h1 className="text-5xl font-heading font-black text-foreground italic tracking-tighter uppercase text-3d leading-none">
                            New_<span className="text-primary">Alias</span>
                        </h1>
                        <p className="font-code text-[10px] text-muted uppercase tracking-[0.4em] mt-4 flex items-center justify-center gap-2">
                            <Sparkles size={12} className="text-primary animate-pulse" /> Character_Creation_Mode
                        </p>
                    </div>

                    <div className="space-y-5 transform-3d depth-layer-2">
                        {/* PSEUDO */}
                        <div className="relative group/input">
                            <input 
                                type="text" placeholder="IDENTITY_NAME" required
                                className="w-full p-5 bg-background/50 border-2 border-border rounded-2xl focus:border-primary outline-none transition-all font-code text-xs uppercase tracking-widest placeholder:text-muted/30 focus:shadow-neon-sm"
                                onChange={(e) => setFormData({...formData, username: e.target.value})}
                            />
                            <User size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-muted group-focus-within/input:text-primary transition-colors" />
                        </div>

                        {/* EMAIL */}
                        <div className="relative group/input">
                            <input 
                                type="email" placeholder="NEURAL_MAIL" required
                                className="w-full p-5 bg-background/50 border-2 border-border rounded-2xl focus:border-primary outline-none transition-all font-code text-xs uppercase tracking-widest placeholder:text-muted/30 focus:shadow-neon-sm"
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                            />
                            <Mail size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-muted group-focus-within/input:text-primary transition-colors" />
                        </div>

                        {/* PASSWORD */}
                        <div className="relative group/input">
                            <input 
                                type="password" placeholder="ENCRYPTION_KEY" required
                                className="w-full p-5 bg-background/50 border-2 border-border rounded-2xl focus:border-primary outline-none transition-all font-code text-xs uppercase tracking-widest placeholder:text-muted/30 focus:shadow-neon-sm"
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                            />
                            <Lock size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-muted group-focus-within/input:text-primary transition-colors" />
                        </div>
                    </div>

                    {/* BOUTON D'INCARNATION */}
                    <button className="btn-3d w-full mt-10 bg-primary text-background font-black py-5 rounded-2xl transition-all uppercase tracking-[0.3em] text-[11px] flex items-center justify-center gap-3 shadow-neon depth-layer-4 active:scale-95 group/btn">
                        <Fingerprint size={20} className="group-hover/btn:animate-pulse-neon" /> 
                        Initialiser_Profil
                    </button>

                    <div className="mt-10 text-center transform-3d depth-layer-1">
                        <p className="text-muted font-code text-[10px] uppercase tracking-widest">
                            Already_Synchronized? 
                            <Link to="/login" className="ml-2 text-foreground font-black hover:text-primary underline decoration-primary/30 transition-all italic">
                                Access_Uplink
                            </Link>
                        </p>
                    </div>

                    {/* Décoration technique */}
                    <div className="absolute -bottom-2 -left-2 opacity-10 group-hover:opacity-100 transition-opacity">
                        <Activity size={60} className="text-secondary stroke-[1px] rotate-45" />
                    </div>
                </form>

                {/* Status Bar */}
                <div className="mt-8 flex items-center justify-between px-6">
                    <div className="flex gap-1">
                        {[1,2,3].map(i => <div key={i} className="w-8 h-1 bg-primary/20 rounded-full overflow-hidden">
                            <motion.div 
                                className="h-full bg-primary" 
                                animate={{ x: ["-100%", "100%"] }} 
                                transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }} 
                            />
                        </div>)}
                    </div>
                    <span className="font-code text-[9px] text-muted/40 uppercase tracking-[0.4em]">Protocol_Gen_v.1.0.4</span>
                </div>
            </motion.div>
        </div>
    );
}