import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, RotateCcw, PenTool, ClipboardCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { plannerAPI } from '../api/client'

const TYPE_META = {
  learn: { Icon: BookOpen, color: '#6366f1', label: 'Learn' },
  revise: { Icon: RotateCcw, color: '#14b8a6', label: 'Revise' },
  practice: { Icon: PenTool, color: '#f59e0b', label: 'Practice' },
  test: { Icon: ClipboardCheck, color: '#f43f5e', label: 'Test' },
}

const LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export default function StudyPlanner() {
  const [form, setForm] = useState({ subject: '', exam_date: '', hours_per_day: 3, current_level: 'Beginner' })
  const [loading, setLoad] = useState(false)
  const [plan, setPlan] = useState(null)
  const [checked, setChecked] = useState({})

  const today = new Date().toISOString().split('T')[0]

  const generate = async () => {
    if (!form.subject.trim()) return toast.error('Enter a subject or goal first')
    setLoad(true)
    setPlan(null)
    setChecked({})
    try {
      const { data } = await plannerAPI.generate({ ...form, hours_per_day: +form.hours_per_day })
      setPlan(data)
      toast.success('Study plan generated')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to generate plan')
    }
    setLoad(false)
  }

  const daysLeft = form.exam_date
    ? Math.max(0, Math.ceil((new Date(form.exam_date) - new Date()) / 86400000))
    : null

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-slate-100">Study Planner</h2>
        <p className="text-slate-400 text-sm mt-1">7-day schedules tailored to your target date and daily capacity</p>
      </div>

      <div className="card p-6 mb-6 border border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div>
            <label className="section-title">Subject or Goal</label>
            <input
              value={form.subject}
              onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
              placeholder="Subject or goal"
              className="input"
            />
          </div>
          <div>
            <label className="section-title">Exam Date (optional)</label>
            <input
              type="date"
              min={today}
              value={form.exam_date}
              onChange={e => setForm(f => ({ ...f, exam_date: e.target.value }))}
              className="input"
            />
            {daysLeft !== null && (
              <p className="text-xs mt-1 text-slate-400">
                {daysLeft === 0 ? 'Exam is today' : `${daysLeft} days remaining`}
              </p>
            )}
          </div>
          <div>
            <label className="section-title">Hours per day: {form.hours_per_day}h</label>
            <input
              type="range"
              min={1}
              max={12}
              value={form.hours_per_day}
              onChange={e => setForm(f => ({ ...f, hours_per_day: e.target.value }))}
              className="w-full mt-2 accent-indigo-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-0.5">
              <span>1h</span><span>12h</span>
            </div>
          </div>
          <div>
            <label className="section-title">Level</label>
            <div className="flex gap-2 mt-1">
              {LEVELS.map(l => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, current_level: l }))}
                  className="flex-1 py-2 rounded-lg text-xs font-medium border transition-colors"
                  style={{
                    background: form.current_level === l ? '#6366f118' : 'transparent',
                    borderColor: form.current_level === l ? '#6366f160' : '#1e2d4a',
                    color: form.current_level === l ? '#a5b4fc' : '#94a3b8',
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={loading || !form.subject.trim()}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {loading ? <><Spinner /><span>Generating plan...</span></> : 'Generate study plan'}
        </button>
      </div>

      <AnimatePresence>
        {plan && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2">
                <p className="section-title">7-Day Schedule</p>
                <div className="space-y-3">
                  {plan.dailyPlan?.map((day, i) => {
                    const meta = TYPE_META[day.type] || TYPE_META.learn
                    const Icon = meta.Icon
                    const done = checked[i]
                    return (
                      <div
                        key={i}
                        className="card p-4 flex gap-3 items-start border border-slate-800 transition-opacity"
                        style={{ opacity: done ? 0.55 : 1 }}
                      >
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ background: `${meta.color}18`, border: `1px solid ${meta.color}33` }}
                        >
                          <Icon className="w-4 h-4" style={{ color: meta.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-medium text-slate-100">
                              Day {day.day}: {day.topic}
                            </span>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className="text-xs text-slate-400">{day.duration}</span>
                              <span className="badge text-xs bg-slate-800 border-slate-700 text-slate-300">
                                {meta.label}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {day.tasks?.map((t, ti) => (
                              <span
                                key={ti}
                                className="text-xs text-slate-400 bg-dark-900 px-2 py-0.5 rounded border border-dark-600"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={!!done}
                          onChange={() => setChecked(c => ({ ...c, [i]: !c[i] }))}
                          className="mt-1 accent-indigo-500 flex-shrink-0"
                        />
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="section-title">Weekly Goals</p>
                  <div className="card p-4 space-y-2.5 border border-slate-800">
                    {plan.weeklyGoals?.map((g, i) => (
                      <div key={i} className="flex gap-2 text-xs">
                        <span className="text-indigo-400">-</span>
                        <span className="text-slate-300 leading-relaxed">{g}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="section-title">Notes</p>
                  <div className="card p-4 space-y-2.5 border border-slate-800">
                    {plan.tips?.map((t, i) => (
                      <div key={i} className="flex gap-2 text-xs">
                        <span className="text-slate-400">-</span>
                        <span className="text-slate-300 leading-relaxed">{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card p-4 border border-slate-800">
                  <p className="section-title">Progress</p>
                  <div className="text-center">
                    <div className="text-2xl font-semibold tabular-nums text-slate-100">
                      {Object.values(checked).filter(Boolean).length}/{plan.dailyPlan?.length || 7}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">Days completed</div>
                    <div className="mt-3 h-2 bg-dark-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.round(
                            (Object.values(checked).filter(Boolean).length / (plan.dailyPlan?.length || 7)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Spinner() {
  return (
    <div
      style={{
        width: 16,
        height: 16,
        border: '2px solid rgba(255,255,255,0.25)',
        borderTop: '2px solid #fff',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }}
    />
  )
}