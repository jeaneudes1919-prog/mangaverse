import { useState, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Send, Loader2 } from 'lucide-react';

export default function CreatePost({ onPostCreated, groupId = null }) {
    const { user } = useContext(AuthContext);
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;

        setLoading(true);
        try {
            // 🚀 IMPORTANT : On envoie 'group_id' au backend
            const res = await api.post('/posts/create', { 
                content, 
                group_id: groupId 
            });
            
            setContent('');
            if (onPostCreated) onPostCreated(res.data);
        } catch (err) {
            alert("Erreur de liaison avec le serveur.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-gray-900/50 p-6 rounded-[2.5rem] border border-white/5">
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Rédiger une transmission pour ce secteur..."
                className="w-full bg-transparent border-none focus:ring-0 text-white placeholder-gray-600 resize-none"
                rows="3"
            />
            <div className="flex justify-end mt-4">
                <button
                    disabled={loading || !content.trim()}
                    className="bg-white text-black px-6 py-2 rounded-xl font-black text-xs uppercase flex items-center gap-2 hover:bg-aethel transition-all"
                >
                    {loading ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                    Publier
                </button>
            </div>
        </form>
    );
}