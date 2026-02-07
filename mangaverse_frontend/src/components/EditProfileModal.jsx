import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, X, Plus } from 'lucide-react';
import api from '../api/axios';

export default function EditProfileModal({ isOpen, onClose, user, onUpdate }) {
    const [formData, setFormData] = useState({
        bio: user.bio || '',
        origin: user.origin || '',
        interests: user.interests || { animes: [], mangas: [], games: [] }
    });

    const handleSave = async () => {
        try {
            // Note: On n'envoie plus status_text
            await api.put('/auth/me/update', formData);
            onUpdate(formData);
            onClose();
        } catch (err) { alert("Erreur Sync"); }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[999] flex items-center justify-center p-6">
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/90 backdrop-blur-xl" />
                    <motion.div initial={{ scale: 0.9, y: 100 }} animate={{ scale: 1, y: 0 }} className="relative bg-gray-900 border-2 border-gray-800 w-full max-w-2xl rounded-[3rem] p-12 overflow-y-auto max-h-[90vh] no-scrollbar shadow-2xl">
                        <h2 className="text-4xl font-black uppercase italic text-white mb-10 tracking-tighter">Éditer <span className="text-skin-primary">Identité</span></h2>
                        
                        <div className="space-y-10">
                            {/* ORIGINE SEULEMENT */}
                            <div className="space-y-3">
                                <label className="text-xs font-black uppercase text-gray-500 tracking-widest">Origine / Secteur</label>
                                <input type="text" className="w-full bg-black border-2 border-gray-800 p-5 rounded-3xl outline-none focus:border-skin-primary text-white" value={formData.origin} onChange={(e) => setFormData({...formData, origin: e.target.value})} />
                            </div>

                            <div className="space-y-3">
                                <label className="text-xs font-black uppercase text-gray-500 tracking-widest">Signature (Bio)</label>
                                <textarea rows="4" className="w-full bg-black border-2 border-gray-800 p-5 rounded-3xl outline-none focus:border-skin-primary text-white resize-none" value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} />
                            </div>

                            {['animes', 'mangas', 'games'].map(cat => (
                                <div key={cat} className="p-8 bg-black/40 rounded-[2.5rem] border-2 border-gray-800">
                                    <label className="text-xs font-black uppercase text-skin-primary mb-6 block tracking-widest">{cat}</label>
                                    <div className="flex flex-wrap gap-3 mb-6">
                                        {formData.interests[cat]?.map(t => (
                                            <span key={t} className="bg-gray-800 text-xs font-bold px-5 py-2 rounded-2xl flex items-center gap-3 text-white">
                                                {t} <X size={14} className="text-red-500 cursor-pointer" onClick={() => {
                                                    const n = {...formData.interests};
                                                    n[cat] = n[cat].filter(i => i !== t);
                                                    setFormData({...formData, interests: n});
                                                }}/>
                                            </span>
                                        ))}
                                    </div>
                                    <input 
                                        type="text" 
                                        placeholder="Ajouter et faire Entrée..." 
                                        className="w-full bg-gray-900 border-2 border-gray-800 p-4 rounded-2xl text-sm"
                                        onKeyDown={(e) => {
                                            if(e.key === 'Enter' && e.target.value.trim()) {
                                                const n = {...formData.interests};
                                                n[cat] = [...(n[cat] || []), e.target.value.trim()];
                                                setFormData({...formData, interests: n});
                                                e.target.value = "";
                                            }
                                        }}
                                    />
                                </div>
                            ))}

                            <button onClick={handleSave} className="w-full bg-skin-primary text-black font-black py-6 rounded-[2rem] flex items-center justify-center gap-4 uppercase tracking-[0.3em] hover:scale-[1.02] transition shadow-xl shadow-skin-primary/20 text-lg">
                                <Save size={24} /> Synchroniser
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}