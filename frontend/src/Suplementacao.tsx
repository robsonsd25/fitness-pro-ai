import { useEffect, useState } from 'react';

// VARIÁVEL ADICIONADA
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

interface Suplemento {
    id: number;
    nome: string;
    finalidade: string;
    doseEstudada: string;
    cuidados: string;
}

export default function Suplementacao({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [suplementos, setSuplementos] = useState<Suplemento[]>([]);
    const [mensagem, setMensagem] = useState('Carregando catálogo...');

    useEffect(() => {
        // FETCH CORRIGIDO
        fetch(`${API_URL}/api/suplementos`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => {
                if (!res.ok) throw new Error('Falha ao buscar suplementos');
                return res.json();
            })
            .then(data => {
                setSuplementos(data);
                setMensagem(data.length === 0 ? 'Nenhum suplemento cadastrado no banco.' : '');
            })
            .catch(() => setMensagem('Erro ao carregar o catálogo.'));
    }, [token]);

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-4xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Catálogo de Suplementos</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {mensagem && <p className="text-gray-400 mb-4">{mensagem}</p>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {suplementos.map(sup => (
                        <div key={sup.id} className="bg-gray-700 p-5 rounded-lg shadow border-l-4 border-yellow-500">
                            <h3 className="text-xl font-bold text-yellow-400 mb-2">{sup.nome}</h3>

                            <div className="mb-2">
                                <span className="text-xs text-gray-400 font-bold uppercase">Finalidade</span>
                                <p className="text-sm text-gray-200">{sup.finalidade}</p>
                            </div>

                            <div className="mb-2">
                                <span className="text-xs text-gray-400 font-bold uppercase">Dose Estudada</span>
                                <p className="text-sm text-gray-200">{sup.doseEstudada}</p>
                            </div>

                            <div>
                                <span className="text-xs text-red-400 font-bold uppercase">Cuidados e Avisos</span>
                                <p className="text-sm text-gray-300">{sup.cuidados}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}