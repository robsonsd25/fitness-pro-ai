import { useEffect, useState } from 'react'

function App() {
  const [status, setStatus] = useState('Carregando...')

  useEffect(() => {
    fetch('/api/health')
        .then(res => {
          if (!res.ok) throw new Error('Falha na requisição')
          return res.json()
        })
        .then(data => setStatus(data.status))
        .catch(() => setStatus('Erro ao conectar com o backend'))
  }, [])

  return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        <div className="bg-gray-800 p-10 rounded-xl shadow-xl text-center">
          <h1 className="text-3xl font-bold mb-4">Fitness Pro AI</h1>
          <p className="text-gray-400 mb-2">Status do Backend:</p>
          <div className={`px-4 py-2 rounded-full font-bold inline-block ${status === 'ok' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
            {status}
          </div>
        </div>
      </div>
  )
}

export default App