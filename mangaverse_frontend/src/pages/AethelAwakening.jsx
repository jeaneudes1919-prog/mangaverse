import { useState, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';

export default function AethelAwakening() {
    const { setCharacter } = useContext(AuthContext);
    const classes = [
        { name: 'Soldat', color: '#ff4d4d', desc: 'Guerrier de première ligne. Force et robustesse.' },
        { name: 'Mage', color: '#9d4dff', desc: 'Maître de l\'Aethel. Intelligence et sortilèges.' },
        { name: 'Artisan', color: '#ffcc00', desc: 'Forgeur de légendes. Maîtrise l\'économie.' }
    ];

    const handleAwaken = async (lineage) => {
        try {
            const res = await api.post('/characters/create', { name: "Nouvel Éveillé", lineage });
            setCharacter(res.data);
            window.location.href = '/dashboard';
        } catch (err) { alert("L'éveil a échoué."); }
    };

    return (
        <div className="min-h-screen bg-dark flex flex-col items-center justify-center px-4">
            <h1 className="text-4xl lg:text-6xl font-black text-white mb-4 italic text-center">CHOISIS TA <span className="text-aethel">LIGNÉE</span></h1>
            <p className="text-gray-500 mb-16 text-center max-w-lg">L'irradiation à l'Aethel va définir tes capacités au sein de l'Archégyre. Choisis avec sagesse.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
                {classes.map((c) => (
                    <motion.div 
                        key={c.name}
                        whileHover={{ y: -10, borderColor: c.color }}
                        onClick={() => handleAwaken(c.name)}
                        className="bg-gray-900/50 p-8 rounded-3xl border-2 border-gray-800 cursor-pointer transition-all flex flex-col items-center text-center group"
                    >
                        <div className={`w-16 h-16 rounded-2xl mb-6 flex items-center justify-center`} style={{ backgroundColor: `${c.color}20`, color: c.color }}>
                            <Zap size={32} />
                        </div>
                        <h2 className="text-2xl font-black text-white mb-4 uppercase italic tracking-tighter">{c.name}</h2>
                        <p className="text-gray-500 text-sm leading-relaxed">{c.desc}</p>
                        <button className="mt-8 px-6 py-2 rounded-full border border-gray-700 text-xs font-bold group-hover:bg-white group-hover:text-black transition">S'ÉVEILLER</button>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}