import { useEffect, useState } from 'react';
import Auth from './Auth';
import Perfil from './Perfil';
import Treinos from './Treinos';
import MeusTreinos from './MeusTreinos';
import HistoricoTreinos from './HistoricoTreinos';
import ExecutarTreino from './ExecutarTreino';
import Nutricao from './Nutricao';
import Dashboard from './Dashboard';
import Suplementacao from './Suplementacao';
import Evolucao from './Evolucao';
import DiarioAlimentar from './DiarioAlimentar'; // <-- Importando Diário

function App() {
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [status, setStatus] = useState('Carregando...');
    // Adicionado 'diario' na tipagem
    const [telaAtual, setTelaAtual] = useState<'dashboard' | 'perfil' | 'treinos' | 'meus-treinos' | 'historico' | 'executar' | 'nutricao' | 'suplementacao' | 'evolucao' | 'diario'>('dashboard');
    const [treinoSelecionado, setTreinoSelecionado] = useState<any>(null);

    useEffect(() => {
        if (!token) return;
        fetch('/api/health')
            .then(res => res.ok ? res.json() : Promise.reject())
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

    if (!token) return <Auth onLogin={handleLogin} />;

    if (telaAtual === 'perfil') return <Perfil token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    if (telaAtual === 'treinos') return <Treinos token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    if (telaAtual === 'historico') return <HistoricoTreinos token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    if (telaAtual === 'nutricao') return <Nutricao token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    if (telaAtual === 'suplementacao') return <Suplementacao token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    if (telaAtual === 'evolucao') return <Evolucao token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    if (telaAtual === 'diario') return <DiarioAlimentar token={token} onVoltar={() => setTelaAtual('dashboard')} />;

    if (telaAtual === 'meus-treinos') {
        return <MeusTreinos
            token={token}
            onVoltar={() => setTelaAtual('dashboard')}
            onExecutar={(treino: any) => { setTreinoSelecionado(treino); setTelaAtual('executar'); }}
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

    return <Dashboard
        token={token}
        statusBackend={status}
        onLogout={handleLogout}
        onNavegar={(novaTela) => setTelaAtual(novaTela as any)}
    />;
}

export default App;