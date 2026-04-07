import React, { useEffect, useState, useCallback } from 'react'
import { Phone, Mail, CheckSquare, FileText, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import api from '../api/client'

const TYPE_META = {
  call:  { icon: Phone,        label: 'Call',  color: 'bg-brand-50 text-brand-600',   dot: 'bg-brand-500' },
  email: { icon: Mail,         label: 'Email', color: 'bg-emerald-50 text-emerald-600', dot: 'bg-emerald-500' },
  task:  { icon: CheckSquare,  label: 'Task',  color: 'bg-amber-50 text-amber-600',   dot: 'bg-amber-500' },
  note:  { icon: FileText,     label: 'Note',  color: 'bg-purple-50 text-purple-600', dot: 'bg-purple-500' },
  sms:   { icon: MessageSquare,label: 'SMS',   color: 'bg-pink-50 text-pink-600',     dot: 'bg-pink-500' },
}

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'call', label: 'Calls' },
  { value: 'email', label: 'Emails' },
  { value: 'task', label: 'Tasks' },
  { value: 'note', label: 'Notes' },
  { value: 'sms', label: 'SMS' },
]

function timeAgo(iso) {
  if (!iso) return '—'
  try { return formatDistanceToNow(parseISO(iso), { addSuffix: true }) }
  catch { return '—' }
}

function formatDuration(seconds) {
  if (!seconds) return null
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

export default function Activities() {
  const [activities, setActivities] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const PAGE_SIZE = 25

  const fetchActivities = useCallback(() => {
    setLoading(true)
    const params = { page, page_size: PAGE_SIZE }
    if (filter) params.activity_type = filter
    api.get('/activities/', { params })
      .then(r => { setActivities(r.data.results); setTotal(r.data.total) })
      .finally(() => setLoading(false))
  }, [page, filter])

  useEffect(() => { fetchActivities() }, [fetchActivities])

  const handleFilter = (val) => {
    setFilter(val)
    setPage(1)
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-surface-800">Activities</h1>
        <p className="text-xs text-surface-800/40 mt-1">
          {total > 0 ? `${total.toLocaleString()} total` : 'No activities synced yet'}
        </p>
      </div>

      {/* Type filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => handleFilter(f.value)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors duration-150 ${
              filter === f.value
                ? 'bg-brand-600 text-white'
                : 'bg-white border border-surface-200 text-surface-800/60 hover:border-surface-300 hover:text-surface-800'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Feed */}
      <div className="card overflow-hidden animate-fade-up">
        {loading ? (
          <div className="divide-y divide-surface-100">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex gap-4 px-5 py-4">
                <div className="w-8 h-8 bg-surface-100 rounded-xl animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 bg-surface-100 rounded animate-pulse w-1/2" />
                  <div className="h-3 bg-surface-100 rounded animate-pulse w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="py-16 text-center text-sm text-surface-800/40">
            No activities yet — run a sync to pull from Close CRM
          </div>
        ) : (
          <div className="divide-y divide-surface-100">
            {activities.map(a => {
              const meta = TYPE_META[a.type] || TYPE_META.note
              const Icon = meta.icon
              const duration = formatDuration(a.duration)

              return (
                <div key={a.id} className="flex items-start gap-4 px-5 py-4 hover:bg-surface-50 transition-colors">
                  {/* Icon */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${meta.color}`}>
                    <Icon size={14} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-sm font-medium text-surface-800 truncate">
                        {a.subject || meta.label}
                      </span>
                      {a.direction && (
                        <span className="text-xs text-surface-800/40 capitalize">{a.direction}</span>
                      )}
                      {duration && (
                        <span className="text-xs font-mono text-surface-800/40">{duration}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      {a.assigned_to_name && (
                        <span className="text-xs text-surface-800/50">{a.assigned_to_name}</span>
                      )}
                      <span className="text-xs text-surface-800/30">{timeAgo(a.date_created)}</span>
                    </div>
                  </div>

                  {/* Type badge */}
                  <span className={`badge shrink-0 hidden sm:inline-flex ${meta.color}`}>
                    {meta.label}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-surface-100">
            <span className="text-xs text-surface-800/40">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary px-2.5 py-1.5"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-secondary px-2.5 py-1.5"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
