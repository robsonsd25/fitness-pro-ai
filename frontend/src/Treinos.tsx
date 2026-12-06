import { useEffect, useState } from 'react';

interface Exercicio {
    id: number;
    nome: string;
    grupoMuscular: string;
    equipamento: string;
}

interface ItemTreino {
    exercicioId: number;
    nomeExercicio: string;
    series: number;
    repeticoes: number;
    carga: number;
}

export default function Treinos({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [nomeFicha, setNomeFicha] = useState('');
    const [exerciciosDisponiveis, setExerciciosDisponiveis] = useState<Exercicio[]>([]);

    const [exercicioSelecionado, setExercicioSelecionado] = useState('');
    const [series, setSeries] = useState('3');
    const [repeticoes, setRepeticoes] = useState('12');
    const [carga, setCarga] = useState('0');

    const [ficha, setFicha] = useState<ItemTreino[]>([]);
    const [mensagem, setMensagem] = useState('');

    useEffect(() => {
        fetch('/api/exercicios', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                setExerciciosDisponiveis(data);
                if (data.length > 0) setExercicioSelecionado(data[0].id.toString());
            })
            .catch(err => console.error('Erro ao buscar exercícios', err));
    }, [token]);

    const adicionarExercicio = () => {
        if (!exercicioSelecionado) return;

        const exercicioObj = exerciciosDisponiveis.find(e => e.id === Number(exercicioSelecionado));
        if (!exercicioObj) return;

        const novoItem: ItemTreino = {
            exercicioId: exercicioObj.id,
            nomeExercicio: exercicioObj.nome,
            series: Number(series),
            repeticoes: Number(repeticoes),
            carga: Number(carga)
        };

        setFicha([...ficha, novoItem]);
    };

    const removerExercicio = (index: number) => {
        const novaFicha = [...ficha];
        novaFicha.splice(index, 1);
        setFicha(novaFicha);
    };

    const salvarFicha = async () => {
        if (!nomeFicha || ficha.length === 0) {
            setMensagem('Preencha o nome da ficha e adicione pelo menos um exercício.');
            return;
        }

        try {
            const payload = {
                nomeFicha,
                exercicios: ficha.map(item => ({
                    exercicioId: item.exercicioId,
                    series: item.series,
                    repeticoes: item.repeticoes,
                    carga: item.carga
                }))
            };

            const response = await fetch('/api/treinos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                if (response.status === 403 || response.status === 401) {
                    throw new Error("Sessão expirada. Faça login novamente.");
                }
                throw new Error(`Erro ao salvar. Status: ${response.status}`);
            }

            setMensagem('Ficha de treino salva com sucesso!');
            setNomeFicha('');
            setFicha([]);
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-4xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Montar Ficha de Treino</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {mensagem && <div className="bg-blue-600 text-white p-2 rounded mb-4 text-sm text-center">{mensagem}</div>}

                <div className="mb-6">
                    <label className="text-sm text-gray-400">Nome da Ficha (ex: Treino A - Superior)</label>
                    <input
                        type="text"
                        className="w-full p-3 rounded bg-gray-700 mt-1 text-lg"
                        value={nomeFicha}
                        onChange={e => setNomeFicha(e.target.value)}
                        placeholder="Digite o nome da ficha..."
                    />
                </div>

                <div className="bg-gray-700 p-4 rounded-lg flex flex-wrap gap-4 items-end mb-6">
                    <div className="flex-1 min-w-[200px]">
                        <label className="text-xs text-gray-400">Exercício</label>
                        <select className="w-full p-2 rounded bg-gray-600 mt-1" value={exercicioSelecionado} onChange={e => setExercicioSelecionado(e.target.value)}>
                            {exerciciosDisponiveis.map(ex => (
                                <option key={ex.id} value={ex.id}>{ex.nome} ({ex.grupoMuscular})</option>
                            ))}
                        </select>
                    </div>
                    <div className="w-20">
                        <label className="text-xs text-gray-400">Séries</label>
                        <input type="number" className="w-full p-2 rounded bg-gray-600 mt-1" value={series} onChange={e => setSeries(e.target.value)} />
                    </div>
                    <div className="w-20">
                        <label className="text-xs text-gray-400">Reps</label>
                        <input type="number" className="w-full p-2 rounded bg-gray-600 mt-1" value={repeticoes} onChange={e => setRepeticoes(e.target.value)} />
                    </div>
                    <div className="w-24">
                        <label className="text-xs text-gray-400">Carga (kg)</label>
                        <input type="number" className="w-full p-2 rounded bg-gray-600 mt-1" value={carga} onChange={e => setCarga(e.target.value)} />
                    </div>
                    <button onClick={adicionarExercicio} className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded font-bold h-[42px] transition">
                        + Adicionar
                    </button>
                </div>

                <div className="mb-6">
                    <h3 className="text-lg font-bold mb-2">Exercícios nesta ficha:</h3>
                    {ficha.length === 0 ? (
                        <p className="text-gray-500">Nenhum exercício adicionado ainda.</p>
                    ) : (
                        <ul className="space-y-2">
                            {ficha.map((item, index) => (
                                <li key={index} className="bg-gray-700 p-3 rounded flex justify-between items-center">
                                    <span><strong>{item.nomeExercicio}</strong> - {item.series}x{item.repeticoes} | {item.carga}kg</span>
                                    <button onClick={() => removerExercicio(index)} className="text-red-400 hover:text-red-300">Remover</button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <button onClick={salvarFicha} className="w-full bg-blue-600 hover:bg-blue-500 p-3 rounded font-bold text-lg transition">
                    Salvar Ficha de Treino
                </button>
            </div>
        </div>
    );
}