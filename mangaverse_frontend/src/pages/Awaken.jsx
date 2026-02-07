import { useState, useContext, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
    Zap, Shield, Brain, Ghost, Hammer, 
    ChevronRight, Fingerprint, Activity, Sparkles, Loader2, Lock
} from 'lucide-react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const LINEAGES = [
    { 
        id: 'Soldat', 
        icon: Shield, 
        color: 'text-blue-400', 
        border: 'border-blue-500/30',
        bg: 'bg-blue-500/5',
        startWorld: "Plaines d'Émeraude",
        genre: "Shonen",
        desc: "Le Rempart de la Réalité. Tu as juré de défendre chaque ligne du Script face à l'Oubli.",
        stats: { strength: 15, vitality: 15, intelligence: 10, agility: 10, dexterity: 10 }
    },
    { 
        id: 'Mage', 
        icon: Zap, 
        color: 'text-purple-400', 
        border: 'border-purple-500/30',
        bg: 'bg-purple-500/5',
        startWorld: "Forêt de Mana",
        genre: "Shojo",
        desc: "Le Scribe de l'Énergie. Tu réécris la réalité par la force de tes émotions et de ton Aethel.",
        stats: { strength: 5, vitality: 10, intelligence: 20, agility: 10, dexterity: 10 }
    },
    { 
        id: 'Ombre', 
        icon: Ghost, 
        color: 'text-emerald-400', 
        border: 'border-emerald-500/30',
        bg: 'bg-emerald-500/5',
        startWorld: "Vallée des Murmures",
        genre: "Gekiga",
        desc: "Le Silence entre les Lignes. Une erreur du système qui frappe depuis les marges du Script.",
        stats: { strength: 10, vitality: 10, intelligence: 10, agility: 17, dexterity: 13 }
    },
    { 
        id: 'Artisan', 
        icon: Hammer, 
        color: 'text-orange-400', 
        border: 'border-orange-500/30',
        bg: 'bg-orange-500/5',
        startWorld: "Abysses de Fer",
        genre: "Mecha",
        desc: "L'Ingénieur du Flux. Tu répares la machine qui imprime le monde pour contrer l'apocalypse.",
        stats: { strength: 10, vitality: 10, intelligence: 10, agility: 10, dexterity: 20 }
    }
];

export default function Awaken() {
    const { character, setCharacter, loading } = useContext(AuthContext);
    const [step, setStep] = useState(1);
    const [selectedLineage, setSelectedLineage] = useState(null);
    const [name, setName] = useState('');
    const [isMutating, setIsMutating] = useState(false);
    const navigate = useNavigate();

    // --- BARRIÈRE DE SÉCURITÉ : REDIRECTION SI DÉJÀ ÉVEILLÉ ---
    useEffect(() => {
        if (!loading && character && character.id) {
            navigate('/dashboard');
        }
    }, [character, loading, navigate]);

    const handleAwakening = async () => {
        if (!name || !selectedLineage) return;
        setIsMutating(true);
        try {
            const res = await api.post('/characters/create', {
                name: name,
                lineage: selectedLineage.id
            });
            setCharacter(res.data.character);
            setTimeout(() => navigate('/dashboard'), 1500);
        } catch (err) {
            alert(err.response?.data?.message || "La mutation a été rejetée par le Script.");
            setIsMutating(false);
        }
    };

    if (loading) return null; // Attendre que l'auth soit prête

    return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6 perspective-1500 overflow-hidden relative">
            <div className="bg-manga-grid fixed inset-0 opacity-10 pointer-events-none" />
            <div className="bg-scanlines fixed inset-0 opacity-[0.03] pointer-events-none" />
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="z-10 w-full max-w-5xl">
                <header className="text-center mb-16">
                    <h1 className="text-5xl tablet:text-7xl font-heading font-black italic uppercase tracking-tighter text-3d leading-none">
                        Neural_<span className="text-primary">Awakening</span>
                    </h1>
                    <p className="font-code text-[10px] text-muted uppercase tracking-[0.4em] mt-6">
                        Sequence_0{step} : {step === 1 ? 'Identify_Operative' : 'Select_Soul_Pattern'}
                    </p>
                </header>

                <AnimatePresence mode="wait">
                    {step === 1 ? (
                        <motion.div key="step1" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="flex justify-center">
                            <div className="card-3d bg-card/60 backdrop-heavy p-10 tablet:p-16 rounded-[3rem] border-2 border-primary/20 w-full max-w-xl shadow-3d relative">
                                <div className="space-y-8">
                                    <div className="text-center">
                                        <h2 className="font-heading italic font-black text-2xl uppercase">Nom d'Éveillé</h2>
                                        <p className="text-[10px] font-code text-muted mt-2 uppercase">Gravure irréversible dans les archives de l'Archégyre.</p>
                                    </div>
                                    <input 
                                        type="text" autoFocus placeholder="ALIAS_REQUIS"
                                        className="w-full bg-background/50 border-2 border-border p-6 rounded-2xl outline-none focus:border-primary font-heading italic uppercase text-2xl text-center tracking-widest text-primary"
                                        value={name} onChange={(e) => setName(e.target.value.toUpperCase())}
                                    />
                                    <button 
                                        disabled={name.length < 3} onClick={() => setStep(2)}
                                        className="btn-3d w-full bg-primary text-background py-5 rounded-2xl font-black uppercase text-xs tracking-widest disabled:opacity-20"
                                    >
                                        Vérifier_Disponibilité <ChevronRight className="inline ml-2" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div key="step2" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-12">
                            <div className="grid grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-4 gap-6">
                                {LINEAGES.map((l) => (
                                    <div 
                                        key={l.id} onClick={() => setSelectedLineage(l)}
                                        className={`card-3d p-8 rounded-[2.5rem] border-2 transition-all cursor-pointer relative overflow-hidden group ${
                                            selectedLineage?.id === l.id ? `${l.border} ${l.bg} shadow-glow scale-105` : 'border-border bg-card/40 opacity-50 hover:opacity-100'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-6">
                                            <l.icon size={36} className={`${l.color}`} />
                                            <div className="text-right">
                                                <p className="text-[7px] font-code text-muted uppercase">Spawn_Point</p>
                                                <p className="text-[9px] font-black uppercase italic">{l.startWorld}</p>
                                            </div>
                                        </div>
                                        <h3 className={`font-heading italic font-black text-2xl uppercase mb-1 ${selectedLineage?.id === l.id ? l.color : ''}`}>{l.id}</h3>
                                        <p className="text-[8px] font-code text-muted/60 uppercase mb-4 italic">Genre: {l.genre}</p>
                                        <p className="text-[10px] text-muted font-code leading-relaxed mb-8 h-16">{l.desc}</p>
                                        <div className="space-y-3 border-t border-border/20 pt-6">
                                            <StatRow label="STR" value={l.stats.strength} color={l.color} />
                                            <StatRow label="INT" value={l.stats.intelligence} color={l.color} />
                                            <StatRow label="VIT" value={l.stats.vitality} color={l.color} />
                                            <StatRow label="AGI" value={l.stats.agility} color={l.color} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex flex-col items-center gap-6">
                                <button 
                                    disabled={!selectedLineage || isMutating} onClick={handleAwakening}
                                    className="btn-3d px-20 py-6 bg-primary text-background rounded-2xl font-black uppercase text-xs tracking-[0.4em] shadow-neon flex items-center gap-4 disabled:opacity-20"
                                >
                                    {isMutating ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
                                    {isMutating ? 'Synchronizing...' : 'Engage_Mutation'}
                                </button>
                                <button onClick={() => setStep(1)} className="text-muted hover:text-foreground font-code text-[10px] uppercase tracking-widest transition-colors">Retour_Identification</button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}

function StatRow({ label, value, color }) {
    return (
        <div className="flex items-center gap-3">
            <span className="text-[8px] font-black text-muted w-6">{label}</span>
            <div className="flex-1 h-1 bg-background/50 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(value / 20) * 100}%` }} className={`h-full ${color.replace('text', 'bg')} shadow-neon-sm`} />
            </div>
            <span className={`text-[8px] font-bold ${color}`}>{value}</span>
        </div>
    );
}