import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, Activity, LogOut, RefreshCw, ChevronRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [syncing, setSyncing] = useState(false)
  const [syncMsg, setSyncMsg] = useState('')

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleSync = async () => {
    setSyncing(true)
    setSyncMsg('')
    try {
      await api.post('/sync/full')
      setSyncMsg('Sync started')
      setTimeout(() => setSyncMsg(''), 3000)
    } catch {
      setSyncMsg('Sync failed')
      setTimeout(() => setSyncMsg(''), 3000)
    } finally {
      setSyncing(false)
    }
  }

  const initials = user?.fullName
    ? user.fullName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || 'U'

  return (
    <div className="flex h-screen overflow-hidden bg-surface-50">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 flex flex-col border-r border-surface-100 bg-white px-4 py-6">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-2 mb-8">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
            <span className="text-white text-xs font-semibold">A</span>
          </div>
          <span className="text-sm font-semibold text-surface-800 tracking-tight">Ascend CRM</span>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1 flex-1">
          <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={16} />
            Dashboard
          </NavLink>
          <NavLink to="/leads" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Users size={16} />
            Leads
          </NavLink>
          <NavLink to="/activities" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Activity size={16} />
            Activities
          </NavLink>
        </nav>

        {/* Sync */}
        <div className="mb-4">
          <button
            onClick={handleSync}
            disabled={syncing}
            className="btn-secondary w-full justify-center text-xs"
          >
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Syncing...' : 'Sync Close CRM'}
          </button>
          {syncMsg && (
            <p className="text-xs text-center mt-1.5 text-brand-600">{syncMsg}</p>
          )}
        </div>

        {/* User */}
        <div className="flex items-center gap-2.5 px-2 pt-4 border-t border-surface-100">
          <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
            <span className="text-brand-700 text-xs font-semibold">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-surface-800 truncate">{user?.fullName || 'User'}</p>
            <p className="text-xs text-surface-800/40 truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="text-surface-800/30 hover:text-surface-800/70 transition-colors">
            <LogOut size={14} />
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
