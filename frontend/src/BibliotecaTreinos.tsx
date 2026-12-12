import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

interface FichaPronta {
    id: number;
    nome: string;
    nivel: string;
    objetivo: string;
    exercicios: any[];
}

export default function BibliotecaTreinos({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [fichas, setFichas] = useState<FichaPronta[]>([]);
    const [mensagem, setMensagem] = useState('');

    useEffect(() => {
        fetch(`${API_URL}/api/fichas-prontas`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => setFichas(data))
            .catch(err => console.error(err));
    }, [token]);

    const copiarFicha = async (id: number) => {
        try {
            const response = await fetch(`${API_URL}/api/fichas-prontas/${id}/copiar`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error('Erro ao copiar');

            setMensagem('Ficha copiada com sucesso! Vá em "Meus Treinos" para vê-la.');
            setTimeout(() => setMensagem(''), 4000);
        } catch (error) {
            setMensagem('Erro ao copiar a ficha.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-5xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-yellow-500">📚 Biblioteca de Treinos</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {mensagem && <div className="bg-green-600 p-3 rounded mb-4 text-center font-bold">{mensagem}</div>}

                <p className="text-gray-400 mb-6 text-sm">
                    Escolha um treino montado por especialistas e adicione à sua conta com apenas um clique.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {fichas.map(ficha => (
                        <div key={ficha.id} className="bg-gray-700 p-6 rounded-xl border-l-4 border-yellow-500 flex flex-col justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">{ficha.nome}</h3>
                                <p className="text-xs text-gray-400 mb-1">Nível: <strong>{ficha.nivel}</strong></p>
                                <p className="text-xs text-gray-400 mb-4">Objetivo: <strong>{ficha.objetivo}</strong></p>
                            </div>

                            <button
                                onClick={() => copiarFicha(ficha.id)}
                                className="w-full bg-yellow-500 hover:bg-yellow-400 text-black py-2 rounded-lg font-bold transition"
                            >
                                Adicionar aos Meus Treinos
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}