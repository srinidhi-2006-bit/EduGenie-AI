import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  GraduationCap,
  MessageSquare,
  FileText,
  CheckSquare,
  Network,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  { label: 'AI Chatbot', Icon: MessageSquare },
  { label: 'PDF Summarizer', Icon: FileText },
  { label: 'Quiz Generator', Icon: CheckSquare },
  { label: 'Mind Maps', Icon: Network },
]

export default function Register() {
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate     = useNavigate()

  const handle = async e => {
    e.preventDefault()
    if (form.password !== form.confirm) return toast.error('Passwords do not match')
    if (form.password.length < 6)       return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      toast.success('Account created.')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-indigo-600 text-white mb-4 border border-indigo-500/40">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-100">Create your account</h1>
          <p className="text-slate-400 text-sm mt-1">Set up your EduGenie AI workspace</p>
        </div>

        <div className="card p-8 border border-slate-800">
          <form onSubmit={handle} className="space-y-4">
            {[
              { key: 'name',     label: 'Full Name',        type: 'text',     ph: 'Riya Sharma' },
              { key: 'email',    label: 'Email',            type: 'email',    ph: 'you@example.com' },
              { key: 'password', label: 'Password',         type: 'password', ph: 'Minimum 6 characters' },
              { key: 'confirm',  label: 'Confirm Password', type: 'password', ph: 'Re-enter password' },
            ].map(({ key, label, type, ph }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                  {label}
                </label>
                <input
                  type={type}
                  required
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={ph}
                  className="input"
                />
              </div>
            ))}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 flex items-center justify-center"
            >
              {loading ? <Spinner /> : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400">
          {FEATURES.map(({ label, Icon }) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5 text-slate-500" />
              {label}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

function Spinner() {
  return (
    <div
      style={{
        width: 18,
        height: 18,
        border: '2px solid rgba(255,255,255,0.25)',
        borderTop: '2px solid #fff',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }}
    />
  )
}