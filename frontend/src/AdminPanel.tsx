import { useEffect, useState } from 'react';

// ADICIONADO AQUI
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export default function AdminPanel({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [stats, setStats] = useState({ totalUsuarios: 0, totalExercicios: 0 });
    const [mensagem, setMensagem] = useState('');

    // Estados do formulário de exercício
    const [nome, setNome] = useState('');
    const [grupo, setGrupo] = useState('Peito');
    const [equipamento, setEquipamento] = useState('Barra');
    const [nivel, setNivel] = useState('INICIANTE');
    const [videoUrl, setVideoUrl] = useState('');
    const [instrucoes, setInstrucoes] = useState('');
    const [errosComuns, setErrosComuns] = useState('');

    const carregarStats = () => {
        // CORRIGIDO AQUI
        fetch(`${API_URL}/api/admin/stats`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error(err));
    };

    useEffect(() => { carregarStats(); }, [token]);

    const salvarExercicio = async (e: React.FormEvent) => {
        e.preventDefault();
        setMensagem('');

        try {
            // CORRIGIDO AQUI
            const response = await fetch(`${API_URL}/api/exercicios`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    nome, grupoMuscular: grupo, equipamento,
                    musculosSecundarios: 'Músculos estabilizadores', // Padrão
                    nivelDificuldade: nivel,
                    instrucoes, errosComuns, videoUrl
                })
            });

            if (!response.ok) throw new Error('Erro ao cadastrar exercício');

            setMensagem('Exercício cadastrado com sucesso!');
            setNome(''); setVideoUrl(''); setInstrucoes(''); setErrosComuns('');
            carregarStats(); // Atualiza a contagem de exercícios
        } catch (error: any) {
            setMensagem('Erro: ' + error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-5xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2 text-yellow-500">👑 Painel Administrativo</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {/* Cards de Estatísticas */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-gray-700 p-6 rounded-lg text-center border-l-4 border-blue-500">
                        <p className="text-sm text-gray-400 mb-1">Total de Usuários Cadastrados</p>
                        <p className="text-4xl font-bold text-blue-400">{stats.totalUsuarios}</p>
                    </div>
                    <div className="bg-gray-700 p-6 rounded-lg text-center border-l-4 border-green-500">
                        <p className="text-sm text-gray-400 mb-1">Total de Exercícios no Banco</p>
                        <p className="text-4xl font-bold text-green-400">{stats.totalExercicios}</p>
                    </div>
                </div>

                {/* Formulário de Novo Exercício */}
                <div className="bg-gray-700 p-6 rounded-lg">
                    <h3 className="text-xl font-bold mb-4 text-white">Cadastrar Novo Exercício</h3>

                    {mensagem && <div className={`p-3 rounded mb-4 text-center font-bold ${mensagem.includes('Erro') ? 'bg-red-600' : 'bg-green-600'}`}>{mensagem}</div>}

                    <form onSubmit={salvarExercicio} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-gray-400">Nome do Exercício</label>
                            <input type="text" required className="w-full p-2 rounded bg-gray-600 mt-1" value={nome} onChange={e => setNome(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400">Grupo Muscular</label>
                            <select className="w-full p-2 rounded bg-gray-600 mt-1" value={grupo} onChange={e => setGrupo(e.target.value)}>
                                {['Peito', 'Costas', 'Pernas', 'Ombros', 'Bíceps', 'Tríceps', 'Abdômen', 'Cardio', 'Glúteos'].map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-gray-400">Equipamento</label>
                            <input type="text" required className="w-full p-2 rounded bg-gray-600 mt-1" value={equipamento} onChange={e => setEquipamento(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400">Nível</label>
                            <select className="w-full p-2 rounded bg-gray-600 mt-1" value={nivel} onChange={e => setNivel(e.target.value)}>
                                <option value="INICIANTE">Iniciante</option>
                                <option value="INTERMEDIARIO">Intermediário</option>
                                <option value="AVANCADO">Avançado</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <label className="text-xs text-gray-400">URL do Vídeo (YouTube Embed)</label>
                            <input type="text" placeholder="https://www.youtube.com/embed/..." className="w-full p-2 rounded bg-gray-600 mt-1" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} />
                        </div>
                        <div className="md:col-span-2">
                            <label className="text-xs text-gray-400">Instruções de Execução</label>
                            <textarea required className="w-full p-2 rounded bg-gray-600 mt-1 h-24" value={instrucoes} onChange={e => setInstrucoes(e.target.value)} />
                        </div>
                        <div className="md:col-span-2">
                            <label className="text-xs text-gray-400">Erros Comuns</label>
                            <textarea required className="w-full p-2 rounded bg-gray-600 mt-1 h-20" value={errosComuns} onChange={e => setErrosComuns(e.target.value)} />
                        </div>
                        <div className="md:col-span-2 mt-2">
                            <button type="submit" className="w-full bg-green-600 hover:bg-green-500 p-3 rounded font-bold transition">
                                Cadastrar Exercício no Banco
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}