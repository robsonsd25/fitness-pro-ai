import { useState } from 'react';

interface ExercicioTreino {
    nomeExercicio: string;
    series: number;
    repeticoes: number;
    carga: number;
    exercicioId?: number; // Precisamos do ID para o backend
}

interface Treino {
    id: number;
    nomeFicha: string;
    exercicios: ExercicioTreino[];
}

interface Registro {
    exercicioId: number;
    seriesFeitas: number;
    repeticoesFeitas: number;
    cargaUsada: number;
}

export default function ExecutarTreino({ treino, token, onVoltar, onConcluido }: { treino: Treino, token: string, onVoltar: () => void, onConcluido: () => void }) {
    const [mensagem, setMensagem] = useState('');

    // Transforma os exercícios da ficha em registros que o usuário pode editar
    const [registros, setRegistros] = useState<Registro[]>(
        treino.exercicios.map(ex => ({
            exercicioId: ex.exercicioId || 0,
            seriesFeitas: ex.series,
            repeticoesFeitas: ex.repeticoes,
            cargaUsada: ex.carga
        }))
    );

    // Nota: Para isso funcionar 100%, o DTO DadosListagemExercicioTreino no backend
    // precisa retornar o ID do exercício. Vamos ajustar isso no backend em seguida!

    const handleChange = (index: number, campo: keyof Registro, valor: number) => {
        const novosRegistros = [...registros];
        novosRegistros[index][campo] = valor;
        setRegistros(novosRegistros);
    };

    const salvarExecucao = async () => {
        try {
            const response = await fetch('/api/sessoes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    treinoId: treino.id,
                    registros: registros
                })
            });

            if (!response.ok) throw new Error('Erro ao registrar o treino');

            setMensagem('Treino concluído com sucesso!');
            setTimeout(() => onConcluido(), 1500); // Volta para o histórico após 1.5s
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Executando: {treino.nomeFicha}</h2>
                    <button onClick={onVoltar} className="text-sm text-red-400 hover:underline">Cancelar</button>
                </div>

                {mensagem && <div className="bg-green-500 text-white p-3 rounded mb-4 text-center font-bold">{mensagem}</div>}

                <div className="flex flex-col gap-4 mb-8">
                    {treino.exercicios.map((ex, index) => (
                        <div key={index} className="bg-gray-700 p-4 rounded-lg">
                            <h3 className="font-bold text-blue-300 mb-2">{ex.nomeExercicio}</h3>
                            <div className="flex gap-4">
                                <div>
                                    <label className="text-xs text-gray-400">Séries Feitas</label>
                                    <input
                                        type="number"
                                        className="w-full p-2 rounded bg-gray-600 mt-1"
                                        value={registros[index].seriesFeitas}
                                        onChange={e => handleChange(index, 'seriesFeitas', Number(e.target.value))}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400">Reps Feitas</label>
                                    <input
                                        type="number"
                                        className="w-full p-2 rounded bg-gray-600 mt-1"
                                        value={registros[index].repeticoesFeitas}
                                        onChange={e => handleChange(index, 'repeticoesFeitas', Number(e.target.value))}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400">Carga Usada (kg)</label>
                                    <input
                                        type="number"
                                        className="w-full p-2 rounded bg-gray-600 mt-1"
                                        value={registros[index].cargaUsada}
                                        onChange={e => handleChange(index, 'cargaUsada', Number(e.target.value))}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <button onClick={salvarExecucao} className="w-full bg-green-600 hover:bg-green-500 p-3 rounded font-bold text-lg transition">
                    Finalizar e Salvar Treino
                </button>
            </div>
        </div>
    );
}