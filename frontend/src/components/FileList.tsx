import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '../services/api'

type FileItem = {
  id: number
  filename?: string
  name?: string
  size?: number
  uploadTime?: string
  fileType?: string
}

type Props = {
  endpoint?: string
  pageSize?: number
  reloadKey?: number
}

export default function FileList({ endpoint = '/files', pageSize = 12, reloadKey = 0 }: Props) {
  const [items, setItems] = useState<FileItem[]>([])
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const apiBase = useMemo(() => String(api.defaults.baseURL || ''), [])

  const resetAndLoad = useCallback(() => {
    setItems([])
    setPage(0)
    setHasMore(true)
  }, [])

  useEffect(() => {
    resetAndLoad()
  }, [reloadKey, resetAndLoad])

  useEffect(() => {
    async function load() {
      if (!hasMore || loading) return
      setLoading(true)
      setError(null)
      try {
        // Try paginated fetch first
        const res = await api.get(endpoint, { params: { page, size: pageSize } })
        const data = Array.isArray(res.data?.content) ? res.data.content : (Array.isArray(res.data) ? res.data : [])
        setItems((prev) => [...prev, ...data])
        // Determine hasMore from pageable or length
        if (typeof res.data?.totalPages === 'number') {
          setHasMore(page + 1 < res.data.totalPages)
        } else {
          setHasMore(data.length === pageSize)
        }
      } catch (e: any) {
        // Fallback: if server doesn't accept page/size, try plain GET once when page===0
        if (page === 0) {
          try {
            const res2 = await api.get(endpoint)
            const data2 = Array.isArray(res2.data) ? res2.data : []
            setItems(data2)
            setHasMore(false)
          } catch (e2: any) {
            setError(e2?.response?.data?.message || 'Failed to load files')
            setHasMore(false)
          }
        } else {
          setError(e?.response?.data?.message || 'Failed to load files')
          setHasMore(false)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [endpoint, page, pageSize, hasMore, loading])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        setPage((p) => p + 1)
      }
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [hasMore, loading])

  async function handleDownload(file: FileItem) {
    try {
      const res = await api.get(`/files/${file.id}/download`, { responseType: 'blob' })
      const blob = new Blob([res.data])
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const filename = file.filename || file.name || `file-${file.id}`
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (e) {
      // noop or toast
    }
  }

  return (
    <div>
      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      {items.length === 0 && !loading ? (
        <p className="text-sm text-gray-600">No files found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((f) => (
            <FileCard key={f.id} file={f} onDownload={() => handleDownload(f)} apiBase={apiBase} />
          ))}
        </div>
      )}
      {(loading || hasMore) && (
        <div ref={sentinelRef} className="py-6 text-center text-sm text-gray-500">
          {loading ? 'Loading…' : 'Scroll to load more'}
        </div>
      )}
    </div>
  )
}

function FileCard({ file, onDownload, apiBase }: { file: FileItem; onDownload: () => void; apiBase: string }) {
  const displayName = file.filename || file.name || `File ${file.id}`
  const sizeLabel = typeof file.size === 'number' ? formatBytes(file.size) : '—'
  const uploaded = file.uploadTime ? formatDate(file.uploadTime) : '—'
  const [visible, setVisible] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewText, setPreviewText] = useState<string | null>(null)
  const [previewing, setPreviewing] = useState(false)
  const cardRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisible(true)
      }
    }, { threshold: 0.2 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || previewUrl || previewText || previewing) return
    const ext = (displayName.split('.').pop() || '').toLowerCase()
    if (!(isImage(ext) || isPdf(ext) || isText(ext))) return
    let revoked = false
    async function loadPreview() {
      try {
        setPreviewing(true)
        const res = await api.get(`/files/${file.id}/download`, { responseType: 'blob' })
        const contentType = res.headers['content-type'] as string | undefined
        const blob: Blob = res.data
        if (isImage(ext) || contentType?.startsWith('image/')) {
          const url = URL.createObjectURL(blob)
          if (!revoked) setPreviewUrl(url)
        } else if (isPdf(ext) || contentType === 'application/pdf') {
          const url = URL.createObjectURL(blob)
          if (!revoked) setPreviewUrl(url)
        } else if (isText(ext) || contentType?.startsWith('text/')) {
          const text = await blob.text()
          if (!revoked) setPreviewText(text.slice(0, 2000))
        }
      } catch {
        // ignore preview errors
      } finally {
        setPreviewing(false)
      }
    }
    loadPreview()
    return () => {
      revoked = true
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible])

  return (
    <div ref={cardRef} className="file-card">
      <div className="file-icon other">
        {getFileIcon(displayName)}
      </div>
      <div className="file-name" title={displayName}>{displayName}</div>
      <div className="file-meta">
        <div>📅 {uploaded}</div>
        <div>📏 {sizeLabel}</div>
      </div>

      {(previewUrl || previewText) && (
        <div className="border-t bg-gray-50">
          {previewUrl && isImage((displayName.split('.').pop() || '').toLowerCase()) && (
            <img src={previewUrl} alt={displayName} className="w-full h-40 object-cover" />
          )}
          {previewUrl && isPdf((displayName.split('.').pop() || '').toLowerCase()) && (
            <iframe src={previewUrl} title={displayName} className="w-full h-56" />
          )}
          {previewText && (
            <pre className="max-h-56 overflow-auto p-3 text-xs whitespace-pre-wrap">{previewText}</pre>
          )}
        </div>
      )}

      <div className="file-actions">
        <button
          className="btn-primary"
          onClick={onDownload}
        >
          ⬇️ Download
        </button>
        <a
          href={`${apiBase}/files/${file.id}/download`}
          className="btn-secondary"
        >
          🔗 Direct link
        </a>
      </div>
    </div>
  )
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

function formatDate(isoOrMillis: string): string {
  try {
    const d = new Date(isoOrMillis)
    return d.toLocaleString()
  } catch {
    return String(isoOrMillis)
  }
}

function isImage(ext: string) {
  return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)
}

function isPdf(ext: string) {
  return ext === 'pdf'
}

function isText(ext: string) {
  return ['txt', 'md', 'csv', 'log', 'json'].includes(ext)
}

function getFileIcon(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  if (isImage(ext)) return '🖼️'
  if (isPdf(ext)) return '📄'
  if (isText(ext)) return '📝'
  return '📁'
}


