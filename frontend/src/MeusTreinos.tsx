import { useEffect, useState } from 'react';

// VARIÁVEL ADICIONADA
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

interface ExercicioTreino {
    nomeExercicio: string;
    series: number;
    repeticoes: number;
    carga: number;
}

interface Treino {
    id: number;
    nomeFicha: string;
    exercicios: ExercicioTreino[];
}

export default function MeusTreinos({ token, onVoltar, onExecutar }: { token: string, onVoltar: () => void, onExecutar: (treino: Treino) => void }) {
    const [treinos, setTreinos] = useState<Treino[]>([]);
    const [mensagem, setMensagem] = useState('Carregando seus treinos...');

    useEffect(() => {
        // FETCH CORRIGIDO
        fetch(`${API_URL}/api/treinos`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => {
                if (!res.ok) throw new Error('Falha ao buscar treinos');
                return res.json();
            })
            .then(data => {
                setTreinos(data);
                setMensagem(data.length === 0 ? 'Você ainda não criou nenhuma ficha.' : '');
            })
            .catch(() => setMensagem('Erro ao carregar os treinos.'));
    }, [token]);

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-4xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Meus Treinos</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {mensagem && <p className="text-gray-400 mb-4">{mensagem}</p>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {treinos.map(treino => (
                        <div key={treino.id} className="bg-gray-700 p-5 rounded-lg shadow flex flex-col justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-blue-400 mb-3">{treino.nomeFicha}</h3>
                                <ul className="space-y-2 mb-4">
                                    {treino.exercicios.map((ex, index) => (
                                        <li key={index} className="text-sm text-gray-300 border-b border-gray-600 pb-1">
                                            <span className="font-semibold text-white">{ex.nomeExercicio}</span> <br/>
                                            {ex.series} séries x {ex.repeticoes} reps | {ex.carga} kg
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <button
                                onClick={() => onExecutar(treino)}
                                className="w-full mt-2 bg-green-600 hover:bg-green-500 py-2 rounded font-bold transition"
                            >
                                Iniciar Treino
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}