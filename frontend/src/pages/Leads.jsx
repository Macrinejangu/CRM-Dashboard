import React, { useEffect, useState, useCallback } from 'react'
import { Search, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import api from '../api/client'

const STATUS_COLORS = {
  open:   'bg-emerald-50 text-emerald-700',
  won:    'bg-brand-50 text-brand-700',
  lost:   'bg-red-50 text-red-600',
  default:'bg-surface-100 text-surface-800/60',
}

function statusColor(label) {
  if (!label) return STATUS_COLORS.default
  const l = label.toLowerCase()
  if (l.includes('open'))  return STATUS_COLORS.open
  if (l.includes('won'))   return STATUS_COLORS.won
  if (l.includes('lost'))  return STATUS_COLORS.lost
  return STATUS_COLORS.default
}

function timeAgo(iso) {
  if (!iso) return '—'
  try { return formatDistanceToNow(parseISO(iso), { addSuffix: true }) }
  catch { return '—' }
}

export default function Leads() {
  const [leads, setLeads] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(true)
  const PAGE_SIZE = 25

  const fetchLeads = useCallback(() => {
    setLoading(true)
    const params = { page, page_size: PAGE_SIZE }
    if (search) params.search = search
    api.get('/leads/', { params })
      .then(r => { setLeads(r.data.results); setTotal(r.data.total) })
      .finally(() => setLoading(false))
  }, [page, search])

  useEffect(() => { fetchLeads() }, [fetchLeads])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput)
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-surface-800">Leads</h1>
          <p className="text-xs text-surface-800/40 mt-1">
            {total > 0 ? `${total.toLocaleString()} total` : 'No leads synced yet'}
          </p>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-800/30" />
          <input
            className="input pl-9"
            placeholder="Search leads..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary">Search</button>
        {search && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => { setSearch(''); setSearchInput(''); setPage(1) }}
          >
            Clear
          </button>
        )}
      </form>

      {/* Table */}
      <div className="card overflow-hidden animate-fade-up">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-100">
                <th className="text-left text-xs font-medium text-surface-800/40 px-5 py-3.5">Name</th>
                <th className="text-left text-xs font-medium text-surface-800/40 px-5 py-3.5">Status</th>
                <th className="text-left text-xs font-medium text-surface-800/40 px-5 py-3.5 hidden md:table-cell">Email</th>
                <th className="text-left text-xs font-medium text-surface-800/40 px-5 py-3.5 hidden lg:table-cell">Assigned to</th>
                <th className="text-left text-xs font-medium text-surface-800/40 px-5 py-3.5 hidden lg:table-cell">Last updated</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-surface-100 last:border-0">
                    <td colSpan={6} className="px-5 py-4">
                      <div className="h-4 bg-surface-100 rounded animate-pulse w-3/4" />
                    </td>
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-surface-800/40">
                    {search ? 'No leads match your search' : 'No leads yet — run a sync to pull from Close CRM'}
                  </td>
                </tr>
              ) : (
                leads.map(lead => (
                  <tr
                    key={lead.id}
                    className="border-b border-surface-100 last:border-0 hover:bg-surface-50 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <span className="font-medium text-surface-800">{lead.name || '—'}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`badge ${statusColor(lead.status)}`}>
                        {lead.status || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-surface-800/60">
                      {lead.email || '—'}
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell text-surface-800/60">
                      {lead.assigned_to_name || 'Unassigned'}
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell text-surface-800/40 text-xs">
                      {timeAgo(lead.date_updated)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {lead.close_id && (
                        <a
                          href={`https://app.close.com/lead/${lead.close_id}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700"
                        >
                          <ExternalLink size={12} />
                          Open
                        </a>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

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
