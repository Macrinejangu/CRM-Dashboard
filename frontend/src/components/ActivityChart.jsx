import React from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { format, parseISO } from 'date-fns'

const COLORS = {
  call:  '#5a63f4',
  email: '#10b981',
  task:  '#f59e0b',
  note:  '#8b5cf6',
  sms:   '#ec4899',
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card p-3 text-xs shadow-lg">
      <p className="font-medium text-surface-800 mb-2">
        {label ? format(parseISO(label), 'MMM d') : ''}
      </p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-surface-800/60 capitalize">{p.dataKey}</span>
          <span className="font-medium text-surface-800 ml-auto pl-4">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function ActivityChart({ data = [], loading }) {
  if (loading) {
    return <div className="h-64 bg-surface-50 rounded-2xl animate-pulse" />
  }

  const types = ['call', 'email', 'task']

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          {types.map(t => (
            <linearGradient key={t} id={`grad-${t}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS[t]} stopOpacity={0.15} />
              <stop offset="95%" stopColor={COLORS[t]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e7f0" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={d => { try { return format(parseISO(d), 'MMM d') } catch { return d } }}
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
        />
        {types.map(t => (
          <Area
            key={t}
            type="monotone"
            dataKey={t}
            stroke={COLORS[t]}
            strokeWidth={2}
            fill={`url(#grad-${t})`}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}
