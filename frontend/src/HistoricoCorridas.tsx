import { useEffect, useState } from 'react';

interface Corrida {
    id: number;
    tipoAtividade: string;
    distancia: number;
    tempoSegundos: number;
    pace: string;
    calorias: number;
    dataHora: string;
}

export default function HistoricoCorridas({ token, onVoltar }: { token: string, onVoltar: () => void }) {
    const [corridas, setCorridas] = useState<Corrida[]>([]);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        fetch('/api/corridas', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => {
                setCorridas(data);
                setCarregando(false);
            })
            .catch(err => {
                console.error(err);
                setCarregando(false);
            });
    }, [token]);

    // Cálculos de Estatísticas
    const agora = new Date();
    const umaSemanaAtras = new Date();
    umaSemanaAtras.setDate(agora.getDate() - 7);
    const umMesAtras = new Date();
    umMesAtras.setMonth(agora.getMonth() - 1);

    const corridasSemana = corridas.filter(c => new Date(c.dataHora) >= umaSemanaAtras);
    const corridasMes = corridas.filter(c => new Date(c.dataHora) >= umMesAtras);

    const totalKmSemana = corridasSemana.reduce((acc, c) => acc + c.distancia, 0);
    const totalKmMes = corridasMes.reduce((acc, c) => acc + c.distancia, 0);
    const totalCaloriasSemana = corridasSemana.reduce((acc, c) => acc + c.calorias, 0);

    const getIcone = (tipo: string) => {
        if (tipo === 'BICICLETA') return '🚴';
        if (tipo === 'ESTEIRA') return '🏃‍♂️';
        return '🏃';
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-8 text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-5xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-yellow-500 flex items-center gap-2">
                        <span className="text-3xl">🏃</span> Histórico de Atividades
                    </h2>
                    <button onClick={onVoltar} className="text-sm text-green-400 hover:underline">Voltar ao Dashboard</button>
                </div>

                {/* Cards de Evolução */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-gray-700 p-6 rounded-lg text-center border-l-4 border-blue-500">
                        <p className="text-sm text-gray-400 mb-1">Distância na Semana</p>
                        <p className="text-3xl font-bold text-blue-400">{totalKmSemana.toFixed(1)} <span className="text-lg">km</span></p>
                    </div>
                    <div className="bg-gray-700 p-6 rounded-lg text-center border-l-4 border-emerald-500">
                        <p className="text-sm text-gray-400 mb-1">Distância no Mês</p>
                        <p className="text-3xl font-bold text-emerald-400">{totalKmMes.toFixed(1)} <span className="text-lg">km</span></p>
                    </div>
                    <div className="bg-gray-700 p-6 rounded-lg text-center border-l-4 border-orange-500">
                        <p className="text-sm text-gray-400 mb-1">Calorias na Semana</p>
                        <p className="text-3xl font-bold text-orange-400">{totalCaloriasSemana} <span className="text-lg">kcal</span></p>
                    </div>
                </div>

                {/* Lista de Atividades */}
                <h3 className="text-lg font-bold mb-4 text-gray-200">Suas Últimas Atividades</h3>

                {carregando ? (
                    <p className="text-gray-400">Carregando atividades...</p>
                ) : corridas.length === 0 ? (
                    <div className="bg-gray-700/50 p-8 rounded-xl text-center border border-gray-600 border-dashed">
                        <span className="text-4xl mb-4 block">👟</span>
                        <p className="text-gray-400">Nenhuma atividade registrada ainda.</p>
                        <p className="text-sm text-gray-500 mt-2">Use o aplicativo no celular para iniciar uma corrida, pedalar ou usar a esteira.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {corridas.map(c => {
                            // Formata a data para DD/MM
                            const dataFormatada = new Date(c.dataHora).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

                            return (
                                <div key={c.id} className="bg-gray-700 p-4 rounded-xl flex flex-col md:flex-row justify-between items-center gap-4 hover:bg-gray-600 transition border-l-4 border-emerald-500">

                                    {/* Data e Tipo */}
                                    <div className="flex items-center gap-4 w-full md:w-1/3">
                                        <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-2xl">
                                            {getIcone(c.tipoAtividade)}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg text-white capitalize">{c.tipoAtividade.toLowerCase()}</h4>
                                            <p className="text-sm text-gray-400 font-semibold">{dataFormatada}</p>
                                        </div>
                                    </div>

                                    {/* Métricas */}
                                    <div className="flex justify-between w-full md:w-2/3 gap-2">
                                        <div className="text-center bg-gray-800 px-4 py-2 rounded-lg flex-1">
                                            <p className="text-[10px] text-gray-400 uppercase font-bold">Distância</p>
                                            <p className="font-bold text-white">{c.distancia.toFixed(2)} km</p>
                                        </div>

                                        <div className="text-center bg-gray-800 px-4 py-2 rounded-lg flex-1">
                                            <p className="text-[10px] text-gray-400 uppercase font-bold">Pace</p>
                                            <p className="font-bold text-yellow-400">{c.pace}</p>
                                        </div>

                                        <div className="text-center bg-gray-800 px-4 py-2 rounded-lg flex-1">
                                            <p className="text-[10px] text-gray-400 uppercase font-bold">Calorias</p>
                                            <p className="font-bold text-orange-400">{c.calorias} <span className="text-xs font-normal">kcal</span></p>
                                        </div>
                                    </div>

                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}