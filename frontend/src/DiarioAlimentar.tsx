import { useEffect, useState } from 'react';

interface Alimento {
    id: number;
    nome: string;
    caloriasPor100g: number;
    proteinasPor100g: number;
    carboidratosPor100g: number;
    gordurasPor100g: number;
}

interface Refeicao {
    id: number;
    nomeAlimento: string;
    quantidadeGramas: number;
    calorias: number;
    proteinas: number;
    carboidratos: number;
    gorduras: number;
}

export default function DiarioAlimentar({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [alimentos, setAlimentos] = useState<Alimento[]>([]);
    const [refeicoes, setRefeicoes] = useState<Refeicao[]>([]);

    const [alimentoSelecionado, setAlimentoSelecionado] = useState('');
    const [quantidade, setQuantidade] = useState('100');
    const [mensagem, setMensagem] = useState('');

    const carregarDados = () => {
        // Busca catálogo de alimentos
        fetch('/api/alimentacao/alimentos', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => {
                setAlimentos(data);
                if (data.length > 0) setAlimentoSelecionado(data[0].id.toString());
            });

        // Busca o que já foi comido hoje
        fetch('/api/alimentacao/hoje', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => setRefeicoes(data));
    };

    useEffect(() => {
        carregarDados();
    }, [token]);

    const adicionarRefeicao = async () => {
        try {
            const response = await fetch('/api/alimentacao/registrar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    alimentoId: Number(alimentoSelecionado),
                    quantidadeGramas: Number(quantidade)
                })
            });

            if (!response.ok) throw new Error('Erro ao registrar');

            setMensagem('Alimento adicionado!');
            setTimeout(() => setMensagem(''), 2000);
            carregarDados(); // Atualiza a lista
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        }
    };

    // Cálculos totais do dia
    const totais = refeicoes.reduce((acc, ref) => ({
        calorias: acc.calorias + ref.calorias,
        proteinas: acc.proteinas + ref.proteinas,
        carboidratos: acc.carboidratos + ref.carboidratos,
        gorduras: acc.gorduras + ref.gorduras,
    }), { calorias: 0, proteinas: 0, carboidratos: 0, gorduras: 0 });

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-5xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Diário Alimentar (Hoje)</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {mensagem && <div className="bg-green-600 text-white p-2 rounded mb-4 text-sm text-center">{mensagem}</div>}

                <div className="flex flex-col md:flex-row gap-6">
                    {/* Lado Esquerdo: Adicionar Comida */}
                    <div className="w-full md:w-1/3 bg-gray-700 p-5 rounded-lg h-fit">
                        <h3 className="text-lg font-bold mb-4 text-orange-300">O que você comeu?</h3>

                        <label className="text-xs text-gray-400">Alimento</label>
                        <select className="w-full p-2 rounded bg-gray-600 mt-1 mb-3" value={alimentoSelecionado} onChange={e => setAlimentoSelecionado(e.target.value)}>
                            {alimentos.map(al => (
                                <option key={al.id} value={al.id}>{al.nome}</option>
                            ))}
                        </select>

                        <label className="text-xs text-gray-400">Quantidade (gramas)</label>
                        <input type="number" className="w-full p-2 rounded bg-gray-600 mt-1 mb-4" value={quantidade} onChange={e => setQuantidade(e.target.value)} />

                        <button onClick={adicionarRefeicao} className="w-full bg-orange-600 hover:bg-orange-500 p-2 rounded font-bold transition">
                            + Adicionar Refeição
                        </button>
                    </div>

                    {/* Lado Direito: Lista e Totais */}
                    <div className="w-full md:w-2/3">
                        <div className="bg-gray-700 p-4 rounded-lg mb-4 flex justify-between text-center border-l-4 border-blue-500">
                            <div>
                                <p className="text-xs text-gray-400">Calorias</p>
                                <p className="font-bold text-orange-400">{totais.calorias.toFixed(0)} kcal</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">Proteínas</p>
                                <p className="font-bold text-red-400">{totais.proteinas.toFixed(1)}g</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">Carboidratos</p>
                                <p className="font-bold text-yellow-400">{totais.carboidratos.toFixed(1)}g</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">Gorduras</p>
                                <p className="font-bold text-green-400">{totais.gorduras.toFixed(1)}g</p>
                            </div>
                        </div>

                        <div className="bg-gray-700 p-4 rounded-lg">
                            <h3 className="text-lg font-bold mb-3 text-gray-200">Refeições de Hoje</h3>
                            {refeicoes.length === 0 ? (
                                <p className="text-sm text-gray-400">Nenhum alimento registrado hoje.</p>
                            ) : (
                                <ul className="space-y-2 max-h-80 overflow-y-auto pr-2">
                                    {refeicoes.map(ref => (
                                        <li key={ref.id} className="bg-gray-800 p-3 rounded text-sm flex justify-between items-center border-l-2 border-gray-600">
                                            <div>
                                                <strong className="text-white block">{ref.nomeAlimento}</strong>
                                                <span className="text-xs text-gray-400">{ref.quantidadeGramas}g</span>
                                            </div>
                                            <div className="text-right text-xs">
                                                <p className="text-orange-400 font-bold">{ref.calorias.toFixed(0)} kcal</p>
                                                <p className="text-gray-400">P: {ref.proteinas.toFixed(1)} | C: {ref.carboidratos.toFixed(1)} | G: {ref.gorduras.toFixed(1)}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}