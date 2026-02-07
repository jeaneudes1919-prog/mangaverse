import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Palette, Monitor, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';

const themes = [
    { id: 'cyber', name: 'Cyber Protocol', color: '#00f2ff', bg: '#050505' },
    { id: 'scroll', name: 'Parchemin Sacré', color: '#d94e36', bg: '#f5f0e1' },
    { id: 'blood', name: 'Lune de Sang', color: '#ff0000', bg: '#120202' },
    { id: 'forest', name: 'Esprit Forêt', color: '#10b981', bg: '#0d1f12' },
    { id: 'royal', name: 'Impérial', color: '#d4af37', bg: '#ffffff' },
];

export default function SettingsModal({ isOpen, onClose }) {
    const { theme, setTheme } = useTheme();
    const { logout, user } = useContext(AuthContext);

    const handleDeleteAccount = async () => {
        const confirmText = prompt(`DANGER : Cette action est irréversible.\nPour confirmer la suppression de votre existence, tapez "${user.username}" :`);
        if (confirmText === user.username) {
            try {
                await api.delete('/auth/me'); // Route à créer côté backend
                alert("Votre âme a été libérée du système.");
                logout();
            } catch (err) {
                alert("Erreur : Impossible de supprimer le compte.");
            }
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    {/* Overlay Flou */}
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-md"
                    />

                    {/* Fenêtre des Paramètres */}
                    <motion.div 
                        initial={{ scale: 0.8, y: 50, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.8, y: 50, opacity: 0 }}
                        transition={{ type: "spring", damping: 20, stiffness: 300 }}
                        className="relative w-full max-w-2xl bg-skin-card border border-skin-border rounded-[2.5rem] overflow-hidden shadow-2xl"
                    >
                        {/* Header */}
                        <div className="p-8 border-b border-skin-border flex justify-between items-center bg-skin-base/50">
                            <h2 className="text-3xl font-black italic uppercase tracking-tighter text-skin-text">
                                Configuration <span className="text-skin-primary">Système</span>
                            </h2>
                            <button onClick={onClose} className="p-2 rounded-full hover:bg-skin-border/50 text-skin-text transition">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-10 max-h-[70vh] overflow-y-auto no-scrollbar">
                            
                            {/* --- SÉLECTEUR DE THÈME --- */}
                            <section>
                                <h3 className="flex items-center gap-3 text-lg font-black uppercase tracking-widest text-skin-muted mb-6">
                                    <Palette size={20} /> Interface Visuelle
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {themes.map((t) => (
                                        <button
                                            key={t.id}
                                            onClick={() => setTheme(t.id)}
                                            className={`relative h-24 rounded-2xl border-2 transition-all overflow-hidden group ${
                                                theme === t.id ? 'border-skin-primary scale-105 ring-4 ring-skin-primary/20' : 'border-skin-border hover:border-skin-muted'
                                            }`}
                                            style={{ backgroundColor: t.bg }}
                                        >
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <span 
                                                    className="font-black uppercase text-xs tracking-widest px-3 py-1 rounded-full bg-black/20 backdrop-blur-sm"
                                                    style={{ color: t.color }}
                                                >
                                                    {t.name}
                                                </span>
                                            </div>
                                            {theme === t.id && (
                                                <div className="absolute top-2 right-2 text-skin-primary">
                                                    <motion.div layoutId="check">
                                                        <Monitor size={16} />
                                                    </motion.div>
                                                </div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </section>

                            {/* --- ZONE DE DANGER --- */}
                            <section className="pt-8 border-t border-skin-border">
                                <h3 className="flex items-center gap-3 text-lg font-black uppercase tracking-widest text-red-500 mb-6">
                                    <Trash2 size={20} /> Zone Critique
                                </h3>
                                <div className="bg-red-500/5 border border-red-500/20 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
                                    <div>
                                        <h4 className="font-bold text-white mb-1">Suppression du compte</h4>
                                        <p className="text-xs text-gray-500">
                                            Efface définitivement votre personnage, vos items et vos posts. Cette action est irréversible.
                                        </p>
                                    </div>
                                    <button 
                                        onClick={handleDeleteAccount}
                                        className="bg-red-500 text-white px-6 py-3 rounded-xl font-black text-xs uppercase hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20 whitespace-nowrap"
                                    >
                                        Supprimer
                                    </button>
                                </div>
                            </section>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}