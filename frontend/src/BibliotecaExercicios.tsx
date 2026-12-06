import { useEffect, useState } from 'react';

interface Exercicio {
    id: number;
    nome: string;
    grupoMuscular: string;
    equipamento: string;
    musculosSecundarios?: string;
    nivelDificuldade?: string;
    instrucoes?: string;
    errosComuns?: string;
    videoUrl?: string;
}

export default function BibliotecaExercicios({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [exercicios, setExercicios] = useState<Exercicio[]>([]);
    const [busca, setBusca] = useState('');
    const [filtroGrupo, setFiltroGrupo] = useState('TODOS');
    const [exercicioSelecionado, setExercicioSelecionado] = useState<Exercicio | null>(null);

    useEffect(() => {
        fetch('/api/exercicios', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => setExercicios(data))
            .catch(err => console.error(err));
    }, [token]);

    const grupos = ['TODOS', ...Array.from(new Set(exercicios.map(e => e.grupoMuscular)))];

    const filtrados = exercicios.filter(ex => {
        const matchBusca = ex.nome.toLowerCase().includes(busca.toLowerCase());
        const matchGrupo = filtroGrupo === 'TODOS' || ex.grupoMuscular === filtroGrupo;
        return matchBusca && matchGrupo;
    });

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white relative">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-5xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2">📚 Biblioteca de Exercícios</h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {/* Filtros */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Buscar exercício..."
                        className="flex-1 p-3 rounded-lg bg-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                        value={busca}
                        onChange={e => setBusca(e.target.value)}
                    />
                    <select
                        className="p-3 rounded-lg bg-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                        value={filtroGrupo}
                        onChange={e => setFiltroGrupo(e.target.value)}
                    >
                        {grupos.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                </div>

                {/* Grid de Exercícios */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtrados.map(ex => (
                        <div key={ex.id} onClick={() => setExercicioSelecionado(ex)} className="bg-gray-700 p-5 rounded-lg shadow cursor-pointer hover:bg-gray-600 transition border-l-4 border-blue-500 flex flex-col justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-white mb-1">{ex.nome}</h3>
                                <p className="text-sm text-gray-400">{ex.grupoMuscular} • {ex.equipamento}</p>
                            </div>
                            <div className="mt-4 flex justify-between items-center text-xs">
                <span className={`px-2 py-1 rounded-full ${ex.nivelDificuldade === 'INICIANTE' ? 'bg-green-500/20 text-green-400' : ex.nivelDificuldade === 'INTERMEDIARIO' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                  {ex.nivelDificuldade || 'N/A'}
                </span>
                                <span className="text-blue-400 font-bold">Ver detalhes &gt;</span>
                            </div>
                        </div>
                    ))}
                </div>
                {filtrados.length === 0 && <p className="text-center text-gray-500 mt-10">Nenhum exercício encontrado.</p>}
            </div>

            {/* MODAL DE DETALHES */}
            {exercicioSelecionado && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
                    <div className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

                        {/* Header do Modal */}
                        <div className="sticky top-0 bg-gray-800 p-5 border-b border-gray-700 flex justify-between items-center z-10">
                            <div>
                                <h2 className="text-2xl font-bold text-blue-400">{exercicioSelecionado.nome}</h2>
                                <p className="text-sm text-gray-400">{exercicioSelecionado.grupoMuscular} • {exercicioSelecionado.equipamento}</p>
                            </div>
                            <button onClick={() => setExercicioSelecionado(null)} className="text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
                        </div>

                        {/* Corpo do Modal */}
                        <div className="p-6 flex flex-col gap-6">

                            {/* Vídeo */}
                            {exercicioSelecionado.videoUrl ? (
                                <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
                                    <iframe
                                        width="100%" height="100%"
                                        src={exercicioSelecionado.videoUrl}
                                        title="YouTube video player"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    ></iframe>
                                </div>
                            ) : (
                                <div className="aspect-video w-full rounded-lg bg-gray-900 flex items-center justify-center text-gray-500 border border-gray-700">
                                    🎥 Vídeo demonstrativo não disponível
                                </div>
                            )}

                            {/* Informações */}
                            <div className="flex gap-4 text-sm">
                                <div className="flex-1 bg-gray-700 p-3 rounded">
                                    <p className="text-gray-400 mb-1">Nível</p>
                                    <p className="font-bold">{exercicioSelecionado.nivelDificuldade || 'Não informado'}</p>
                                </div>
                                <div className="flex-[2] bg-gray-700 p-3 rounded">
                                    <p className="text-gray-400 mb-1">Músculos Secundários</p>
                                    <p className="font-bold">{exercicioSelecionado.musculosSecundarios || 'Não informado'}</p>
                                </div>
                            </div>

                            {/* Instruções */}
                            <div>
                                <h3 className="text-lg font-bold text-green-400 mb-2">✅ Instruções de Execução</h3>
                                <p className="text-gray-300 text-sm leading-relaxed bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                                    {exercicioSelecionado.instrucoes || 'Instruções ainda não cadastradas para este exercício.'}
                                </p>
                            </div>

                            {/* Erros Comuns */}
                            <div>
                                <h3 className="text-lg font-bold text-red-400 mb-2">⚠️ Erros Comuns</h3>
                                <p className="text-gray-300 text-sm leading-relaxed bg-red-900/20 p-4 rounded-lg border border-red-900/50">
                                    {exercicioSelecionado.errosComuns || 'Nenhum erro comum registrado.'}
                                </p>
                            </div>

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}