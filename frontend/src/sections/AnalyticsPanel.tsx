import { useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

type StatsResponse = {
  totalUploads: number
  downloadsPerFile: Record<string, number>
}

type Row = { id: string; downloads: number }

export default function AnalyticsPanel() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const res = await api.get<StatsResponse>('/analytics/my-files')
        const data = res.data?.downloadsPerFile || {}
        const mapped = Object.entries(data).map(([id, downloads]) => ({ id, downloads }))
        setRows(mapped.sort((a, b) => b.downloads - a.downloads))
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Failed to load analytics')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const top10 = useMemo(() => rows.slice(0, 10), [rows])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 chart-container">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">📊 Most Downloaded Files</h3>
        </div>
        {loading && <p className="text-sm text-gray-600">⏳ Loading…</p>}
        {error && <p className="text-sm text-red-600">❌ {error}</p>}
        {!loading && !error && (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top10} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="id" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="downloads" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      <div className="chart-container">
        <h3 className="font-semibold mb-3 text-lg">🔔 Notifications</h3>
        <p className="text-sm text-gray-600">Uploads and downloads will show toasts in the top-right.</p>
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">💡 Tip: Check your file analytics to see which files are most popular!</p>
        </div>
      </div>
    </div>
  )
}


