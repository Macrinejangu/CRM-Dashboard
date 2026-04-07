import React from 'react'

export default function StatCard({ label, value, sub, icon: Icon, accent = 'brand', loading }) {
  const accents = {
    brand:  'bg-brand-50 text-brand-600',
    green:  'bg-emerald-50 text-emerald-600',
    amber:  'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600',
  }

  return (
    <div className="card p-5 animate-fade-up">
      <div className="flex items-start justify-between mb-4">
        <span className="text-xs font-medium text-surface-800/50 uppercase tracking-wider">{label}</span>
        {Icon && (
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${accents[accent]}`}>
            <Icon size={15} />
          </div>
        )}
      </div>
      {loading ? (
        <div className="h-8 w-20 bg-surface-100 rounded-lg animate-pulse" />
      ) : (
        <p className="text-3xl font-semibold text-surface-800 tabular-nums">{value ?? '—'}</p>
      )}
      {sub && !loading && (
        <p className="mt-1 text-xs text-surface-800/40">{sub}</p>
      )}
    </div>
  )
}
