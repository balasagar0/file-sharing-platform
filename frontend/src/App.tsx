import { Link, Outlet, useLocation } from 'react-router-dom'
import { ToastProvider } from './components/Toast'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/AuthContext'
import { BellIcon, ArrowRightStartOnRectangleIcon, UserCircleIcon } from '@heroicons/react/24/outline'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <div className="min-h-screen flex flex-col">
          <ConditionalHeader />
          <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
            <Outlet />
          </main>
        </div>
      </ToastProvider>
    </AuthProvider>
  )
}

function ConditionalHeader() {
  const location = useLocation()
  
  // Don't show header on home page
  if (location.pathname === '/') {
    return null
  }
  
  return <Header />
}

function Header() {
  const { isAuthenticated, username, logout } = useAuth()
  return (
    <header className="header-modern sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="header-brand">My Docs</Link>
          {isAuthenticated && (
            <nav className="hidden sm:flex items-center gap-3 text-sm">
              <Link to="/dashboard" className="header-nav-link">Dashboard</Link>
            </nav>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button className="header-icon-btn" title="Notifications">
            <BellIcon className="h-5 w-5" />
          </button>
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="header-username">{username}</span>
              <button className="header-icon-btn" title="Sign out" onClick={logout}>
                <ArrowRightStartOnRectangleIcon className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="header-icon-btn" title="Sign in">
              <UserCircleIcon className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
