import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  MessageSquare,
  FileText,
  CheckSquare,
  Briefcase,
  Network,
  Calendar,
  Mic,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { chatAPI, pdfAPI, quizAPI, interviewAPI, mindmapAPI, plannerAPI, voiceAPI } from '../api/client'

const MODULES = [
  { to: '/chatbot',   title: 'AI Chatbot',      desc: 'Interactive Q&A and concept explanations', Icon: MessageSquare, color: '#8b5cf6' },
  { to: '/pdf',       title: 'PDF Summarizer',  desc: 'Summaries, key points, and study questions', Icon: FileText, color: '#14b8a6' },
  { to: '/quiz',      title: 'Quiz Generator',  desc: 'Timed multiple-choice sets with scoring', Icon: CheckSquare, color: '#f59e0b' },
  { to: '/interview', title: 'Interview Prep',  desc: 'Role-specific questions and structured notes', Icon: Briefcase, color: '#f43f5e' },
  { to: '/mindmap',   title: 'Mind Map',        desc: 'Visual topic hierarchies and PNG export', Icon: Network, color: '#10b981' },
  { to: '/planner',   title: 'Study Planner',   desc: '7-day schedules tailored to exam dates', Icon: Calendar, color: '#a78bfa' },
  { to: '/voice',     title: 'Voice Assistant', desc: 'Speech input, transcription fallback, and TTS', Icon: Mic, color: '#fb923c' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const [counts, setCounts] = useState({
    chats: 0,
    pdfs: 0,
    quizzes: 0,
    interviews: 0,
    mindmaps: 0,
    plans: 0,
    voices: 0,
  })

  useEffect(() => {
    Promise.allSettled([
      chatAPI.history(),
      pdfAPI.history(),
      quizAPI.history(),
      interviewAPI.history(),
      mindmapAPI.history(),
      plannerAPI.history(),
      voiceAPI.history(),
    ]).then(([c, p, q, i, m, pl, v]) => {
      const len = res => (res.status === 'fulfilled' && Array.isArray(res.value?.data?.items) ? res.value.data.items.length : 0)
      const msgLen = c.status === 'fulfilled' && Array.isArray(c.value?.data?.messages) ? c.value.data.messages.length : len(c)
      setCounts({
        chats: msgLen,
        pdfs: len(p),
        quizzes: len(q),
        interviews: len(i),
        mindmaps: len(m),
        plans: len(pl),
        voices: len(v),
      })
    })
  }, [])

  const totalActivity = Object.values(counts).reduce((a, b) => a + b, 0)

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-100">
            Welcome back{user?.name ? `, ${user.name}` : ''}
          </h2>
          <p className="text-slate-400 text-sm mt-1">Select a workspace module to continue</p>
        </div>
        <div className="card px-4 py-2.5 border border-slate-800 flex items-center gap-3 self-start">
          <span className="text-xs text-slate-400">Saved items</span>
          <span className="text-sm font-semibold tabular-nums text-slate-100">{totalActivity}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MODULES.map(({ to, title, desc, Icon, color }, idx) => (
          <motion.div
            key={to}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03 }}
          >
            <Link
              to={to}
              className="card p-5 border border-slate-800 hover:border-slate-600 transition-colors flex flex-col h-full group"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center border"
                  style={{ background: `${color}18`, borderColor: `${color}35` }}
                >
                  <Icon className="w-4 h-4" style={{ color }} />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-slate-200 transition-colors" />
              </div>
              <div className="text-sm font-semibold text-slate-100 mb-1">{title}</div>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}