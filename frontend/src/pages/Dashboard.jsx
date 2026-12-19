import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  MessageSquare,
  FileText,
  CheckSquare,
  Briefcase,
  Network,
  Calendar,
  Mic,
  Layers,
  BookOpen,
  Globe,
  ArrowRight,
  Lightbulb,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const MODULES = [
  { to: '/chatbot',   Icon: MessageSquare, title: 'AI Chatbot',      desc: 'Ask doubts and get clear explanations',       color: '#8b5cf6', badge: 'Core' },
  { to: '/pdf',       Icon: FileText,      title: 'PDF Summarizer',  desc: 'Upload documents and extract key points',     color: '#14b8a6', badge: 'Docs' },
  { to: '/quiz',      Icon: CheckSquare,   title: 'Quiz Generator',  desc: 'Practice MCQs with scoring and notes',        color: '#f59e0b', badge: 'Practice' },
  { to: '/interview', Icon: Briefcase,     title: 'Interview Prep',  desc: 'HR, technical, and aptitude question sets',   color: '#f43f5e', badge: 'Career' },
  { to: '/mindmap',   Icon: Network,       title: 'Mind Map',        desc: 'Map concepts and topic relationships',        color: '#10b981', badge: 'Visual' },
  { to: '/planner',   Icon: Calendar,      title: 'Study Planner',   desc: 'Build structured daily revision schedules',   color: '#a78bfa', badge: 'Schedule' },
  { to: '/voice',     Icon: Mic,           title: 'Voice Assistant', desc: 'Hands-free spoken study sessions',            color: '#fb923c', badge: 'Audio' },
]

const STATS = [
  { label: 'AI Modules',  value: '8',   Icon: Layers,      color: '#6366f1' },
  { label: 'Subjects',    value: 'All', Icon: BookOpen,    color: '#14b8a6' },
  { label: 'Quiz Levels', value: '3',   Icon: CheckSquare, color: '#f59e0b' },
  { label: 'Languages',   value: '10+', Icon: Globe,       color: '#10b981' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const firstName = user?.name?.split(' ')[0] || 'Student'

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="card p-6 border border-slate-800">
          <h2 className="text-xl font-semibold tracking-tight text-slate-100 mb-1.5">
            Welcome back, {firstName}
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed max-w-2xl">
            Select a module below to review notes, generate practice quizzes, prepare for interviews, or organize study plans.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/chatbot')}
              className="btn-primary text-sm inline-flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Open AI Chatbot</span>
            </button>
            <button
              onClick={() => navigate('/quiz')}
              className="btn-ghost text-sm inline-flex items-center gap-2"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Start a Quiz</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STATS.map(({ label, value, Icon, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="card p-4 border border-slate-800"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">{label}</span>
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-semibold tabular-nums text-slate-100">{value}</div>
          </motion.div>
        ))}
      </div>

      {/* Modules grid */}
      <div>
        <p className="section-title mb-3">Modules</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {MODULES.map(({ to, Icon, title, desc, color, badge }, i) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => navigate(to)}
              className="card p-4 cursor-pointer border border-slate-800 hover:border-slate-700 transition-colors group"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${color}18`, border: `1px solid ${color}33` }}
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-slate-100">{title}</span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/70">
                      {badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors mt-1 flex-shrink-0" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Workflow note */}
      <div className="card p-4 border border-slate-800 flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Lightbulb className="w-4 h-4 text-amber-400" />
        </div>
        <div>
          <div className="text-sm font-medium text-slate-100 mb-0.5">Recommended workflow</div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Summarize lecture notes in <span className="text-slate-200 font-medium">PDF Summarizer</span>, test recall in <span className="text-slate-200 font-medium">Quiz Generator</span>, then clarify missed concepts in <span className="text-slate-200 font-medium">AI Chatbot</span>.
          </p>
        </div>
      </div>
    </div>
  )
}