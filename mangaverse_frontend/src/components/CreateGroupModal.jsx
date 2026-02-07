import { useState, useEffect } from 'react'; // Ajout de useEffect
import api from '../api/axios';
import { X, Camera, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// LISTE DE SECOURS (Si jamais la prop n'est pas passée)
const DEFAULT_CATEGORIES = ['Manga', 'Anime', 'Jeux Vidéo', 'RolePlay', 'Discussion', 'Autre'];

// On récupère 'categories' depuis le parent pour être synchro
export default function CreateGroupModal({ isOpen, onClose, onGroupCreated, categories = DEFAULT_CATEGORIES }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    
    // On initialise avec la première catégorie de la liste pour éviter un champ vide
    const [category, setCategory] = useState(categories[0]); 
    
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    // Si la liste des catégories change, on met à jour la valeur par défaut
    useEffect(() => {
        if (categories.length > 0) {
            setCategory(categories[0]);
        }
    }, [categories]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);
        formData.append('category', category); // C'est ici que la bonne catégorie est envoyée
        if (image) formData.append('image', image);

        try {
            const res = await api.post('/groups/create', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            onGroupCreated(res.data); // Rafraîchit la liste parente
            onClose();
            
            // Reset du formulaire
            setName(''); 
            setDescription(''); 
            setImage(null); 
            setPreview(null);
            setCategory(categories[0]);
        } catch (err) {
            alert("Erreur lors de la création du groupe.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Overlay */}
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    {/* Modale */}
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative bg-gray-900 border border-gray-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
                    >
                        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                            <h2 className="text-xl font-black italic uppercase tracking-tighter text-white">Créer une <span className="text-aethel">Communauté</span></h2>
                            <button onClick={onClose} className="text-gray-500 hover:text-white transition"><X size={20} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Upload de Photo */}
                            <div className="relative h-40 bg-black rounded-2xl border-2 border-dashed border-gray-800 flex items-center justify-center overflow-hidden group hover:border-aethel/50 transition-colors">
                                {preview ? (
                                    <img src={preview} className="w-full h-full object-cover" alt="Preview" />
                                ) : (
                                    <div className="text-center group-hover:scale-105 transition-transform">
                                        <Camera className="mx-auto text-gray-700 mb-2 group-hover:text-aethel transition-colors" size={32} />
                                        <p className="text-[10px] text-gray-600 font-bold uppercase">Photo de couverture</p>
                                    </div>
                                )}
                                <input 
                                    type="file" accept="image/*" 
                                    className="absolute inset-0 opacity-0 cursor-pointer" 
                                    onChange={handleImageChange}
                                />
                            </div>

                            <div className="space-y-4">
                                <input 
                                    type="text" placeholder="NOM DU GROUPE" required
                                    className="w-full bg-black border border-gray-800 p-4 rounded-xl focus:border-aethel outline-none text-sm font-bold text-white placeholder-gray-600"
                                    value={name} onChange={(e) => setName(e.target.value)}
                                />
                                
                                {/* --- SÉLECTEUR DE CATÉGORIE DYNAMIQUE --- */}
                                <div className="relative">
                                    <select 
                                        className="w-full bg-black border border-gray-800 p-4 rounded-xl focus:border-aethel outline-none text-sm font-bold text-white appearance-none cursor-pointer hover:bg-gray-900 transition-colors"
                                        value={category} 
                                        onChange={(e) => setCategory(e.target.value)}
                                    >
                                        {categories.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                    </select>
                                    {/* Petite flèche personnalisée pour le style */}
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 text-xs">▼</div>
                                </div>

                                <textarea 
                                    placeholder="DESCRIPTION DU GROUPE..." 
                                    rows="3"
                                    className="w-full bg-black border border-gray-800 p-4 rounded-xl focus:border-aethel outline-none text-sm resize-none text-white placeholder-gray-600"
                                    value={description} onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>

                            <button 
                                disabled={loading}
                                className="w-full bg-aethel text-black font-black py-4 rounded-2xl hover:bg-white transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs active:scale-95 shadow-lg shadow-aethel/20"
                            >
                                {loading ? <Loader2 className="animate-spin" size={18} /> : "Fonder le groupe"}
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}