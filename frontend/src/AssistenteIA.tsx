import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

// VARIÁVEL ADICIONADA
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

interface Mensagem {
    autor: 'user' | 'ai';
    texto: string;
}

export default function AssistenteIA({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [mensagens, setMensagens] = useState<Mensagem[]>([
        { autor: 'ai', texto: 'Olá! Sou o assistente do Fitness Pro AI. Como posso te ajudar com seus treinos ou dieta hoje?' }
    ]);
    const [input, setInput] = useState('');
    const [carregando, setCarregando] = useState(false);
    const fimDaListaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fimDaListaRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [mensagens, carregando]);

    const enviarMensagem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const novaMensagem: Mensagem = { autor: 'user', texto: input };
        setMensagens(prev => [...prev, novaMensagem]);
        setInput('');
        setCarregando(true);

        try {
            // FETCH CORRIGIDO
            const response = await fetch(`${API_URL}/api/ia/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ mensagem: novaMensagem.texto })
            });

            if (!response.ok) throw new Error('Erro na IA');

            const data = await response.json();
            setMensagens(prev => [...prev, { autor: 'ai', texto: data.resposta }]);
        } catch (error) {
            setMensagens(prev => [...prev, { autor: 'ai', texto: 'Ops! Ocorreu um erro ao conectar com a IA.' }]);
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 rounded-xl shadow-xl w-full max-w-3xl flex flex-col h-[80vh]">
                <div className="flex justify-between items-center p-6 border-b border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <h2 className="text-xl font-bold">Assistente Inteligente</h2>
                    </div>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                    {mensagens.map((msg, index) => (
                        <div key={index} className={`flex ${msg.autor === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] p-4 rounded-xl text-sm ${
                                msg.autor === 'user'
                                    ? 'bg-blue-600 text-white rounded-br-none'
                                    : 'bg-gray-700 text-gray-100 rounded-bl-none border border-gray-600'
                            }`}>
                                {msg.autor === 'ai' ? (
                                    <div className="prose prose-invert prose-sm max-w-none">
                                        <ReactMarkdown>{msg.texto}</ReactMarkdown>
                                    </div>
                                ) : (
                                    msg.texto
                                )}
                            </div>
                        </div>
                    ))}

                    {carregando && (
                        <div className="flex justify-start">
                            <div className="bg-gray-700 text-gray-400 p-4 rounded-xl rounded-bl-none text-sm border border-gray-600">
                                Pensando...
                            </div>
                        </div>
                    )}
                    <div ref={fimDaListaRef} />
                </div>

                <form onSubmit={enviarMensagem} className="p-4 border-t border-gray-700 flex gap-3 bg-gray-800 rounded-b-xl">
                    <input
                        type="text"
                        className="flex-1 p-3 rounded-lg bg-gray-700 text-white outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ex: Monte um treino rápido para fazer em casa..."
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        disabled={carregando}
                    />
                    <button
                        type="submit"
                        disabled={carregando}
                        className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-lg font-bold transition disabled:opacity-50"
                    >
                        Enviar
                    </button>
                </form>
            </div>
        </div>
    );
}