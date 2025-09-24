import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FileUpload from '../components/FileUpload'
import FileList from '../components/FileList'
import { useToast } from '../components/Toast'
import { useAuth } from '../context/AuthContext'
import AnalyticsPanel from '../sections/AnalyticsPanel'

type FileItem = {
  id: number
  name: string
}

type View = 'files' | 'upload' | 'analytics'

export default function Dashboard() {
  const navigate = useNavigate()
  const { notify } = useToast()
  const { logout } = useAuth()
  const [active, setActive] = useState<View>('files')
  const [files, setFiles] = useState<FileItem[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Optional: fetch list if backend provides it. Currently not implemented in backend.
    async function maybeLoadFiles() {
      if (active !== 'files') return
      setError(null)
      try {
        // If your backend exposes GET /files, uncomment below:
        // const res = await api.get('/files')
        // setFiles(res.data || [])
      } catch (e: any) {
        if (e?.response?.status === 401) navigate('/login')
        setError(e?.response?.data?.message || 'Failed to load files')
      }
    }
    maybeLoadFiles()
  }, [active, navigate])


  function doLogout() {
    logout()
  }

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <aside className="sidebar-modern w-60 shrink-0 space-y-2">
        <button
          className={`sidebar-btn ${active === 'files' ? 'active' : ''}`}
          onClick={() => setActive('files')}
        >
          📁 My Files
        </button>
        <button
          className={`sidebar-btn ${active === 'upload' ? 'active' : ''}`}
          onClick={() => setActive('upload')}
        >
          ⬆️ Upload File
        </button>
        <button
          className={`sidebar-btn ${active === 'analytics' ? 'active' : ''}`}
          onClick={() => setActive('analytics')}
        >
          📊 Analytics
        </button>
        <button
          className="sidebar-btn logout"
          onClick={doLogout}
        >
          🚪 Logout
        </button>
      </aside>

      {/* Main Content */}
      <section className="flex-1">
        {active === 'files' && (
          <div>
            <h2 className="text-xl font-semibold mb-3">My Files</h2>
            {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
            <FileList reloadKey={files.length} />
          </div>
        )}

        {active === 'upload' && (
          <div>
            <h2 className="text-xl font-semibold mb-3">Upload File</h2>
            {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
            <FileUpload
              onSuccess={({ id, name }) => {
                setFiles((prev) => [{ id, name }, ...prev])
                setActive('files')
                notify('Upload complete', 'success')
              }}
            />
          </div>
        )}

        {active === 'analytics' && (
          <div>
            <h2 className="text-xl font-semibold mb-3">Analytics</h2>
            <AnalyticsPanel />
          </div>
        )}
      </section>
    </div>
  )
}


