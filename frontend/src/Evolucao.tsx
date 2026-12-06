import { useEffect, useState } from 'react';

interface RegistroEvolucao {
    id: number;
    dataRegistro: string;
    peso: number;
    braco: number;
    peito: number;
    cintura: number;
}

export default function Evolucao({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [historico, setHistorico] = useState<RegistroEvolucao[]>([]);
    const [peso, setPeso] = useState('');
    const [braco, setBraco] = useState('');
    const [peito, setPeito] = useState('');
    const [cintura, setCintura] = useState('');
    const [mensagem, setMensagem] = useState('');

    const carregarHistorico = () => {
        fetch('/api/evolucao', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setHistorico(data))
            .catch(err => console.error(err));
    };

    useEffect(() => {
        carregarHistorico();
    }, [token]);

    const salvarRegistro = async (e: React.FormEvent) => {
        e.preventDefault();
        setMensagem('');

        try {
            const response = await fetch('/api/evolucao', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    peso: Number(peso),
                    braco: Number(braco),
                    peito: Number(peito),
                    cintura: Number(cintura)
                })
            });

            if (!response.ok) throw new Error('Erro ao salvar evolução');

            setMensagem('Medidas registradas com sucesso!');
            setPeso(''); setBraco(''); setPeito(''); setCintura('');
            carregarHistorico(); // Atualiza a lista
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-4xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Minha Evolução</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {mensagem && <div className="bg-blue-600 text-white p-2 rounded mb-4 text-sm text-center">{mensagem}</div>}

                <div className="flex flex-col md:flex-row gap-8">
                    {/* Formulário de Cadastro */}
                    <div className="flex-1 bg-gray-700 p-6 rounded-lg">
                        <h3 className="text-lg font-bold mb-4 text-blue-300">Registrar Hoje</h3>
                        <form onSubmit={salvarRegistro} className="flex flex-col gap-3">
                            <div>
                                <label className="text-xs text-gray-400">Peso (kg)</label>
                                <input type="number" step="0.1" required className="w-full p-2 rounded bg-gray-600 mt-1" value={peso} onChange={e => setPeso(e.target.value)} />
                            </div>
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <label className="text-xs text-gray-400">Braço (cm)</label>
                                    <input type="number" step="0.1" required className="w-full p-2 rounded bg-gray-600 mt-1" value={braco} onChange={e => setBraco(e.target.value)} />
                                </div>
                                <div className="flex-1">
                                    <label className="text-xs text-gray-400">Peito (cm)</label>
                                    <input type="number" step="0.1" required className="w-full p-2 rounded bg-gray-600 mt-1" value={peito} onChange={e => setPeito(e.target.value)} />
                                </div>
                                <div className="flex-1">
                                    <label className="text-xs text-gray-400">Cintura (cm)</label>
                                    <input type="number" step="0.1" required className="w-full p-2 rounded bg-gray-600 mt-1" value={cintura} onChange={e => setCintura(e.target.value)} />
                                </div>
                            </div>
                            <button type="submit" className="bg-green-600 hover:bg-green-500 p-2 rounded font-bold mt-4 transition">
                                Salvar Medidas
                            </button>
                        </form>
                    </div>

                    {/* Histórico */}
                    <div className="flex-1 bg-gray-700 p-6 rounded-lg">
                        <h3 className="text-lg font-bold mb-4 text-emerald-300">Histórico</h3>
                        {historico.length === 0 ? (
                            <p className="text-sm text-gray-400">Nenhuma medida registrada.</p>
                        ) : (
                            <ul className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                {[...historico].reverse().map(evo => (
                                    <li key={evo.id} className="bg-gray-800 p-3 rounded text-sm flex justify-between items-center">
                                        <div>
                                            <span className="text-gray-400 block text-xs">{new Date(evo.dataRegistro).toLocaleDateString('pt-BR')}</span>
                                            <strong className="text-blue-300">Peso: {evo.peso}kg</strong>
                                        </div>
                                        <div className="text-right text-xs text-gray-300">
                                            <p>Braço: {evo.braco}cm</p>
                                            <p>Peito: {evo.peito}cm</p>
                                            <p>Cintura: {evo.cintura}cm</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}