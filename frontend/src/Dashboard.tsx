import { useEffect, useState } from 'react';

interface DashboardProps {
    token: string;
    onNavegar: (tela: string) => void;
    onLogout: () => void;
    statusBackend: string;
}

export default function Dashboard({ token, onNavegar, onLogout, statusBackend }: DashboardProps) {
    const [nome, setNome] = useState('');
    const [calorias, setCalorias] = useState<number | null>(null);
    const [ultimoTreino, setUltimoTreino] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/me', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => setNome(data.nome))
            .catch(() => console.error('Erro ao buscar perfil'));

        fetch('/api/nutricao/metas', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(async res => {
                if (res.ok) {
                    const data = await res.json();
                    setCalorias(data.caloriasAlvo);
                }
            })
            .catch(() => setCalorias(null));

        fetch('/api/sessoes', { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => {
                if (data.length > 0) {
                    setUltimoTreino(data[0].nomeFicha);
                }
            })
            .catch(() => console.error('Erro ao buscar histórico'));
    }, [token]);

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8 text-white">
            <div className="bg-gray-800 p-10 rounded-xl shadow-xl w-full max-w-2xl">
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h1 className="text-3xl font-bold mb-1">Olá, {nome || 'Usuário'}!</h1>
                        <p className="text-gray-400">Bem-vindo ao seu resumo diário.</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${statusBackend === 'ok' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        API: {statusBackend}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <div className="bg-gray-700 p-5 rounded-lg border-l-4 border-orange-500">
                        <h3 className="text-sm text-gray-400 mb-1">Meta Calórica Diária</h3>
                        {calorias ? (
                            <p className="text-2xl font-bold text-orange-400">{calorias} <span className="text-sm">kcal</span></p>
                        ) : (
                            <p className="text-sm text-gray-400 mt-2">Preencha seu perfil físico para calcular.</p>
                        )}
                    </div>

                    <div className="bg-gray-700 p-5 rounded-lg border-l-4 border-emerald-500">
                        <h3 className="text-sm text-gray-400 mb-1">Último Treino Feito</h3>
                        {ultimoTreino ? (
                            <p className="text-xl font-bold text-emerald-400">{ultimoTreino}</p>
                        ) : (
                            <p className="text-sm text-gray-400 mt-2">Nenhum treino registrado.</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <button onClick={() => onNavegar('perfil')} className="bg-blue-600 hover:bg-blue-500 p-3 rounded font-bold text-sm transition">
                        Perfil Físico
                    </button>
                    <button onClick={() => onNavegar('nutricao')} className="bg-orange-600 hover:bg-orange-500 p-3 rounded font-bold text-sm transition">
                        Metas Nutricionais
                    </button>
                    <button onClick={() => onNavegar('treinos')} className="bg-purple-600 hover:bg-purple-500 p-3 rounded font-bold text-sm transition">
                        Montar Treino
                    </button>
                    <button onClick={() => onNavegar('meus-treinos')} className="bg-indigo-600 hover:bg-indigo-500 p-3 rounded font-bold text-sm transition">
                        Meus Treinos
                    </button>
                    <button onClick={() => onNavegar('historico')} className="bg-emerald-600 hover:bg-emerald-500 p-3 rounded font-bold text-sm transition">
                        Histórico
                    </button>
                    {/* NOVO BOTÃO DE SUPLEMENTAÇÃO */}
                    <button onClick={() => onNavegar('suplementacao')} className="bg-yellow-600 hover:bg-yellow-500 p-3 rounded font-bold text-sm transition">
                        Suplementos
                    </button>
                    <button onClick={onLogout} className="bg-red-600 hover:bg-red-500 p-3 rounded font-bold text-sm transition col-span-2 md:col-span-3">
                        Sair da Conta
                    </button>
                </div>
            </div>
        </div>
    );
}