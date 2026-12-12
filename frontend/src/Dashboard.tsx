import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

interface Sessao {
    id: number;
    dataHora: string;
    nomeFicha: string;
}

export default function Dashboard({ token, onNavegar, onLogout }: { token: string, onNavegar: (tela: string) => void, onLogout: () => void }) {
    const [nome, setNome] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    const [ultimoTreino, setUltimoTreino] = useState<string | null>(null);
    const [treinosSemana, setTreinosSemana] = useState(0);
    const [streak, setStreak] = useState(0);
    const [dadosGrafico, setDadosGrafico] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);

    useEffect(() => {
        fetch(`${API_URL}/api/me`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => {
                setNome(data.nome.split(' ')[0]);
                if (data.role === 'ADMIN') {
                    setIsAdmin(true);
                }
            }).catch(() => {});

        fetch(`${API_URL}/api/sessoes`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json()).then((data: Sessao[]) => {
            if (data.length === 0) return;
            setUltimoTreino(data[0].nomeFicha);

            const hoje = new Date();
            const umaSemanaAtras = new Date();
            umaSemanaAtras.setDate(hoje.getDate() - 7);

            const treinosRecentes = data.filter(s => new Date(s.dataHora) >= umaSemanaAtras);
            setTreinosSemana(treinosRecentes.length);

            const novoGrafico = [0, 0, 0, 0, 0, 0, 0];
            treinosRecentes.forEach(s => {
                const diaSemana = new Date(s.dataHora).getDay();
                novoGrafico[diaSemana === 0 ? 6 : diaSemana - 1] += 1;
            });
            setDadosGrafico(novoGrafico);

            const datasUnicas = [...new Set(data.map(s => new Date(s.dataHora).toDateString()))].map(d => new Date(d));
            let streakAtual = 0;
            let dataReferencia = new Date();
            dataReferencia.setHours(0,0,0,0);

            const treinouHoje = datasUnicas.some(d => d.toDateString() === dataReferencia.toDateString());
            const treinouOntem = datasUnicas.some(d => {
                const ontem = new Date(dataReferencia);
                ontem.setDate(ontem.getDate() - 1);
                return d.toDateString() === ontem.toDateString();
            });

            if (treinouHoje || treinouOntem) {
                if (!treinouHoje) dataReferencia.setDate(dataReferencia.getDate() - 1);
                for (let i = 0; i < datasUnicas.length; i++) {
                    if (datasUnicas[i].toDateString() === dataReferencia.toDateString()) {
                        streakAtual++;
                        dataReferencia.setDate(dataReferencia.getDate() - 1);
                    } else if (datasUnicas[i] < dataReferencia) {
                        break;
                    }
                }
            }
            setStreak(streakAtual);
        }).catch(() => {});
    }, [token]);

    const maxVolume = Math.max(...dadosGrafico, 1);

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white flex justify-center font-sans">
            <div className="w-full max-w-md bg-[#0f0f0f] min-h-screen relative pb-24 border-x border-gray-800 shadow-2xl">

                {/* Header */}
                <header className="flex justify-between items-center p-6 pb-2">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full border-2 border-yellow-500 bg-gray-700 flex items-center justify-center overflow-hidden">
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${nome || 'Atleta'}`} alt="Avatar" className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold flex items-center gap-2">
                                Boa noite, {nome || 'Atleta'}!
                                {streak > 0 && <span className="text-sm bg-orange-500/20 text-orange-500 py-0.5 px-2 rounded-full">🔥 {streak} dias</span>}
                            </h1>
                            <p className="text-sm text-gray-400">Vamos superar seus limites hoje?</p>
                        </div>
                    </div>
                    <button onClick={onLogout} className="text-xs text-gray-500 hover:text-red-500 transition-colors">Sair</button>
                </header>

                {/* Card Principal */}
                <div className="px-6 py-4">
                    <div className="relative rounded-2xl overflow-hidden border border-gray-700 shadow-lg bg-gray-900 h-56">
                        <img src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1000&auto=format&fit=crop" alt="Treino" className="absolute inset-0 w-full h-full object-cover opacity-40" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-transparent"></div>
                        <div className="absolute bottom-0 left-0 p-5 w-full">
                            <span className="text-xs font-bold text-yellow-500 tracking-wider flex items-center gap-1 mb-1">📅 SEU ÚLTIMO TREINO</span>
                            <h2 className="text-3xl font-extrabold mb-1">{ultimoTreino || 'Nenhum ainda'}</h2>
                            <p className="text-xs text-gray-300 mb-4 w-2/3 border-l-2 border-yellow-500 pl-2">Mantenha a consistência e os resultados virão.</p>
                            <button onClick={() => onNavegar('meus-treinos')} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 px-6 rounded-lg w-full flex justify-between items-center transition-colors">
                                <span>VER MEUS TREINOS</span><span>▶</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Gráfico Semanal */}
                <div className="px-6 mb-6">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="text-sm font-bold text-white">📈 TREINOS NA SEMANA</h3>
                        <span className="text-xs text-gray-400">{treinosSemana} treinos</span>
                    </div>
                    <div className="bg-[#181818] border border-gray-800 rounded-xl p-4 flex items-end justify-between gap-1 h-32">
                        {['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'].map((dia, i) => (
                            <div key={dia} className="flex flex-col items-center gap-1 flex-1">
                                <div className={`w-full rounded-t-sm transition-all duration-500 ${dadosGrafico[i] > 0 ? 'bg-yellow-500' : 'bg-gray-700'}`} style={{ height: `${(dadosGrafico[i] / maxVolume) * 100}%`, minHeight: dadosGrafico[i] > 0 ? '10px' : '2px' }}></div>
                                <span className="text-[9px] text-gray-500">{dia}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Medalhas */}
                <div className="px-6 mb-6">
                    <h3 className="text-sm font-bold text-white mb-3">🏆 SUAS CONQUISTAS</h3>
                    <div className="flex gap-3">
                        <div className={`flex flex-col items-center bg-[#181818] border ${treinosSemana > 0 ? 'border-yellow-500' : 'border-gray-800 opacity-50'} rounded-xl p-3 flex-1`}>
                            <span className="text-2xl mb-1">💪</span>
                            <span className="text-[10px] text-center font-bold text-gray-300">Primeiro Treino</span>
                        </div>
                        <div className={`flex flex-col items-center bg-[#181818] border ${streak >= 3 ? 'border-orange-500' : 'border-gray-800 opacity-50'} rounded-xl p-3 flex-1`}>
                            <span className="text-2xl mb-1">🔥</span>
                            <span className="text-[10px] text-center font-bold text-gray-300">Foco (3 dias)</span>
                        </div>
                        <div className={`flex flex-col items-center bg-[#181818] border ${streak >= 7 ? 'border-purple-500' : 'border-gray-800 opacity-50'} rounded-xl p-3 flex-1`}>
                            <span className="text-2xl mb-1">🏆</span>
                            <span className="text-[10px] text-center font-bold text-gray-300">Imparável (7 dias)</span>
                        </div>
                    </div>
                </div>

                {/* Atalhos */}
                <div className="px-6 mb-6 grid grid-cols-2 gap-3">
                    <div className="bg-[#181818] border border-gray-800 rounded-xl p-4 flex flex-col justify-between cursor-pointer hover:bg-gray-800 transition" onClick={() => onNavegar('evolucao')}>
                        <span className="text-2xl mb-2">📈</span>
                        <p className="text-sm font-bold">Evolução</p>
                        <p className="text-[10px] text-gray-400">Ver gráficos e medidas</p>
                    </div>
                    <div className="bg-[#181818] border border-gray-800 rounded-xl p-4 flex flex-col justify-between cursor-pointer hover:bg-gray-800 transition" onClick={() => onNavegar('biblioteca')}>
                        <span className="text-2xl mb-2">📚</span>
                        <p className="text-sm font-bold">Exercícios</p>
                        <p className="text-[10px] text-gray-400">Aprenda a executar</p>
                    </div>

                    {/* BOTÃO DE CORRIDAS */}
                    <div className="col-span-2 bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-xl p-4 flex justify-between items-center cursor-pointer hover:from-emerald-500 hover:to-emerald-400 transition shadow-lg shadow-emerald-500/20" onClick={() => onNavegar('corridas')}>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-black/20 flex items-center justify-center text-2xl">🏃</div>
                            <div>
                                <p className="text-[10px] text-emerald-100 font-bold tracking-wider">MONITORAMENTO</p>
                                <p className="font-bold text-white text-lg">Histórico de Corridas</p>
                                <p className="text-xs text-emerald-100">Acompanhe seu pace e distância</p>
                            </div>
                        </div>
                        <span className="text-white text-xl">&gt;</span>
                    </div>

                    {/* NOVO BOTÃO DE BIBLIOTECA DE TREINOS */}
                    <div className="col-span-2 bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl p-4 flex justify-between items-center cursor-pointer hover:from-blue-500 hover:to-blue-400 transition shadow-lg shadow-blue-500/20" onClick={() => onNavegar('biblio-treinos')}>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-black/20 flex items-center justify-center text-2xl">📋</div>
                            <div>
                                <p className="text-[10px] text-blue-100 font-bold tracking-wider">FICHAS PRONTAS</p>
                                <p className="font-bold text-white text-lg">Biblioteca de Treinos</p>
                                <p className="text-xs text-blue-100">Adicione um treino pronto em 1 clique</p>
                            </div>
                        </div>
                        <span className="text-white text-xl">&gt;</span>
                    </div>
                </div>

                {/* BOTÃO DE ADMINISTRADOR */}
                {isAdmin && (
                    <div className="px-6 mb-6">
                        <div className="bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-xl p-4 flex justify-between items-center cursor-pointer hover:from-yellow-500 hover:to-yellow-400 transition shadow-lg shadow-yellow-500/20" onClick={() => onNavegar('admin')}>
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-lg bg-black/30 flex items-center justify-center text-2xl">👑</div>
                                <div>
                                    <p className="text-[10px] text-black font-bold tracking-wider">ACESSO RESTRITO</p>
                                    <p className="font-bold text-black text-lg">Painel Administrativo</p>
                                </div>
                            </div>
                            <span className="text-black text-xl">&gt;</span>
                        </div>
                    </div>
                )}

                {/* Assistente IA */}
                <div className="px-6 mb-6">
                    <div className="bg-[#181818] border border-gray-800 rounded-xl p-4 flex justify-between items-center cursor-pointer hover:bg-gray-800 transition" onClick={() => onNavegar('ia')}>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-gray-800 flex items-center justify-center text-2xl">🤖</div>
                            <div>
                                <p className="text-[10px] text-yellow-500 font-bold tracking-wider">ASSISTENTE IA</p>
                                <p className="font-bold text-sm">Conversar com a IA</p>
                            </div>
                        </div>
                        <span className="text-gray-500 text-xl">&gt;</span>
                    </div>
                </div>

                {/* Bottom Navigation */}
                <div className="fixed bottom-0 w-full max-w-md bg-[#121212] border-t border-gray-800 flex justify-around items-center py-3 px-2 z-50 rounded-t-xl">
                    <button onClick={() => onNavegar('dashboard')} className="flex flex-col items-center text-yellow-500"><span className="text-xl">🏠</span><span className="text-[10px] font-bold mt-1">Início</span></button>
                    <button onClick={() => onNavegar('meus-treinos')} className="flex flex-col items-center text-gray-500 hover:text-yellow-500 transition-colors"><span className="text-xl">🏋️</span><span className="text-[10px] mt-1">Treinos</span></button>
                    <button onClick={() => onNavegar('gerar-treino-ia')} className="flex flex-col items-center text-gray-500 hover:text-yellow-500 transition-colors"><span className="text-xl">✨</span><span className="text-[10px] mt-1">Gerar IA</span></button>
                    <button onClick={() => onNavegar('diario')} className="flex flex-col items-center text-gray-500 hover:text-yellow-500 transition-colors"><span className="text-xl">🍎</span><span className="text-[10px] mt-1">Nutrição</span></button>
                    <button onClick={() => onNavegar('perfil')} className="flex flex-col items-center text-gray-500 hover:text-yellow-500 transition-colors"><span className="text-xl">👤</span><span className="text-[10px] mt-1">Perfil</span></button>
                </div>

            </div>
        </div>
    );
}