import { useEffect, useState } from 'react'
import './App.css'

interface HealthResponse {
  status: string
  database: string
}

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
    fetch(`${API_URL}/health`)
      .then((res) => res.json())
      .then((data: HealthResponse) => setHealth(data))
      .catch(() => setError('Unable to connect to server. Please check your connection and try again.'))
  }, [])

  return (
    <main className="app-shell">
      <h1>Simple Web-Based POS</h1>
      <p>Frontend is running. Checking backend connection...</p>
      {health ? (
        <p className="health-ok">
          Backend: {health.status} — Database: {health.database}
        </p>
      ) : error ? (
        <p className="health-error">{error}</p>
      ) : (
        <p>Loading...</p>
      )}
    </main>
  )
}

export default App
