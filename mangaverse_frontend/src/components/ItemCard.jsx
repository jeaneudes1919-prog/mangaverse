import { Coins, User, Hammer } from 'lucide-react';
import { rarityStyles } from '../utils/rarityStyles';

export default function ItemCard({ item, onBuy }) {
    const style = rarityStyles[item.rarity] || rarityStyles['Commun'];

    return (
        <div className={`p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${style}`}>
            <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-bold uppercase tracking-tighter opacity-70">
                    {item.rarity}
                </span>
                <div className="flex items-center gap-1 text-artisan font-bold">
                    <Coins size={14} />
                    <span>{item.price}</span>
                </div>
            </div>

            <div className="aspect-square bg-black/40 rounded-lg mb-4 flex items-center justify-center border border-white/5">
                {/* Plus tard, on mettra l'image de l'objet ici */}
                <Hammer size={40} className="opacity-20" />
            </div>

            <h3 className="text-lg font-black uppercase mb-1 truncate">{item.name}</h3>
            
            <div className="flex items-center gap-2 text-[10px] text-gray-500 mb-4">
                <User size={12} />
                <span>Forgé par <span className="text-gray-300">{item.creator_name}</span></span>
            </div>

            <button 
                onClick={() => onBuy(item.id, item.price)}
                className="w-full py-2 bg-white/10 hover:bg-white text-white hover:text-black font-bold rounded transition-colors duration-200 text-sm"
            >
                ACHETER
            </button>
        </div>
    );
}