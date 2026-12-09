import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export default function Auth({ onLogin }: { onLogin: (token: string) => void }) {
    const [isLogin, setIsLogin] = useState(true);
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro('');

        const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
        const payload = isLogin ? { email, senha } : { nome, email, senha };

        try {
            // AQUI ESTÁ A CORREÇÃO: Adicionamos a API_URL antes do endpoint
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(isLogin ? 'E-mail ou senha inválidos.' : 'Erro ao cadastrar. E-mail já existe?');
            }

            if (isLogin) {
                const data = await response.json();
                onLogin(data.token); // Salva o token e loga
            } else {
                alert('Cadastro realizado com sucesso! Faça login.');
                setIsLogin(true);
                setSenha('');
            }
        } catch (error: any) {
            setErro(error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-96">
                <h2 className="text-2xl font-bold mb-6 text-center">
                    {isLogin ? 'Entrar no Fitness Pro AI' : 'Criar Conta'}
                </h2>

                {erro && <div className="bg-red-500 text-white p-2 rounded mb-4 text-sm text-center">{erro}</div>}

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    {!isLogin && (
                        <input
                            type="text"
                            placeholder="Seu nome"
                            className="p-3 rounded bg-gray-700 text-white outline-none focus:ring-2 focus:ring-green-500"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            required
                        />
                    )}
                    <input
                        type="email"
                        placeholder="Seu e-mail"
                        className="p-3 rounded bg-gray-700 text-white outline-none focus:ring-2 focus:ring-green-500"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Sua senha"
                        className="p-3 rounded bg-gray-700 text-white outline-none focus:ring-2 focus:ring-green-500"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        required
                    />
                    <button type="submit" className="bg-green-600 hover:bg-green-500 p-3 rounded font-bold transition">
                        {isLogin ? 'Entrar' : 'Cadastrar'}
                    </button>
                </form>

                <p className="text-center text-gray-400 mt-4 text-sm">
                    {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}
                    <button
                        type="button"
                        onClick={() => { setIsLogin(!isLogin); setErro(''); }}
                        className="text-green-400 ml-2 hover:underline"
                    >
                        {isLogin ? 'Cadastre-se' : 'Faça login'}
                    </button>
                </p>
            </div>
        </div>
    );
}