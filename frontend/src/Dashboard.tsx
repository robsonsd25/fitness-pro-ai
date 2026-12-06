import { useEffect, useState } from 'react';

interface Sessao {
    id: number;
    dataHora: string;
    nomeFicha: string;
}

// Removemos o 'onLogout' e 'statusBackend' daqui
interface DashboardProps {
    token: string;
    onNavegar: (tela: string) => void;
    onLogout: () => void;
}

export default function Dashboard({ token, onNavegar, onLogout }: DashboardProps) {
    const [nome, setNome] = useState('');
    const [ultimoTreino, setUltimoTreino] = useState<string | null>(null);

    const [treinosSemana, setTreinosSemana] = useState(0);
    const [calorias, setCalorias] = useState(0);
    const [tempoTotal, setTempoTotal] = useState(0);

    useEffect(() => {
        fetch('/api/me', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json()).then(data => setNome(data.nome.split(' ')[0])).catch(() => {});

        fetch('/api/sessoes', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json()).then((data: Sessao[]) => {
            if (data.length > 0) setUltimoTreino(data[0].nomeFicha);

            const umaSemanaAtras = new Date();
            umaSemanaAtras.setDate(umaSemanaAtras.getDate() - 7);

            const treinosRecentes = data.filter(sessao => new Date(sessao.dataHora) >= umaSemanaAtras);

            setTreinosSemana(treinosRecentes.length);
            setCalorias(treinosRecentes.length * 250);
            setTempoTotal(treinosRecentes.length * 45);
        }).catch(() => {});
    }, [token]);

    const formatarTempo = (minutos: number) => {
        const h = Math.floor(minutos / 60);
        const m = minutos % 60;
        return `${h}h ${m > 0 ? `${m}m` : ''}`;
    };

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
                            <h1 className="text-xl font-bold">Boa noite, {nome || 'Atleta'}!</h1>
                            <p className="text-sm text-gray-400">Vamos superar seus limites hoje?</p>
                        </div>
                    </div>
                    {/* Botão de Sair discreto no topo */}
                    <button onClick={onLogout} className="text-xs text-gray-500 hover:text-red-500 transition-colors">Sair</button>
                </header>

                {/* Card Principal - Treino de Hoje */}
                <div className="px-6 py-4">
                    <div className="relative rounded-2xl overflow-hidden border border-gray-700 shadow-lg bg-gray-900 h-56">
                        <img src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1000&auto=format&fit=crop" alt="Treino" className="absolute inset-0 w-full h-full object-cover opacity-40" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-transparent"></div>

                        <div className="absolute bottom-0 left-0 p-5 w-full">
              <span className="text-xs font-bold text-yellow-500 tracking-wider flex items-center gap-1 mb-1">
                📅 SEU ÚLTIMO TREINO
              </span>
                            <h2 className="text-3xl font-extrabold mb-1">
                                {ultimoTreino || 'Nenhum ainda'}
                            </h2>
                            <p className="text-xs text-gray-300 mb-4 w-2/3 border-l-2 border-yellow-500 pl-2">
                                Mantenha a consistência e os resultados virão.
                            </p>

                            <button onClick={() => onNavegar('meus-treinos')} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 px-6 rounded-lg w-full flex justify-between items-center transition-colors">
                                <span>VER MEUS TREINOS</span>
                                <span>▶</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Estatísticas Rápidas Reais */}
                <div className="px-6 grid grid-cols-3 gap-3 mb-6">
                    <div className="bg-[#181818] border border-gray-800 rounded-xl p-3 text-center flex flex-col justify-between">
                        <p className="text-[11px] text-gray-400 mb-1">Treinos (7 dias)</p>
                        <p className="text-xl font-bold text-yellow-500">{treinosSemana}</p>
                    </div>
                    <div className="bg-[#181818] border border-gray-800 rounded-xl p-3 text-center flex flex-col justify-between">
                        <p className="text-[11px] text-gray-400 mb-1">Calorias (est.)</p>
                        <p className="text-xl font-bold">{calorias > 999 ? `${(calorias/1000).toFixed(1)}k` : calorias} <span className="text-xs font-normal text-gray-400">kcal</span></p>
                    </div>
                    <div className="bg-[#181818] border border-gray-800 rounded-xl p-3 text-center flex flex-col justify-between">
                        <p className="text-[11px] text-gray-400 mb-1">Tempo (est.)</p>
                        <p className="text-xl font-bold">{formatarTempo(tempoTotal)}</p>
                    </div>
                </div>

                {/* Área de Evolução (Link para a tela de gráficos) */}
                <div className="px-6 mb-6">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="text-sm font-bold flex items-center gap-2 text-white">📈 SUA EVOLUÇÃO</h3>
                        <button onClick={() => onNavegar('evolucao')} className="text-xs text-yellow-500 flex items-center gap-1 hover:underline">Ver detalhes &gt;</button>
                    </div>
                    <div className="bg-[#181818] border border-gray-800 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-gray-800 transition" onClick={() => onNavegar('evolucao')}>
                        <p className="text-sm text-gray-300">Acompanhe seu peso, medidas e IMC.</p>
                        <span className="text-yellow-500 text-xl">&gt;</span>
                    </div>
                </div>

                {/* Assistente IA */}
                <div className="px-6 mb-6">
                    <div className="bg-[#181818] border border-gray-800 rounded-xl p-4 flex justify-between items-center cursor-pointer hover:bg-gray-800 transition" onClick={() => onNavegar('ia')}>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-gray-800 flex items-center justify-center text-2xl">🤖</div>
                            <div>
                                <p className="text-[10px] text-yellow-500 font-bold tracking-wider">ASSISTENTE IA</p>
                                <p className="font-bold text-sm">Conversar com a IA</p>
                                <p className="text-xs text-gray-400">Tire dúvidas de treino e dieta</p>
                            </div>
                        </div>
                        <span className="text-gray-500 text-xl">&gt;</span>
                    </div>
                </div>

                {/* Bottom Navigation Bar */}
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