import { motion } from 'framer-motion';
import { Shield, Zap, Brain, Target, Hammer } from 'lucide-react';

const statsIcons = {
    strength: <Shield className="text-soldat" />,
    intelligence: <Brain className="text-mage" />,
    agility: <Zap className="text-aethel" />,
    dexterity: <Hammer className="text-artisan" />,
    vitality: <Target className="text-green-500" />
};

export default function IdentityCard({ data }) {
    // 1. Protection : Si data n'existe pas, on ne rend rien
    if (!data) return null;

    // 2. Fallback : Si lineage est null, on met "Inconnu" pour éviter le crash .toLowerCase()
    const lineage = data.lineage || "Inconnu";

    return (
        <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-sm bg-gray-900 border-2 border-aethel rounded-2xl overflow-hidden shadow-2xl"
        >
            {/* LIGNE 22 CORRIGÉE : Utilisation de la variable sécurisée lineage */}
            <div className={`h-24 bg-gradient-to-b from-${lineage.toLowerCase()} to-transparent opacity-30 absolute top-0 w-full`} />
            
            <div className="relative p-6 flex flex-col items-center">
                {/* Avatar avec fallback */}
                <img 
                    src={data.avatar_url || 'https://via.placeholder.com/150'} 
                    alt="Avatar"
                    className="w-24 h-24 rounded-full border-4 border-dark shadow-lg object-cover bg-black"
                />
                
                <h2 className="text-2xl font-black mt-4 text-white uppercase italic tracking-tighter">
                    {data.character_name || data.username || "Éveillé"}
                </h2>
                
                <p className="text-sm text-aethel font-mono mb-4 uppercase">
                    {lineage} — NIV. {data.level || 1}
                </p>

                {/* Status Social */}
                <div className="bg-black/40 p-3 rounded-xl w-full mb-6 border border-white/5 text-center">
                    <p className="text-xs text-gray-400 italic">
                        "{data.status_text || 'En attente d\'éveil...'}"
                    </p>
                </div>

                {/* Statistiques avec valeurs par défaut */}
                <div className="grid grid-cols-2 gap-4 w-full text-xs font-bold uppercase tracking-widest">
                    <div className="flex items-center gap-2 text-gray-400">
                        {statsIcons.strength} <span>STR: {data.strength || 0}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                        {statsIcons.intelligence} <span>INT: {data.intelligence || 0}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                        {statsIcons.agility} <span>AGI: {data.agility || 0}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                        {statsIcons.vitality} <span>VIT: {data.vitality || 0}</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}