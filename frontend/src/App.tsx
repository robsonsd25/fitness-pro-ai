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
import DiarioAlimentar from './DiarioAlimentar';
import AssistenteIA from './AssistenteIA';
import GeradorTreinoIA from './GeradorTreinoIA';
import AnaliseRefeicaoIA from './AnaliseRefeicaoIA';
import BibliotecaExercicios from './BibliotecaExercicios';
import AdminPanel from './AdminPanel';
import HistoricoCorridas from './HistoricoCorridas';
import BibliotecaTreinos from './BibliotecaTreinos'; // <-- IMPORT ADICIONADO

function App() {
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

    // O tipo 'biblio-treinos' adicionado corretamente aqui:
    const [telaAtual, setTelaAtual] = useState<'dashboard' | 'perfil' | 'treinos' | 'meus-treinos' | 'historico' | 'executar' | 'nutricao' | 'suplementacao' | 'evolucao' | 'diario' | 'ia' | 'gerar-treino-ia' | 'analise-refeicao' | 'biblioteca' | 'admin' | 'corridas' | 'biblio-treinos'>('dashboard');

    const [treinoSelecionado, setTreinoSelecionado] = useState<any>(null);

    useEffect(() => {
        if (!token) return;
        fetch('/api/health').catch(() => {});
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
    if (telaAtual === 'ia') return <AssistenteIA token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    if (telaAtual === 'gerar-treino-ia') return <GeradorTreinoIA token={token} onVoltar={() => setTelaAtual('dashboard')} onConcluido={() => setTelaAtual('meus-treinos')} />;
    if (telaAtual === 'analise-refeicao') return <AnaliseRefeicaoIA token={token} onVoltar={() => setTelaAtual('diario')} />;
    if (telaAtual === 'biblioteca') return <BibliotecaExercicios token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    if (telaAtual === 'admin') return <AdminPanel token={token} onVoltar={() => setTelaAtual('dashboard')} />;
    if (telaAtual === 'corridas') return <HistoricoCorridas token={token} onVoltar={() => setTelaAtual('dashboard')} />;

    // ROTA DA BIBLIOTECA DE TREINOS ADICIONADA AQUI DENTRO
    if (telaAtual === 'biblio-treinos') return <BibliotecaTreinos token={token} onVoltar={() => setTelaAtual('dashboard')} />;

    if (telaAtual === 'diario') {
        return <DiarioAlimentar
            token={token}
            onVoltar={() => setTelaAtual('dashboard')}
            onNavegar={(novaTela) => setTelaAtual(novaTela as any)}
        />;
    }

    if (telaAtual === 'meus-treinos') {
        return <MeusTreinos token={token} onVoltar={() => setTelaAtual('dashboard')} onExecutar={(treino: any) => { setTreinoSelecionado(treino); setTelaAtual('executar'); }} />;
    }

    if (telaAtual === 'executar' && treinoSelecionado) {
        return <ExecutarTreino treino={treinoSelecionado} token={token} onVoltar={() => setTelaAtual('meus-treinos')} onConcluido={() => setTelaAtual('historico')} />;
    }

    return <Dashboard token={token} onLogout={handleLogout} onNavegar={(novaTela) => setTelaAtual(novaTela as any)} />;
}

export default App;