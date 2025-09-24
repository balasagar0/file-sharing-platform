import { type FormEvent, useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function extractErrorMessage(err: any): string {
  const data = err?.response?.data
  if (!data) return 'Login failed'
  if (typeof data === 'string') return data
  if (Array.isArray(data)) return data.join(', ')
  if (data.message) return data.message
  // Spring validation errors may be under errors or defaultMessage
  if (data.errors && Array.isArray(data.errors)) {
    return data.errors.map((e: any) => e.defaultMessage || e.message || String(e)).join(', ')
  }
  return 'Login failed'
}

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await api.post('/auth/login', { username, password })
      const token: string = res.data?.token || res.data?.accessToken
      const usernameFromApi: string | undefined = res.data?.username
      const roleFromApi: string | undefined = res.data?.role
      if (token) {
        login(token, usernameFromApi, roleFromApi)
        navigate('/dashboard')
      } else {
        setError('Invalid response from server')
      }
    } catch (err: any) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto w-full">
      <div className="file-card">
        <h1 className="text-2xl font-semibold mb-6 text-center">🔐 Login</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">👤 Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">🔒 Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading ? '⏳ Signing in...' : '🚀 Login'}
          </button>
        </form>
      </div>
    </div>
  )
}


