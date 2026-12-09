import { useState } from 'react';

// VARIÁVEL ADICIONADA
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export default function GeradorTreinoIA({ token, onVoltar, onConcluido }: { token: string, onVoltar: () => void, onConcluido: () => void }) {
    const [pedido, setPedido] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [mensagem, setMensagem] = useState('');

    const gerarTreino = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!pedido.trim()) return;

        setCarregando(true);
        setMensagem('');

        try {
            // FETCH CORRIGIDO
            const response = await fetch(`${API_URL}/api/ia/gerar-treino`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ mensagem: pedido })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || 'Erro ao gerar treino');
            }

            const data = await response.json();
            setMensagem(data.resposta);
            setTimeout(() => {
                onConcluido();
            }, 2000);

        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-2xl border border-purple-500/30">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2 text-purple-400">
                        ✨ Gerador de Treino Mágico
                    </h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar</button>
                </div>

                <p className="text-gray-400 mb-6 text-sm">
                    Descreva o seu objetivo, nível de experiência, dias disponíveis ou equipamentos.
                </p>

                {mensagem && (
                    <div className={`p-4 rounded mb-6 font-bold text-center ${mensagem.includes('Erro') ? 'bg-red-600' : 'bg-green-600'}`}>
                        {mensagem}
                    </div>
                )}

                <form onSubmit={gerarTreino} className="flex flex-col gap-4">
                    <textarea
                        className="w-full p-4 rounded bg-gray-700 text-white outline-none focus:ring-2 focus:ring-purple-500 h-32 resize-none"
                        placeholder="Ex: Monte um treino de 3 dias focado em hipertrofia para iniciante, usando apenas halteres e barras."
                        value={pedido}
                        onChange={e => setPedido(e.target.value)}
                        disabled={carregando}
                    />

                    <button
                        type="submit"
                        disabled={carregando || !pedido.trim()}
                        className="bg-purple-600 hover:bg-purple-500 p-4 rounded font-bold text-lg transition disabled:opacity-50 flex justify-center items-center gap-2"
                    >
                        {carregando ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                A IA está montando seu treino...
                            </>
                        ) : (
                            'Gerar Treino com IA 🪄'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}