import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../services/api'

export default function FileView() {
  const { id } = useParams()
  const [content, setContent] = useState<string>('')
  const [name, setName] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/files/${id}`)
        setName(res.data?.name ?? '')
        setContent(res.data?.content ?? '')
      } finally {
        setLoading(false)
      }
    }
    if (id) load()
  }, [id])

  if (loading) return <p>Loading...</p>

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">{name || 'File'}</h1>
      <pre className="p-3 border rounded bg-gray-50 overflow-auto whitespace-pre-wrap">{content}</pre>
    </div>
  )
}


