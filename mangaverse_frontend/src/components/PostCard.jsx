import { Flame, MessageSquare, Trash2, ShieldCheck, Crown, Send } from 'lucide-react';
import { useContext, useState, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';

const API_URL = "http://localhost:5000";

export default function PostCard({ post, onPostDeleted }) {
    const { user } = useContext(AuthContext);
    
    // Etats
    const [likes, setLikes] = useState(parseInt(post.reaction_count) || 0);
    const [hasLiked, setHasLiked] = useState(false); // Ton back ne renvoie pas encore "has_liked", on gère en local pour l'instant
    
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]); 
    const [newComment, setNewComment] = useState("");

    // Sécurité
    const isAuthor = user?.id === post.author_id; // Ton back renvoie author_id
    const isAdmin = post.group_role === 'Admin';
    const isModerator = post.group_role === 'Modérateur';
    const canDelete = isAuthor || isAdmin || isModerator;

    // Avatar
    const avatarUrl = useMemo(() => {
        if (!post.avatar_url || post.avatar_url === "null") return null;
        if (post.avatar_url.startsWith('http')) return post.avatar_url;
        return `${API_URL}${post.avatar_url.startsWith('/') ? '' : '/'}${post.avatar_url}`;
    }, [post.avatar_url]);

    // --- LOGIQUE LIKE (Adaptée à ton controller reactToPost) ---
    const handleLike = async () => {
        // Optimistic UI
        setLikes(hasLiked ? likes - 1 : likes + 1);
        setHasLiked(!hasLiked);

        try {
            // Ton controller attend : { postId, reactionType }
            await api.post('/posts/reaction', { 
                postId: post.id, 
                reactionType: hasLiked ? 'none' : 'like' // Simple toggle
            });
        } catch (err) {
            console.error(err);
            // Rollback
            setLikes(hasLiked ? likes + 1 : likes - 1);
            setHasLiked(!hasLiked);
        }
    };

    // --- LOGIQUE COMMENTAIRE (Adaptée à ton controller addComment) ---
    const handleSendComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        try {
            // Ton controller attend : { postId, content }
            const res = await api.post('/posts/comment', { 
                postId: post.id, 
                content: newComment 
            });

            // Ajout immédiat à la liste locale
            // Note: Ton back renvoie le commentaire brut, on ajoute les infos user manuellement pour l'affichage
            const commentToAdd = {
                ...res.data,
                username: user.username,
                avatar_url: user.avatar_url
            };
            
            setComments([...comments, commentToAdd]);
            setNewComment("");
        } catch (err) {
            alert("Erreur envoi commentaire");
        }
    };

    const handleDelete = async () => {
        if (window.confirm("Supprimer ce message ?")) {
            try {
                // Ton controller attend postId dans l'URL : /posts/:postId
                await api.delete(`/posts/${post.id}`);
                if (onPostDeleted) onPostDeleted(post.id);
            } catch (err) {
                alert("Erreur suppression");
            }
        }
    };

    return (
        <div className={`bg-gray-900/40 backdrop-blur-md border ${isAdmin ? 'border-red-500/30' : 'border-gray-800'} p-5 rounded-3xl mb-4 hover:border-aethel/30 transition-all group shadow-lg`}>
            
            {/* HEADER */}
            <div className="flex items-center gap-4 mb-4">
                <div className="relative">
                    <img 
                        src={avatarUrl || 'https://via.placeholder.com/150'} 
                        className={`w-12 h-12 rounded-2xl object-cover border-2 ${isAdmin ? 'border-red-500' : 'border-gray-800'}`} 
                        alt=""
                    />
                    {isAdmin && (
                        <div className="absolute -top-2 -right-2 bg-red-500 p-1 rounded-full shadow-lg">
                            <Crown size={12} className="text-white" />
                        </div>
                    )}
                </div>

                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <h4 className="text-white font-black uppercase italic tracking-tighter">
                            {post.character_name || post.username}
                        </h4>
                        {post.group_role && (
                            <span className="text-[8px] px-2 py-0.5 rounded-md font-black uppercase bg-gray-800 text-gray-500 border border-gray-700">
                                {post.group_role}
                            </span>
                        )}
                    </div>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.2em]">
                        {post.lineage || "Citoyen"} • {new Date(post.created_at).toLocaleDateString()}
                    </p>
                </div>

                {canDelete && (
                    <button onClick={handleDelete} className="text-gray-700 hover:text-red-500 transition-colors p-2">
                        <Trash2 size={16} />
                    </button>
                )}
            </div>

            {/* CONTENU */}
            <div className="pl-4 border-l-2 border-gray-800/50 ml-6 mb-6">
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{post.content}</p>
                {post.media_url && (
                    <img src={`${API_URL}${post.media_url}`} className="mt-4 rounded-xl w-full max-h-96 object-cover border border-gray-800" alt="" />
                )}
            </div>

            {/* FOOTER */}
            <div className="flex items-center gap-6 border-t border-gray-800/30 pt-4">
                <button onClick={handleLike} className={`flex items-center gap-2 transition-all ${hasLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}>
                    <Flame size={18} className={hasLiked ? 'fill-current' : ''} /> 
                    <span className="text-xs font-black">{likes}</span>
                </button>
                
                <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-2 text-gray-500 hover:text-aethel transition-all">
                    <MessageSquare size={18} /> 
                    <span className="text-xs font-black">{comments.length > 0 ? comments.length : (parseInt(post.comment_count) || 0)}</span>
                </button>
                
                {isModerator && (
                    <div className="ml-auto flex items-center gap-1 text-[10px] text-aethel/50 font-black uppercase italic">
                        <ShieldCheck size={12} /> Sécurisé
                    </div>
                )}
            </div>

            {/* COMMENTAIRES */}
            {showComments && (
                <div className="mt-4 pt-4 border-t border-gray-800/30 animate-in slide-in-from-top-2">
                    <div className="space-y-3 mb-4 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 pr-2">
                        {comments.map((comment, i) => (
                            <div key={i} className="flex gap-3 items-start">
                                <div className="w-8 h-8 rounded-lg bg-gray-800 overflow-hidden shrink-0">
                                    {/* Avatar Commentaire à gérer ici si tu veux */}
                                    <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 font-black">
                                        {comment.username?.[0] || "?"}
                                    </div>
                                </div>
                                <div className="bg-gray-800/50 p-2.5 rounded-xl rounded-tl-none border border-gray-700/50 text-xs w-full">
                                    <span className="font-black text-gray-300 block mb-1">{comment.username}</span>
                                    <p className="text-gray-400">{comment.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleSendComment} className="flex gap-2 relative">
                        <input 
                            type="text" 
                            placeholder="Écrire une réponse..." 
                            className="w-full bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-300 focus:border-aethel/50 focus:outline-none"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                        />
                        <button type="submit" disabled={!newComment.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-gray-800 text-aethel rounded-lg hover:bg-aethel hover:text-gray-900 transition">
                            <Send size={14} />
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}