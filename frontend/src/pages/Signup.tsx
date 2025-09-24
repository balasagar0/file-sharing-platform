import { type FormEvent, useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'

function extractErrorMessage(err: any): string {
  const data = err?.response?.data
  if (!data) return 'Signup failed'
  if (typeof data === 'string') return data
  if (Array.isArray(data)) return data.join(', ')
  if (data.message) return data.message
  if (data.errors && Array.isArray(data.errors)) {
    return data.errors.map((e: any) => e.defaultMessage || e.message || String(e)).join(', ')
  }
  return 'Signup failed'
}

export default function Signup() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('USER')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    try {
      await api.post('/auth/signup', { username, email, password, role })
      setSuccess('Account created successfully. Redirecting to login...')
      setTimeout(() => navigate('/login'), 1000)
    } catch (err: any) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto w-full">
      <div className="file-card">
        <h1 className="text-2xl font-semibold mb-6 text-center">✨ Sign Up</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">👤 Username</label>
            <input
              type="text"
              placeholder="Choose a username"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">📧 Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">🔒 Password</label>
            <input
              type="password"
              placeholder="Create a password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">👑 Role</label>
            <select
              className="form-input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="USER">👤 User</option>
              <option value="ADMIN">👑 Admin</option>
            </select>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {success && <p className="text-green-700 text-sm">{success}</p>}
          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading ? '⏳ Creating account...' : '🎉 Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}


