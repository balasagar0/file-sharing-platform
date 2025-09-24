import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { setUnauthorizedHandler } from '../services/api'
import { useNavigate } from 'react-router-dom'

type AuthContextType = {
  token: string | null
  username: string | null
  role: string | null
  isAuthenticated: boolean
  login: (token: string, username?: string, role?: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  username: null,
  role: null,
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [username, setUsername] = useState<string | null>(() => localStorage.getItem('username'))
  const [role, setRole] = useState<string | null>(() => localStorage.getItem('role'))

  useEffect(() => {
    setUnauthorizedHandler(() => {
      localStorage.removeItem('token')
      setToken(null)
      navigate('/login', { replace: true })
    })
  }, [navigate])

  const value = useMemo<AuthContextType>(() => ({
    token,
    username,
    role,
    isAuthenticated: Boolean(token),
    login: (tk: string, un?: string, rl?: string) => {
      localStorage.setItem('token', tk)
      setToken(tk)
      if (un) {
        localStorage.setItem('username', un)
        setUsername(un)
      }
      if (rl) {
        localStorage.setItem('role', rl)
        setRole(rl)
      }
    },
    logout: () => {
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      localStorage.removeItem('role')
      setToken(null)
      setUsername(null)
      setRole(null)
      navigate('/login', { replace: true })
    },
  }), [token, username, role, navigate])

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}


