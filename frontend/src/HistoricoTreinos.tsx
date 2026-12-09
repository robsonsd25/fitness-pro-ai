import { useEffect, useState } from 'react';

// VARIÁVEL ADICIONADA
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

interface Registro {
    nomeExercicio: string;
    seriesFeitas: number;
    repeticoesFeitas: number;
    cargaUsada: number;
}

interface Sessao {
    id: number;
    dataHora: string;
    nomeFicha: string;
    registros: Registro[];
}

export default function HistoricoTreinos({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [sessoes, setSessoes] = useState<Sessao[]>([]);
    const [mensagem, setMensagem] = useState('Carregando histórico...');

    useEffect(() => {
        // FETCH CORRIGIDO
        fetch(`${API_URL}/api/sessoes`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(async res => {
                if (!res.ok) {
                    const errorText = await res.text();
                    throw new Error(`Status ${res.status}: ${errorText}`);
                }
                return res.json();
            })
            .then(data => {
                setSessoes(data);
                setMensagem(data.length === 0 ? 'Você ainda não concluiu nenhum treino.' : '');
            })
            .catch((err) => {
                console.error("ERRO DETALHADO:", err.message);
                setMensagem(`Erro: ${err.message}`);
            });
    }, [token]);

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-4xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Histórico de Treinos</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {mensagem && <p className="text-gray-400 mb-4">{mensagem}</p>}

                <div className="flex flex-col gap-4">
                    {sessoes.map(sessao => (
                        <div key={sessao.id} className="bg-gray-700 p-5 rounded-lg shadow border-l-4 border-green-500">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-xl font-bold text-white">{sessao.nomeFicha}</h3>
                                <span className="text-sm text-gray-400">
                                    {new Date(sessao.dataHora).toLocaleString('pt-BR')}
                                </span>
                            </div>

                            <ul className="space-y-1">
                                {sessao.registros.map((reg, index) => (
                                    <li key={index} className="text-sm text-gray-300">
                                        <span className="font-semibold text-blue-300">{reg.nomeExercicio}</span>:
                                        {reg.seriesFeitas} séries x {reg.repeticoesFeitas} reps |
                                        <span className="font-bold text-green-400"> {reg.cargaUsada} kg</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}