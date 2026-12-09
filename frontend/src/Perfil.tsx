import { useState } from 'react';

// VARIÁVEL ADICIONADA AQUI
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export default function Perfil({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [peso, setPeso] = useState('');
    const [altura, setAltura] = useState('');
    const [idade, setIdade] = useState('');
    const [objetivo, setObjetivo] = useState('GANHAR_MASSA');
    const [experiencia, setExperiencia] = useState('INICIANTE');
    const [mensagem, setMensagem] = useState('');

    const handleSalvar = async (e: React.FormEvent) => {
        e.preventDefault();
        setMensagem('');

        try {
            // FETCH CORRIGIDO AQUI
            const response = await fetch(`${API_URL}/api/perfil`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Enviando o Token JWT!
                },
                body: JSON.stringify({
                    pesoAtual: Number(peso),
                    altura: Number(altura),
                    idade: Number(idade),
                    objetivo,
                    experiencia
                }),
            });

            if (!response.ok) throw new Error('Erro ao salvar o perfil');

            setMensagem('Perfil atualizado com sucesso!');
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-[450px]">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Meu Perfil Físico</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar</button>
                </div>

                {mensagem && <div className="bg-green-500 text-white p-2 rounded mb-4 text-sm text-center">{mensagem}</div>}

                <form onSubmit={handleSalvar} className="flex flex-col gap-4">
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="text-sm text-gray-400">Peso (kg)</label>
                            <input type="number" step="0.1" required className="w-full p-2 rounded bg-gray-700 mt-1" value={peso} onChange={e => setPeso(e.target.value)} />
                        </div>
                        <div className="flex-1">
                            <label className="text-sm text-gray-400">Altura (m)</label>
                            <input type="number" step="0.01" required className="w-full p-2 rounded bg-gray-700 mt-1" value={altura} onChange={e => setAltura(e.target.value)} />
                        </div>
                    </div>

                    <div>
                        <label className="text-sm text-gray-400">Idade</label>
                        <input type="number" required className="w-full p-2 rounded bg-gray-700 mt-1" value={idade} onChange={e => setIdade(e.target.value)} />
                    </div>

                    <div>
                        <label className="text-sm text-gray-400">Objetivo</label>
                        <select className="w-full p-2 rounded bg-gray-700 mt-1" value={objetivo} onChange={e => setObjetivo(e.target.value)}>
                            <option value="GANHAR_MASSA">Ganhar Massa Muscular</option>
                            <option value="EMAGRECER">Emagrecer</option>
                            <option value="MANTER">Manter o Peso</option>
                        </select>
                    </div>

                    <div>
                        <label className="text-sm text-gray-400">Experiência</label>
                        <select className="w-full p-2 rounded bg-gray-700 mt-1" value={experiencia} onChange={e => setExperiencia(e.target.value)}>
                            <option value="INICIANTE">Iniciante</option>
                            <option value="INTERMEDIARIO">Intermediário</option>
                            <option value="AVANCADO">Avançado</option>
                        </select>
                    </div>

                    <button type="submit" className="bg-green-600 hover:bg-green-500 p-3 rounded font-bold mt-2 transition">
                        Salvar Perfil
                    </button>
                </form>
            </div>
        </div>
    );
}