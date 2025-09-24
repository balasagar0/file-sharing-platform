import { useRef, useState } from 'react'
import api from '../services/api'

type Props = {
  onSuccess?: (payload: { id: number; name: string }) => void
}

export default function FileUpload({ onSuccess }: Props) {
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [folderId, setFolderId] = useState<string>('')
  const [progress, setProgress] = useState<number>(0)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const file = fileRef.current?.files?.[0]
    if (!file) {
      setError('Please choose a file to upload')
      return
    }
    try {
      setSubmitting(true)
      setProgress(0)
      const form = new FormData()
      form.append('file', file)
      // Backend upload endpoint currently only accepts the file part
      // If later extended, we could append folderId here
      // if (folderId) form.append('folderId', folderId)

      const res = await api.post('/files/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (!evt.total) return
          const percent = Math.round((evt.loaded * 100) / evt.total)
          setProgress(percent)
        },
      })
      const id = Number(res.data)
      if (!Number.isNaN(id)) {
        onSuccess?.({ id, name: file.name })
        if (fileRef.current) fileRef.current.value = ''
        setFolderId('')
        setProgress(0)
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Upload failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div className="form-group">
        <label className="form-label">📁 Choose File</label>
        <div className="upload-area" onClick={() => fileRef.current?.click()}>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={() => {}}
          />
          <div className="text-4xl mb-2">📤</div>
          <p className="text-gray-600">Click to select a file or drag and drop</p>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">📂 Folder (optional)</label>
        <input
          type="text"
          value={folderId}
          onChange={(e) => setFolderId(e.target.value)}
          placeholder="Enter folder ID"
          className="form-input"
        />
      </div>
      {submitting && (
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        className="btn-primary w-full"
        disabled={submitting}
      >
        {submitting ? '⏳ Uploading...' : '⬆️ Upload File'}
      </button>
    </form>
  )
}


