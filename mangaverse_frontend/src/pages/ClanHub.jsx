import { useState, useEffect, useContext, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import ClanMemberList from '../components/ClanMemberList';
import { 
    Shield, MessageSquare, Gem, Plus, Loader2, Users, 
    Swords, Target, Crown, ZapOff, Activity, ShieldCheck 
} from 'lucide-react';

export default function ClanHub() {
    const { user: character, loading: authLoading } = useContext(AuthContext); // J'assume que 'user' contient les infos clan
    const [clanData, setClanData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        const fetchClan = async () => {
            if (character?.clan_id) {
                try {
                    const res = await api.get(`/clans/${character.clan_id}`);
                    setClanData(res.data);
                } catch (err) { console.error("Clan_Sync_Error"); }
            }
            setLoading(false);
        };
        if (!authLoading) fetchClan();
    }, [character, authLoading]);

    // Fallback Banner Logic
    const bannerUrl = useMemo(() => {
        if (!clanData?.details.clan_banner_url || imgError) return null;
        return clanData.details.clan_banner_url;
    }, [clanData, imgError]);

    if (loading || authLoading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-background">
            <Loader2 className="animate-spin text-primary mb-4" size={50}/>
            <p className="font-code text-primary tracking-[0.3em] animate-pulse">SYNCING_ALLIANCE_DATABASE...</p>
        </div>
    );

    // --- ÉTAT : ROGUE AGENT (PAS DE CLAN) ---
    if (!character?.clan_id) {
        return (
            <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6 relative overflow-hidden">
                <div className="fixed inset-0 bg-grid opacity-[0.05] pointer-events-none" />
                
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="max-w-2xl w-full bg-card/40 backdrop-strong border-neon border-border p-12 rounded-[3rem] text-center shadow-glow relative"
                >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background p-4 rounded-full border border-primary shadow-neon">
                        <ShieldCheck size={48} className="text-primary" />
                    </div>

                    <h1 className="text-4xl tablet:text-5xl font-heading font-black italic uppercase mt-8 mb-4">
                        Status: <span className="text-danger">Rogue_Agent</span>
                    </h1>
                    <p className="font-code text-sm text-muted uppercase tracking-widest mb-10">
                        Aucune affiliation détectée. Un agent seul est une cible facile.
                    </p>

                    <div className="flex flex-col tablet:flex-row gap-6 justify-center">
                        <button className="px-8 py-4 bg-primary text-background font-black uppercase tracking-widest rounded-2xl hover:scale-105 transition shadow-neon flex items-center justify-center gap-3">
                            <Target size={18} /> Join_Alliance
                        </button>
                        <button className="px-8 py-4 bg-transparent border-2 border-muted text-muted font-black uppercase tracking-widest rounded-2xl hover:border-primary hover:text-primary transition flex items-center justify-center gap-3">
                            <Plus size={18} /> Initialize_Clan
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    // --- ÉTAT : CLAN OPERATIONAL ---
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-background text-foreground pb-20 overflow-x-hidden">
            <div className="fixed inset-0 pointer-events-none bg-scanlines opacity-[0.03] z-0" />

            {/* BANNIÈRE HÉROÏQUE */}
            <div className="h-72 tablet:h-96 relative w-full overflow-hidden border-b-2 border-primary/50">
                {bannerUrl ? (
                    <img 
                        src={bannerUrl} 
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover"
                        alt="Clan Banner"
                    />
                ) : (
                    <div className="w-full h-full bg-grid opacity-10 bg-[size:50px_50px]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
                
                <div className="absolute bottom-0 left-0 w-full p-6 tablet:p-12 z-10 flex flex-col tablet:flex-row items-end gap-8">
                    <div className="w-24 h-24 tablet:w-32 tablet:h-32 bg-card border-2 border-primary rounded-3xl flex items-center justify-center shadow-neon shrink-0 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-primary/10 group-hover:bg-primary/20 transition" />
                        <Shield size={48} className="text-primary drop-shadow-neon" />
                    </div>
                    <div className="mb-2">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="px-3 py-1 bg-primary/20 border border-primary text-primary text-[10px] font-black uppercase tracking-widest rounded-full">
                                Verified_Unit
                            </span>
                            <span className="text-[10px] text-muted font-code uppercase tracking-widest flex items-center gap-1">
                                <Activity size={12} className="text-success animate-pulse" /> Active
                            </span>
                        </div>
                        <h1 className="text-5xl tablet:text-7xl font-heading font-black uppercase italic tracking-tighter text-shadow-neon">
                            {clanData?.details.name}
                        </h1>
                        <p className="text-muted font-code text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                            <Crown size={14} className="text-warning" /> Founder: <span className="text-foreground font-bold">{clanData?.details.leader_name}</span>
                        </p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 tablet:px-8 mt-8 relative z-10">
                <div className="grid grid-cols-1 laptop:grid-cols-12 gap-8">
                    
                    {/* COLONNE PRINCIPALE (MUR / FEED) */}
                    <div className="laptop:col-span-8 space-y-8">
                        {/* STATS RAPIDES MOBILE */}
                        <div className="grid grid-cols-2 gap-4 laptop:hidden">
                            <div className="bg-card/40 border border-border p-4 rounded-2xl flex flex-col items-center">
                                <Gem size={24} className="text-purple-400 mb-2" />
                                <span className="text-xl font-heading">{clanData?.details.treasury_orbs}</span>
                            </div>
                            <div className="bg-card/40 border border-border p-4 rounded-2xl flex flex-col items-center">
                                <Users size={24} className="text-blue-400 mb-2" />
                                <span className="text-xl font-heading">{clanData?.members.length} Agents</span>
                            </div>
                        </div>

                        <div className="bg-card/30 backdrop-glass border-neon border-border p-1 rounded-[2.5rem] min-h-[400px]">
                            <div className="p-6 border-b border-border/50 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <MessageSquare className="text-primary" size={20} />
                                    <h2 className="text-sm font-black uppercase tracking-[0.3em] text-foreground">War_Room_Feed</h2>
                                </div>
                                <span className="w-2 h-2 bg-success rounded-full animate-pulse shadow-neon-secondary" />
                            </div>
                            
                            {/* EMPTY STATE DU MUR */}
                            <div className="flex flex-col items-center justify-center py-20 opacity-50">
                                <ZapOff size={48} className="text-muted mb-4" />
                                <p className="font-code uppercase tracking-widest text-xs text-muted">No_Tactical_Data_Found</p>
                            </div>
                        </div>
                    </div>

                    {/* COLONNE SECONDAIRE (STATS & MEMBRES) */}
                    <div className="laptop:col-span-4 space-y-8">
                        {/* TRÉSORERIE */}
                        <div className="bg-gradient-to-br from-card/80 to-background border-neon border-purple-500/30 p-8 rounded-[2.5rem] shadow-glow relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition duration-500">
                                <Gem size={80} />
                            </div>
                            <h3 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                <Shield size={14} /> Vault_Status
                            </h3>
                            <p className="text-5xl font-heading font-black text-foreground mb-1">
                                {clanData?.details.treasury_orbs || 0}
                            </p>
                            <span className="text-xs font-code uppercase text-muted tracking-widest">Orbs_Secured</span>
                        </div>

                        {/* LISTE MEMBRES */}
                        <div className="bg-card/30 backdrop-glass border border-border rounded-[2.5rem] p-6">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-6 pl-2 flex items-center gap-2">
                                <Users size={14} /> Active_Operatives
                            </h3>
                            <div className="space-y-4 max-h-[500px] overflow-y-auto scrollbar-gaming pr-2">
                                <ClanMemberList 
                                    members={clanData?.members || []} 
                                    userRank={clanData?.members.find(m => m.character_id === character.id)?.rank} 
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}