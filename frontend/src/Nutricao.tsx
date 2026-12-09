import { useEffect, useState } from 'react';

// VARIÁVEL ADICIONADA
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

interface Metas {
    caloriasAlvo: number;
    proteinas: number;
    carboidratos: number;
    gorduras: number;
}

export default function Nutricao({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [metas, setMetas] = useState<Metas | null>(null);
    const [erro, setErro] = useState('');

    useEffect(() => {
        // FETCH CORRIGIDO
        fetch(`${API_URL}/api/nutricao/metas`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(async res => {
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text);
                }
                return res.json();
            })
            .then(data => setMetas(data))
            .catch(err => setErro(err.message));
    }, [token]);

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Minhas Metas Nutricionais</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {erro && <div className="bg-red-500 text-white p-3 rounded mb-4 text-center">{erro}</div>}

                {metas && (
                    <div className="flex flex-col gap-4">
                        <div className="bg-blue-600 p-6 rounded-lg text-center shadow-lg">
                            <p className="text-lg text-blue-200 mb-1">Meta Calórica Diária</p>
                            <h3 className="text-4xl font-bold">{metas.caloriasAlvo} <span className="text-2xl">kcal</span></h3>
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="bg-gray-700 p-4 rounded-lg shadow">
                                <p className="text-sm text-gray-400 mb-1">Proteínas</p>
                                <h4 className="text-2xl font-bold text-red-400">{metas.proteinas}g</h4>
                            </div>
                            <div className="bg-gray-700 p-4 rounded-lg shadow">
                                <p className="text-sm text-gray-400 mb-1">Carboidratos</p>
                                <h4 className="text-2xl font-bold text-yellow-400">{metas.carboidratos}g</h4>
                            </div>
                            <div className="bg-gray-700 p-4 rounded-lg shadow">
                                <p className="text-sm text-gray-400 mb-1">Gorduras</p>
                                <h4 className="text-2xl font-bold text-green-400">{metas.gorduras}g</h4>
                            </div>
                        </div>

                        <p className="text-xs text-gray-500 text-center mt-4">
                            *Cálculos baseados na fórmula Mifflin-St Jeor e no seu perfil físico.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}