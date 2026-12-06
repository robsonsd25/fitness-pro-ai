import { useEffect, useState } from 'react';

interface ExercicioTreino {
    exercicioId: number;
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

interface Registro {
    exercicioId: number;
    seriesFeitas: number;
    repeticoesFeitas: number;
    cargaUsada: number;
}

export default function ExecutarTreino({ treino, token, onVoltar, onConcluido }: { treino: Treino, token: string, onVoltar: () => void, onConcluido: () => void }) {
    const [mensagem, setMensagem] = useState('');
    const [historicoAnterior, setHistoricoAnterior] = useState<Record<number, number>>({});

    // Estados do Cronômetro
    const [cronometro, setCronometro] = useState<number>(0);
    const [timerAtivo, setTimerAtivo] = useState(false);
    const [pausado, setPausado] = useState(false);

    const [registros, setRegistros] = useState<Registro[]>(
        treino.exercicios.map(ex => ({
            exercicioId: ex.exercicioId,
            seriesFeitas: ex.series,
            repeticoesFeitas: ex.repeticoes,
            cargaUsada: ex.carga
        }))
    );

    // Busca o histórico para comparar as cargas
    useEffect(() => {
        fetch('/api/sessoes', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => {
                if (data.length > 0) {
                    // Pega a sessão mais recente que tenha o mesmo treino
                    const ultimaSessao = data.find((s: any) => s.nomeFicha === treino.nomeFicha);
                    if (ultimaSessao) {
                        const mapaCargas: Record<number, number> = {};
                        ultimaSessao.registros.forEach((reg: any) => {
                            mapaCargas[reg.exercicioId] = reg.cargaUsada;
                        });
                        setHistoricoAnterior(mapaCargas);
                    }
                }
            }).catch(() => {});
    }, [token, treino.nomeFicha]);

    // Lógica do Cronômetro
    useEffect(() => {
        let interval: any = null;
        if (timerAtivo && !pausado && cronometro > 0) {
            interval = setInterval(() => {
                setCronometro(prev => prev - 1);
            }, 1000);
        } else if (cronometro === 0) {
            setTimerAtivo(false);
        }
        return () => clearInterval(interval);
    }, [timerAtivo, pausado, cronometro]);

    const iniciarDescanso = () => {
        setCronometro(60); // 60 segundos de descanso
        setTimerAtivo(true);
        setPausado(false);
    };

    const handleChange = (index: number, campo: keyof Registro, valor: number) => {
        const novosRegistros = [...registros];
        novosRegistros[index][campo] = valor;
        setRegistros(novosRegistros);
    };

    const salvarExecucao = async () => {
        try {
            const response = await fetch('/api/sessoes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ treinoId: treino.id, registros: registros })
            });

            if (!response.ok) throw new Error('Erro ao registrar o treino');
            setMensagem('Treino concluído com sucesso!');
            setTimeout(() => onConcluido(), 1500);
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white relative">

            {/* Cronômetro Flutuante */}
            {timerAtivo && (
                <div className="fixed top-4 right-4 bg-gray-800 border-2 border-yellow-500 rounded-xl p-4 shadow-2xl z-50 flex flex-col items-center">
                    <p className="text-xs text-gray-400 mb-1">Descanso</p>
                    <p className="text-4xl font-bold text-yellow-500">{cronometro}s</p>
                    <button onClick={() => setPausado(!pausado)} className="mt-2 text-sm bg-gray-700 px-4 py-1 rounded hover:bg-gray-600">
                        {pausado ? 'Retomar' : 'Pausar'}
                    </button>
                </div>
            )}

            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-3xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-yellow-500">Executando: {treino.nomeFicha}</h2>
                    <button onClick={onVoltar} className="text-sm text-red-400 hover:underline">Cancelar</button>
                </div>

                {mensagem && <div className="bg-green-600 text-white p-3 rounded mb-4 text-center font-bold">{mensagem}</div>}

                <div className="flex flex-col gap-4 mb-8">
                    {treino.exercicios.map((ex, index) => (
                        <div key={index} className="bg-gray-700 p-4 rounded-lg border-l-4 border-blue-500">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="font-bold text-lg text-blue-300">{ex.nomeExercicio}</h3>
                                {historicoAnterior[ex.exercicioId] !== undefined && (
                                    <span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded">
                    Última vez: <strong>{historicoAnterior[ex.exercicioId]} kg</strong>
                  </span>
                                )}
                            </div>

                            <div className="flex gap-4 items-end">
                                <div>
                                    <label className="text-xs text-gray-400">Séries</label>
                                    <input type="number" className="w-full p-2 rounded bg-gray-600 mt-1" value={registros[index].seriesFeitas} onChange={e => handleChange(index, 'seriesFeitas', Number(e.target.value))} />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400">Reps</label>
                                    <input type="number" className="w-full p-2 rounded bg-gray-600 mt-1" value={registros[index].repeticoesFeitas} onChange={e => handleChange(index, 'repeticoesFeitas', Number(e.target.value))} />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400">Carga (kg)</label>
                                    <input type="number" className="w-full p-2 rounded bg-gray-600 mt-1" value={registros[index].cargaUsada} onChange={e => handleChange(index, 'cargaUsada', Number(e.target.value))} />
                                </div>
                                <button
                                    onClick={iniciarDescanso}
                                    className="bg-yellow-600 hover:bg-yellow-500 px-4 py-2 rounded font-bold h-[42px] transition"
                                >
                                    ⏱️ Descansar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <button onClick={salvarExecucao} className="w-full bg-green-600 hover:bg-green-500 p-4 rounded font-bold text-lg transition">
                    Finalizar e Salvar Treino
                </button>
            </div>
        </div>
    );
}