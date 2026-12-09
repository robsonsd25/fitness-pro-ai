import { useState } from 'react';

// VARIÁVEL ADICIONADA AQUI
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

interface Analise {
    nome: string;
    calorias: number;
    proteinas: number;
    carboidratos: number;
    gorduras: number;
}

export default function AnaliseRefeicaoIA({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [imagem, setImagem] = useState<string | null>(null);
    const [analise, setAnalise] = useState<Analise | null>(null);
    const [carregando, setCarregando] = useState(false);
    const [mensagem, setMensagem] = useState('');

    const handleImagem = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setImagem(reader.result as string);
            setAnalise(null);
            setMensagem('');
        };
        reader.readAsDataURL(file);
    };

    const analisarImagem = async () => {
        if (!imagem) return;
        setCarregando(true);
        setMensagem('');

        try {
            // CORRIGIDO AQUI
            const response = await fetch(`${API_URL}/api/ia/analisar-refeicao`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ base64Image: imagem })
            });

            if (!response.ok) {
                const erro = await response.text();
                throw new Error(erro);
            }

            const data = await response.json();
            setAnalise(data);
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        } finally {
            setCarregando(false);
        }
    };

    const salvarNoDiario = async () => {
        if (!analise) return;
        setCarregando(true);

        try {
            // CORRIGIDO AQUI
            const response = await fetch(`${API_URL}/api/alimentacao/registrar-ia`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(analise)
            });

            if (!response.ok) throw new Error('Erro ao salvar');

            setMensagem('Adicionado ao diário com sucesso!');
            setTimeout(onVoltar, 2000); // Volta após 2 segundos
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-lg">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2">📸 Foto da Refeição</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar</button>
                </div>

                {mensagem && <div className={`p-3 rounded mb-4 text-center font-bold ${mensagem.includes('Erro') ? 'bg-red-600' : 'bg-green-600'}`}>{mensagem}</div>}

                {!imagem ? (
                    <div className="border-2 border-dashed border-gray-600 rounded-xl p-10 text-center hover:border-purple-500 transition-colors">
                        <label className="cursor-pointer flex flex-col items-center">
                            <span className="text-5xl mb-4">📷</span>
                            <span className="text-lg font-bold text-purple-400">Tirar ou escolher foto</span>
                            <span className="text-sm text-gray-400 mt-2">A IA vai identificar a comida e os macros</span>
                            <input type="file" accept="image/*" className="hidden" onChange={handleImagem} />
                        </label>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4">
                        <img src={imagem} alt="Comida" className="w-full h-64 object-cover rounded-xl shadow-lg border-2 border-gray-700" />

                        <div className="flex gap-3">
                            <button
                                onClick={() => setImagem(null)}
                                className="flex-1 bg-gray-600 hover:bg-gray-500 p-3 rounded font-bold transition"
                                disabled={carregando}
                            >
                                Trocar Foto
                            </button>
                            <button
                                onClick={analisarImagem}
                                className="flex-[2] bg-purple-600 hover:bg-purple-500 p-3 rounded font-bold transition disabled:opacity-50 flex justify-center items-center gap-2"
                                disabled={carregando || analise !== null}
                            >
                                {carregando && !analise ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Analisando com IA...
                                    </>
                                ) : (
                                    '🔍 Analisar com IA'
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {analise && (
                    <div className="mt-6 bg-gray-700 p-5 rounded-xl border border-purple-500/50">
                        <h3 className="text-xl font-bold text-purple-300 mb-4 text-center">{analise.nome}</h3>
                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="bg-gray-800 p-3 rounded text-center">
                                <p className="text-xs text-gray-400">Calorias</p>
                                <p className="font-bold text-orange-400 text-lg">{analise.calorias.toFixed(0)} kcal</p>
                            </div>
                            <div className="bg-gray-800 p-3 rounded text-center">
                                <p className="text-xs text-gray-400">Proteínas</p>
                                <p className="font-bold text-red-400 text-lg">{analise.proteinas.toFixed(1)}g</p>
                            </div>
                            <div className="bg-gray-800 p-3 rounded text-center">
                                <p className="text-xs text-gray-400">Carboidratos</p>
                                <p className="font-bold text-yellow-400 text-lg">{analise.carboidratos.toFixed(1)}g</p>
                            </div>
                            <div className="bg-gray-800 p-3 rounded text-center">
                                <p className="text-xs text-gray-400">Gorduras</p>
                                <p className="font-bold text-green-400 text-lg">{analise.gorduras.toFixed(1)}g</p>
                            </div>
                        </div>

                        <button
                            onClick={salvarNoDiario}
                            disabled={carregando}
                            className="w-full bg-green-600 hover:bg-green-500 p-3 rounded font-bold transition flex justify-center items-center"
                        >
                            {carregando ? 'Salvando...' : '✅ Adicionar ao Diário Alimentar'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}