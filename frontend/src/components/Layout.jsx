import { useState } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  CheckSquare,
  Briefcase,
  Network,
  Calendar,
  Mic,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/',          Icon: LayoutDashboard, label: 'Dashboard',       color: '#6366f1' },
  { to: '/chatbot',   Icon: MessageSquare,   label: 'AI Chatbot',      color: '#8b5cf6' },
  { to: '/pdf',       Icon: FileText,        label: 'PDF Summarizer',  color: '#14b8a6' },
  { to: '/quiz',      Icon: CheckSquare,     label: 'Quiz Generator',  color: '#f59e0b' },
  { to: '/interview', Icon: Briefcase,       label: 'Interview Prep',  color: '#f43f5e' },
  { to: '/mindmap',   Icon: Network,         label: 'Mind Map',        color: '#10b981' },
  { to: '/planner',   Icon: Calendar,        label: 'Study Planner',   color: '#a78bfa' },
  { to: '/voice',     Icon: Mic,             label: 'Voice Assistant', color: '#fb923c' },
]

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()

  const activeNav   = NAV.find(n => n.to === location.pathname)
  const activeLabel = activeNav?.label || 'EduGenie AI'
  const ActiveIcon  = activeNav?.Icon || GraduationCap
  const initial     = (user?.name || user?.email || 'S').trim()[0]?.toUpperCase() || 'S'

  return (
    <div className="flex h-screen overflow-hidden bg-dark-900">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 68 : 240 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="flex flex-col bg-dark-800 border-r border-dark-600 flex-shrink-0 overflow-hidden"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-dark-600">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-w-0">
                <div className="text-sm font-semibold text-slate-100 leading-tight truncate">EduGenie AI</div>
                <div className="text-xs text-slate-400 truncate">Learning workspace</div>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            onClick={() => setCollapsed(c => !c)}
            className="ml-auto text-slate-400 hover:text-slate-200 transition-colors p-1.5 rounded-lg hover:bg-dark-700 flex-shrink-0"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {NAV.map(({ to, Icon, label, color }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-150 border
                 ${isActive ? '' : 'border-transparent hover:bg-dark-700/70'}`
              }
              style={({ isActive }) =>
                isActive ? { background: `${color}18`, borderColor: `${color}40` } : {}
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className="w-4 h-4 flex-shrink-0"
                    style={{ color: isActive ? color : '#94a3b8' }}
                  />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-sm font-medium truncate"
                        style={{ color: isActive ? '#f1f5f9' : '#94a3b8' }}
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="border-t border-dark-600 p-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 text-slate-100 border border-slate-600 flex items-center justify-center text-xs font-semibold flex-shrink-0">
              {initial}
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-slate-200 truncate">{user?.name || 'Student'}</div>
                  <div className="text-xs text-slate-400 truncate">{user?.email}</div>
                </motion.div>
              )}
            </AnimatePresence>
            {!collapsed && (
              <button
                onClick={logout}
                className="text-slate-400 hover:text-rose-400 transition-colors p-1.5 rounded-lg hover:bg-dark-700 flex-shrink-0"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-dark-800/90 backdrop-blur border-b border-dark-600 px-6 py-3 flex items-center gap-3 flex-shrink-0">
          <ActiveIcon className="w-4 h-4 text-slate-300" />
          <h1 className="text-sm font-semibold text-slate-100">{activeLabel}</h1>
          <div className="ml-auto flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Online
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}