import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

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
    const [altura, setAltura] = useState<number>(0);

    const [peso, setPeso] = useState('');
    const [braco, setBraco] = useState('');
    const [peito, setPeito] = useState('');
    const [cintura, setCintura] = useState('');
    const [mensagem, setMensagem] = useState('');

    const carregarDados = () => {
        // 1. Busca o histórico de evolução
        fetch('/api/evolucao', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setHistorico(data))
            .catch(err => console.error(err));

        // 2. Busca o perfil para pegar a altura
        fetch('/api/perfil', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => {
                if(res.ok) return res.json();
                return null;
            })
            .then(data => {
                if (data && data.altura) setAltura(data.altura);
            })
            .catch(() => {});
    };

    useEffect(() => {
        carregarDados();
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
            carregarDados();
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        }
    };

    // Formata os dados e CALCULA O IMC para o gráfico
    const dadosGrafico = historico.map(item => {
        const dataFormatada = new Date(item.dataRegistro).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

        // Cálculo do IMC: peso / (altura * altura)
        // Se a altura não estiver preenchida no perfil, o IMC fica 0
        const imcCalculado = altura > 0 ? Number((item.peso / (altura * altura)).toFixed(1)) : 0;

        return {
            data: dataFormatada,
            Peso: item.peso,
            Cintura: item.cintura,
            IMC: imcCalculado
        };
    });

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-6xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Minha Evolução</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {mensagem && <div className="bg-blue-600 text-white p-2 rounded mb-4 text-sm text-center">{mensagem}</div>}

                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Formulário */}
                    <div className="w-full lg:w-1/3 bg-gray-700 p-6 rounded-lg h-fit">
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

                    {/* Gráfico e Lista */}
                    <div className="w-full lg:w-2/3 flex flex-col gap-6">
                        <div className="bg-gray-700 p-6 rounded-lg h-96">
                            <h3 className="text-lg font-bold mb-4 text-emerald-300">Linha do Tempo (Peso, Cintura e IMC)</h3>
                            {historico.length === 0 ? (
                                <div className="flex items-center justify-center h-full text-gray-400">
                                    Registre suas medidas para gerar o gráfico.
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={dadosGrafico} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
                                        <XAxis dataKey="data" stroke="#9CA3AF" />

                                        {/* Eixo Y1: Peso */}
                                        <YAxis yAxisId="left" stroke="#F87171" domain={['dataMin - 2', 'dataMax + 2']} />
                                        {/* Eixo Y2: Cintura */}
                                        <YAxis yAxisId="right" orientation="right" stroke="#34D399" domain={['dataMin - 5', 'dataMax + 5']} />
                                        {/* Eixo Y3: IMC (Fica invisível para não poluir, mas dá a escala correta) */}
                                        <YAxis yAxisId="imc" hide domain={[15, 35]} />

                                        <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#fff' }} />
                                        <Legend />

                                        <Line yAxisId="left" type="monotone" dataKey="Peso" stroke="#F87171" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                                        <Line yAxisId="right" type="monotone" dataKey="Cintura" stroke="#34D399" strokeWidth={3} dot={{ r: 5 }} />

                                        {/* NOVA LINHA DO IMC */}
                                        <Line yAxisId="imc" type="monotone" dataKey="IMC" stroke="#FBBF24" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 4 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        <div className="bg-gray-700 p-6 rounded-lg">
                            <h3 className="text-lg font-bold mb-4 text-gray-200">Últimos Registros</h3>
                            {historico.length === 0 ? (
                                <p className="text-sm text-gray-400">Nenhuma medida registrada.</p>
                            ) : (
                                <ul className="space-y-2 max-h-48 overflow-y-auto pr-2">
                                    {[...historico].reverse().map(evo => {
                                        const imc = altura > 0 ? (evo.peso / (altura * altura)).toFixed(1) : '--';
                                        return (
                                            <li key={evo.id} className="bg-gray-800 p-3 rounded text-sm flex justify-between items-center">
                                                <div>
                                                    <span className="text-gray-400 block text-xs">{new Date(evo.dataRegistro).toLocaleDateString('pt-BR')}</span>
                                                    <strong className="text-blue-300">Peso: {evo.peso}kg</strong>
                                                    <span className="ml-2 text-xs bg-yellow-500/20 text-yellow-500 py-0.5 px-2 rounded-full">IMC: {imc}</span>
                                                </div>
                                                <div className="text-right text-xs text-gray-300">
                                                    <p>Braço: {evo.braco}cm | Peito: {evo.peito}cm</p>
                                                    <p>Cintura: {evo.cintura}cm</p>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}