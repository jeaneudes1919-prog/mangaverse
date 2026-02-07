import { useState, useEffect, useContext, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Send, Loader2, Search, ShieldCheck, MessageCircle, ChevronLeft } from 'lucide-react'; 
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import { io } from 'socket.io-client';

export default function ChatPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, loading: authLoading } = useContext(AuthContext);
    
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [targetUser, setTargetUser] = useState(null);
    const [newMessage, setNewMessage] = useState("");
    const [loadingChat, setLoadingChat] = useState(false);
    
    const scrollRef = useRef();
    const socket = useRef();
    const API_URL = "http://localhost:5000";

    // --- COMPOSANT AVATAR INTERNE STYLISÉ ---
    const ChatAvatar = ({ u, size = "w-12 h-12", rounded = "rounded-xl" }) => {
        const [imgError, setImgError] = useState(false);
        
        const fullUrl = useMemo(() => {
            if (!u?.avatar_url || u.avatar_url === "null") return null;
            if (u.avatar_url.startsWith('http')) return u.avatar_url;
            return `${API_URL}${u.avatar_url.startsWith('/') ? '' : '/'}${u.avatar_url}`;
        }, [u?.avatar_url]);

        const initial = useMemo(() => u?.username?.charAt(0).toUpperCase() || '?', [u?.username]);

        // Reset error when user changes (important for list)
        useEffect(() => { setImgError(false); }, [u?.id]);

        return (
            <div className={`${size} ${rounded} bg-skin-base border border-skin-border overflow-hidden flex-shrink-0 relative flex items-center justify-center`}>
                {fullUrl && !imgError ? (
                    <img 
                        src={fullUrl} 
                        className="w-full h-full object-cover" 
                        alt={u?.username}
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-skin-primary via-indigo-500 to-purple-600 select-none">
                        <span className="text-sm font-black text-white italic drop-shadow-md">
                            {initial}
                        </span>
                    </div>
                )}
            </div>
        );
    };

    // --- SOCKET CONFIG ---
    useEffect(() => {
        if (!user || !user.id) return;

        socket.current = io(API_URL, { 
            transports: ['polling', 'websocket'],
            withCredentials: true 
        });
        
        socket.current.emit("join_chat", user.id);

        socket.current.on("receive_message", (data) => {
            // Si le message vient de la personne avec qui on parle, on l'ajoute
            if (data.sender_id === id) {
                setMessages(prev => [...prev, data]);
                // Scroll automatique vers le bas
                setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
            }
            fetchInbox(); // On rafraichit la liste de gauche pour voir "Nouveau message"
        });

        return () => {
            if (socket.current) socket.current.disconnect();
        };
    }, [id, user]);

    const fetchInbox = async () => {
        try {
            const res = await api.get('/messages/inbox/all');
            setConversations(res.data);
        } catch (err) { console.error("Erreur Inbox", err); }
    };

    // --- CHARGEMENT CONVERSATION ---
    useEffect(() => {
        if (!user) return;
        
        fetchInbox(); // Charge toujours la liste

        if (id) {
            const fetchChatContent = async () => {
                try {
                    setLoadingChat(true);
                    const [userRes, msgRes] = await Promise.all([
                        api.get(`/users/${id}`),
                        api.get(`/messages/${id}`)
                    ]);
                    setTargetUser(userRes.data);
                    setMessages(msgRes.data);
                } catch (err) {
                    console.error("Erreur chargement chat", err);
                } finally {
                    setLoadingChat(false);
                }
            };
            fetchChatContent();
        }
    }, [id, user]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const res = await api.post('/messages', { receiverId: id, content: newMessage });
            if (socket.current) {
                socket.current.emit("send_message", res.data);
            }
            setMessages(prev => [...prev, res.data]);
            setNewMessage("");
            fetchInbox(); // Mise à jour de la liste gauche (dernier message)
        } catch (err) { alert("Échec de l'envoi"); }
    };

    if (authLoading || !user) {
        return (
            <div className="h-[80vh] flex items-center justify-center bg-skin-base">
                <Loader2 className="animate-spin text-skin-primary" size={40} />
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-140px)] lg:h-[calc(100vh-100px)] bg-skin-card border border-skin-border rounded-[2.5rem] overflow-hidden shadow-2xl relative z-10 mt-4 lg:mt-0">
            
            {/* --- LISTE GAUCHE (Conversations) --- */}
            <div className={`w-full md:w-80 lg:w-[350px] border-r border-skin-border flex flex-col bg-black/10 ${id ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-6 border-b border-skin-border">
                    <h2 className="text-xl font-black uppercase italic text-skin-text mb-4">Messages</h2>
                    <div className="relative">
                        <input type="text" placeholder="Rechercher..." className="w-full bg-skin-base border border-skin-border p-3 rounded-xl text-xs font-bold outline-none focus:border-skin-primary pl-10" />
                        <Search className="absolute left-3 top-3 text-skin-muted" size={16} />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar">
                    {conversations.length > 0 ? conversations.map(conv => (
                        <Link 
                            to={`/chat/${conv.id}`} 
                            key={conv.id} 
                            className={`flex items-center gap-4 p-4 hover:bg-skin-primary/5 transition-all border-b border-skin-border/30 group ${id === conv.id ? 'bg-skin-primary/10 border-r-4 border-r-skin-primary' : ''}`}
                        >
                            <ChatAvatar u={conv} size="w-12 h-12" />
                            
                            <div className="flex-1 overflow-hidden">
                                <div className="flex justify-between items-center mb-1">
                                    <h4 className={`font-black text-sm truncate ${id === conv.id ? 'text-skin-primary' : 'text-skin-text'}`}>{conv.username}</h4>
                                    {!conv.is_read && conv.sender_id !== user.id && (
                                        <span className="w-2 h-2 bg-skin-primary rounded-full animate-pulse shadow-[0_0_10px_var(--color-primary)]"></span>
                                    )}
                                </div>
                                <p className={`text-[10px] truncate font-bold uppercase ${!conv.is_read && conv.sender_id !== user.id ? 'text-white' : 'text-skin-muted'}`}>
                                    {conv.last_message || "Transmission..."}
                                </p>
                            </div>
                        </Link>
                    )) : (
                        <div className="p-10 text-center opacity-30 text-xs font-bold uppercase">Aucune fréquence active</div>
                    )}
                </div>
            </div>

            {/* --- ZONE CHAT (DROITE) --- */}
            <div className={`flex-1 flex flex-col bg-noise/5 ${!id ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
                {id && targetUser ? (
                    <>
                        {/* HEADER DU CHAT */}
                        <div className="p-4 lg:p-6 border-b border-skin-border flex items-center justify-between bg-black/20 backdrop-blur-md">
                            <div className="flex items-center gap-4">
                                <button onClick={() => navigate('/chat')} className="md:hidden p-2 text-skin-muted hover:text-skin-primary transition"><ChevronLeft /></button>
                                
                                <ChatAvatar u={targetUser} size="w-10 h-10 lg:w-12 lg:h-12" />
                                
                                <div>
                                    <h3 className="font-black uppercase text-sm lg:text-base tracking-tighter text-skin-text">{targetUser.username}</h3>
                                    <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></span>
                                        <span className="text-[9px] font-black text-skin-muted uppercase tracking-widest">Fréquence Active</span>
                                    </div>
                                </div>
                            </div>
                            <ShieldCheck className="text-skin-primary opacity-30 hidden sm:block" />
                        </div>

                        {/* MESSAGES */}
                        <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 no-scrollbar relative">
                            {/* Overlay de fond subtil */}
                            <div className="absolute inset-0 bg-scanlines opacity-[0.02] pointer-events-none" />

                            {loadingChat ? (
                                <div className="flex justify-center mt-20"><Loader2 className="animate-spin text-skin-primary" /></div>
                            ) : (
                                messages.map((msg, i) => {
                                    const isMe = msg.sender_id === user.id;
                                    return (
                                        <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[85%] lg:max-w-[70%] p-4 rounded-2xl shadow-xl backdrop-blur-sm ${isMe ? 'bg-skin-primary text-black rounded-tr-none' : 'bg-skin-base text-skin-text border border-skin-border rounded-tl-none'}`}>
                                                <p className="text-sm lg:text-base font-bold leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                                <span className={`text-[8px] font-black uppercase mt-2 block opacity-40 ${isMe ? 'text-right text-black/60' : 'text-left'}`}>
                                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={scrollRef} />
                        </div>

                        {/* INPUT ZONE */}
                        <form onSubmit={handleSend} className="p-4 lg:p-6 bg-black/20 border-t border-skin-border flex gap-4">
                            <input 
                                type="text" 
                                value={newMessage} 
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Entrer une transmission..." 
                                className="flex-1 bg-skin-base border border-skin-border p-4 rounded-2xl outline-none focus:border-skin-primary font-bold text-sm text-skin-text placeholder-skin-muted transition-colors" 
                            />
                            <button className="bg-skin-primary text-black px-6 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:scale-105 active:scale-95 transition shadow-lg flex items-center gap-2">
                                <Send size={16} /> <span className="hidden sm:inline">Envoyer</span>
                            </button>
                        </form>
                    </>
                ) : (
                    /* ÉTAT VIDE (Pas de conversation sélectionnée) */
                    <div className="text-center opacity-20 flex flex-col items-center">
                        <MessageCircle size={80} className="mb-4 text-skin-primary animate-pulse" />
                        <p className="font-black uppercase tracking-[0.3em] text-xl italic text-skin-muted">Terminal en attente</p>
                        <p className="text-xs font-bold uppercase mt-2 text-skin-muted">Sélectionnez une fréquence pour commencer</p>
                    </div>
                )}
            </div>
        </div>
    );
}