import { useEffect, useState, useContext } from 'react';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';
import { AuthContext } from '../context/AuthContext';
import { Coins } from 'lucide-react';

export default function Marketplace() {
    const [items, setItems] = useState([]);
    const { character, setCharacter } = useContext(AuthContext);

    const fetchMarket = async () => {
        try {
            // Note: On crée une petite route GET /api/items/market au besoin
            const res = await api.get('/items/market');
            setItems(res.data);
        } catch (err) {
            console.error("Erreur marché");
        }
    };

    const handleBuy = async (marketId, price) => {
        if (character.aethel_orbs < price) {
            return alert("Orbes d'Aethel insuffisants ! Va farmer un peu.");
        }

        if (window.confirm(`Confirmer l'achat pour ${price} Orbes ?`)) {
            try {
                await api.post('/items/buy', { marketId });
                alert("Acquisition réussie !");
                // Mise à jour locale du solde du joueur
                setCharacter({ ...character, aethel_orbs: character.aethel_orbs - price });
                fetchMarket(); // Rafraîchir la liste
            } catch (err) {
                alert(err.response?.data?.message || "La transaction a échoué.");
            }
        }
    };

    useEffect(() => { fetchMarket(); }, []);

    return (
        <div className="min-h-screen bg-dark p-8 text-white">
            <header className="max-w-7xl mx-auto flex justify-between items-end mb-12 border-b border-gray-800 pb-6">
                <div>
                    <h1 className="text-5xl font-black italic tracking-tighter">MARCHÉ <span className="text-artisan">NOIR</span></h1>
                    <p className="text-gray-500 font-mono text-sm mt-2">Échanges d'équipements infusés à l'Aethel</p>
                </div>
                <div className="text-right">
                    <p className="text-[10px] text-gray-500 uppercase">Ton Solde</p>
                    <div className="flex items-center gap-2 text-2xl font-black text-artisan">
                        <Coins size={24} />
                        <span>{character?.aethel_orbs || 0}</span>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {items.length > 0 ? (
                    items.map(item => (
                        <ItemCard key={item.id} item={item} onBuy={handleBuy} />
                    ))
                ) : (
                    <div className="col-span-full py-20 text-center text-gray-600 border-2 border-dashed border-gray-900 rounded-2xl">
                        <p>Le marché est vide. Les Artisans dorment-ils ?</p>
                    </div>
                )}
            </div>
        </div>
    );
}