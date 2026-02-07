import { Crown, ShieldCheck, User, LogOut } from 'lucide-react';

const rankIcons = {
    'Chef': <Crown className="text-artisan" size={18} />,
    'Officier': <ShieldCheck className="text-aethel" size={18} />,
    'Membre': <User className="text-gray-400" size={18} />,
    'Recrue': <User className="text-gray-600" size={18} />
};

export default function ClanMemberList({ members, userRank }) {
    return (
        <div className="bg-gray-900/80 rounded-xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800 bg-black/20">
                <h3 className="font-bold text-white uppercase tracking-widest text-sm">Membres du Clan ({members.length})</h3>
            </div>
            <div className="divide-y divide-gray-800">
                {members.map((member) => (
                    <div key={member.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <img src={member.avatar_url || 'https://via.placeholder.com/40'} className="w-10 h-10 rounded-full border border-gray-700" alt="" />
                                <div className="absolute -bottom-1 -right-1 bg-dark rounded-full p-0.5">
                                    {rankIcons[member.rank]}
                                </div>
                            </div>
                            <div>
                                <p className="text-white font-bold text-sm">{member.character_name}</p>
                                <p className="text-[10px] text-gray-500 uppercase">NIV. {member.level} — {member.lineage}</p>
                            </div>
                        </div>
                        
                        {/* Actions pour le Chef (ex: bannir ou promouvoir) */}
                        {userRank === 'Chef' && member.rank !== 'Chef' && (
                            <button className="text-gray-600 hover:text-soldat transition">
                                <LogOut size={16} />
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}