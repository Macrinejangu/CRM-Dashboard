import React, { useEffect, useState } from 'react'
import { Phone, Mail, Users, Activity } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import StatCard from '../components/StatCard'
import ActivityChart from '../components/ActivityChart'
import api from '../api/client'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [trend, setTrend] = useState([])
  const [breakdown, setBreakdown] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/activity-trend'),
      api.get('/dashboard/lead-status-breakdown'),
    ])
      .then(([s, t, b]) => {
        setStats(s.data)
        setTrend(t.data)
        setBreakdown(b.data.slice(0, 6))
      })
      .finally(() => setLoading(false))
  }, [])

  const lastSync = stats?.last_synced_at
    ? format(parseISO(stats.last_synced_at), 'MMM d, h:mm a')
    : null

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-surface-800">Dashboard</h1>
        {lastSync && (
          <p className="text-xs text-surface-800/40 mt-1">Last synced {lastSync}</p>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <div className="stagger-1">
          <StatCard label="Total Leads" value={stats?.total_leads} icon={Users} accent="brand" loading={loading} />
        </div>
        <div className="stagger-2">
          <StatCard label="Open Leads" value={stats?.open_leads} icon={Users} accent="green" loading={loading} sub="Currently active" />
        </div>
        <div className="stagger-3">
          <StatCard label="Calls This Week" value={stats?.calls_this_week} icon={Phone} accent="purple" loading={loading} />
        </div>
        <div className="stagger-4">
          <StatCard label="Emails This Week" value={stats?.emails_this_week} icon={Mail} accent="amber" loading={loading} />
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Trend chart */}
        <div className="card p-6 xl:col-span-2 animate-fade-up stagger-2">
          <h2 className="text-sm font-semibold text-surface-800 mb-1">Activity trend</h2>
          <p className="text-xs text-surface-800/40 mb-5">Last 14 days</p>
          <ActivityChart data={trend} loading={loading} />
        </div>

        {/* Status breakdown */}
        <div className="card p-6 animate-fade-up stagger-3">
          <h2 className="text-sm font-semibold text-surface-800 mb-1">Lead status</h2>
          <p className="text-xs text-surface-800/40 mb-5">Breakdown by status</p>
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-10 bg-surface-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : breakdown.length === 0 ? (
            <p className="text-xs text-surface-800/40 text-center py-8">No data — run a sync</p>
          ) : (
            <div className="space-y-2.5">
              {breakdown.map(item => {
                const max = breakdown[0]?.count || 1
                const pct = Math.round((item.count / max) * 100)
                return (
                  <div key={item.status}>
                    <div className="flex justify-between mb-1">
                      <span className="text-xs text-surface-800/60 truncate pr-2">{item.status || 'Unknown'}</span>
                      <span className="text-xs font-medium text-surface-800 tabular-nums shrink-0">{item.count}</span>
                    </div>
                    <div className="h-1.5 bg-surface-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
