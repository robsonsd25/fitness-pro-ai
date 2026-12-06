import { useEffect, useState } from 'react';
import Auth from './Auth';
import Perfil from './Perfil';
import Treinos from './Treinos';
import MeusTreinos from './MeusTreinos';
import HistoricoTreinos from './HistoricoTreinos';
import ExecutarTreino from './ExecutarTreino';
import Nutricao from './Nutricao';

function App() {
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [status, setStatus] = useState('Carregando...');

    // Adicionamos 'nutricao' à lista de telas possíveis
    const [telaAtual, setTelaAtual] = useState<'dashboard' | 'perfil' | 'treinos' | 'meus-treinos' | 'historico' | 'executar' | 'nutricao'>('dashboard');
    const [treinoSelecionado, setTreinoSelecionado] = useState<any>(null);

    useEffect(() => {
        if (!token) return;

        fetch('/api/health')
            .then(res => {
                if (!res.ok) throw new Error('Falha');
                return res.json();
            })
            .then(data => setStatus(data.status))
            .catch(() => setStatus('Erro'));
    }, [token]);

    const handleLogin = (newToken: string) => {
        localStorage.setItem('token', newToken);
        setToken(newToken);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setTelaAtual('dashboard');
    };

    if (!token) {
        return <Auth onLogin={handleLogin} />;
    }

    if (telaAtual === 'perfil') {
        return <Perfil token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    }

    if (telaAtual === 'treinos') {
        return <Treinos token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    }

    if (telaAtual === 'meus-treinos') {
        return <MeusTreinos
            token={token}
            onVoltar={() => setTelaAtual('dashboard')}
            onExecutar={(treino: any) => {
                setTreinoSelecionado(treino);
                setTelaAtual('executar');
            }}
        />;
    }

    if (telaAtual === 'executar' && treinoSelecionado) {
        return <ExecutarTreino
            treino={treinoSelecionado}
            token={token}
            onVoltar={() => setTelaAtual('meus-treinos')}
            onConcluido={() => setTelaAtual('historico')}
        />;
    }

    if (telaAtual === 'historico') {
        return <HistoricoTreinos token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    }

    if (telaAtual === 'nutricao') {
        return <Nutricao token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    }

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white">
            <div className="bg-gray-800 p-10 rounded-xl shadow-xl text-center">
                <h1 className="text-3xl font-bold mb-4">Fitness Pro AI</h1>

                <p className="text-gray-400 mb-2">Status do Backend:</p>
                <div className={`px-4 py-2 rounded-full font-bold inline-block mb-8 ${status === 'ok' ? 'bg-green-500' : 'bg-red-500'}`}>
                    {status}
                </div>

                <div className="flex flex-col gap-3">
                    <button onClick={() => setTelaAtual('perfil')} className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded font-bold transition">
                        Meu Perfil Físico
                    </button>

                    <button onClick={() => setTelaAtual('treinos')} className="bg-purple-600 hover:bg-purple-500 px-6 py-2 rounded font-bold transition">
                        Montar Novo Treino
                    </button>

                    <button onClick={() => setTelaAtual('meus-treinos')} className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2 rounded font-bold transition">
                        Ver Meus Treinos Salvos
                    </button>

                    <button onClick={() => setTelaAtual('historico')} className="bg-emerald-600 hover:bg-emerald-500 px-6 py-2 rounded font-bold transition">
                        Histórico de Treinos
                    </button>

                    <button onClick={() => setTelaAtual('nutricao')} className="bg-orange-600 hover:bg-orange-500 px-6 py-2 rounded font-bold transition">
                        Minhas Metas Nutricionais
                    </button>

                    <button onClick={handleLogout} className="bg-red-600 hover:bg-red-500 px-6 py-2 rounded font-bold transition">
                        Sair da Conta
                    </button>
                </div>
            </div>
        </div>
    );
}

export default App;