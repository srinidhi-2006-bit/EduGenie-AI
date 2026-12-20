import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Clock, Check, X, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'
import { quizAPI } from '../api/client'

const DIFF = [
  { id: 'easy', label: 'Easy', color: '#10b981' },
  { id: 'medium', label: 'Medium', color: '#f59e0b' },
  { id: 'hard', label: 'Hard', color: '#f43f5e' },
]

const clampCount = val => Math.min(25, Math.max(1, Number(val) || 1))

export default function QuizGenerator() {
  const [topic, setTopic] = useState('')
  const [difficulty, setDiff] = useState('medium')
  const [numQ, setNumQ] = useState(5)
  const [loading, setLoading] = useState(false)
  const [quiz, setQuiz] = useState(null)
  const [quizId, setQuizId] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [timeLeft, setTimeLeft] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) {
      if (timeLeft === 0 && quiz && !result) submitQuiz()
      return
    }
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timerRef.current)
  }, [timeLeft])

  const generate = async () => {
    if (!topic.trim()) return toast.error('Enter a topic first')
    const count = clampCount(numQ)
    setNumQ(count)
    setLoading(true)
    setQuiz(null)
    setResult(null)
    setAnswers({})
    try {
      const { data } = await quizAPI.generate({ topic, difficulty, num_questions: count })
      const items = (data.questions || []).slice(0, count)
      setQuiz(items)
      setQuizId(data.quiz_id)
      setTimeLeft(items.length * 45)
      toast.success(`${items.length} questions generated`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to generate quiz')
    }
    setLoading(false)
  }

  const submitQuiz = async () => {
    clearTimeout(timerRef.current)
    setTimeLeft(null)
    const userAnswers = quiz.map((_, i) => answers[i] ?? -1)
    try {
      const { data } = await quizAPI.submit({ quiz_id: quizId, answers: userAnswers })
      setResult(data)
    } catch {
      toast.error('Failed to submit quiz')
    }
  }

  const reset = () => {
    setQuiz(null)
    setResult(null)
    setAnswers({})
    setTopic('')
  }

  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  const displayCount = clampCount(numQ)

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-slate-100">Quiz Generator</h2>
        <p className="text-slate-400 text-sm mt-1">Multiple-choice practice sets with scoring and explanations</p>
      </div>

      {!quiz && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6 mb-6 border border-slate-800"
        >
          <div className="space-y-5">
            <div>
              <label className="section-title">Topic</label>
              <input
                value={topic}
                onChange={e => setTopic(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && generate()}
                placeholder="Enter a topic"
                className="input"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="section-title">Difficulty</label>
                <div className="flex gap-2">
                  {DIFF.map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDiff(d.id)}
                      className="flex-1 py-2 rounded-lg text-xs font-medium transition-colors border"
                      style={{
                        background: difficulty === d.id ? `${d.color}18` : 'transparent',
                        borderColor: difficulty === d.id ? `${d.color}60` : '#1e2d4a',
                        color: difficulty === d.id ? d.color : '#94a3b8',
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="section-title">Questions (1–25)</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={numQ}
                  onChange={e => setNumQ(e.target.value === '' ? '' : Number(e.target.value))}
                  onBlur={() => setNumQ(clampCount(numQ))}
                  className="input mt-1"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={generate}
              disabled={loading || !topic.trim()}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? <><Spinner /><span>Generating...</span></> : `Generate ${displayCount} questions`}
            </button>
          </div>
        </motion.div>
      )}

      {quiz && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center justify-between mb-5">
            <div className="flex gap-2">
              <span className="badge border border-slate-700 bg-slate-800 text-slate-200">{topic}</span>
              <span className="badge border border-slate-700 bg-slate-800 text-slate-300 capitalize">{difficulty}</span>
            </div>
            {timeLeft !== null && !result && (
              <div
                className="font-mono text-xs px-3 py-1.5 rounded-lg border inline-flex items-center gap-1.5"
                style={{
                  background: timeLeft < 30 ? '#f43f5e18' : '#1a2035',
                  borderColor: timeLeft < 30 ? '#f43f5e50' : '#1e2d4a',
                  color: timeLeft < 30 ? '#f43f5e' : '#e2e8f0',
                }}
              >
                <Clock className="w-3.5 h-3.5" />
                {fmt(timeLeft)}
              </div>
            )}
          </div>

          {result && (
            <div className="card p-6 text-center mb-6 border border-slate-800">
              <div className="text-3xl font-semibold tabular-nums text-slate-100">
                {result.score} / {result.total}
              </div>
              <div className="text-slate-400 text-sm mt-1">{result.percentage}% accuracy</div>
              <button type="button" onClick={reset} className="btn-ghost mt-4 mx-auto inline-flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4" />
                <span>New quiz</span>
              </button>
            </div>
          )}

          <div className="space-y-4">
            {quiz.map((q, qi) => (
              <div key={qi} className="card p-5 border border-slate-800">
                <div className="text-sm font-medium text-slate-100 mb-4">
                  <span className="text-slate-400 font-semibold mr-2">Q{qi + 1}.</span>
                  {q.question}
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, oi) => {
                    const chosen = answers[qi] === oi
                    const isCorrect = result && oi === result.correct_answers[qi]
                    const isWrong = result && chosen && !isCorrect
                    return (
                      <button
                        key={oi}
                        type="button"
                        disabled={!!result}
                        onClick={() => !result && setAnswers(a => ({ ...a, [qi]: oi }))}
                        className="text-left px-4 py-2.5 rounded-lg text-sm transition-colors border flex items-center gap-2"
                        style={{
                          background: isCorrect ? '#10b98118' : isWrong ? '#f43f5e18' : chosen ? '#6366f118' : '#0a0b14',
                          borderColor: isCorrect ? '#10b98150' : isWrong ? '#f43f5e50' : chosen ? '#6366f150' : '#1e2d4a',
                          color: isCorrect ? '#34d399' : isWrong ? '#fb7185' : chosen ? '#a5b4fc' : '#cbd5e1',
                        }}
                      >
                        {result && isCorrect && <Check className="w-4 h-4 flex-shrink-0" />}
                        {result && isWrong && <X className="w-4 h-4 flex-shrink-0" />}
                        <span>{opt}</span>
                      </button>
                    )
                  })}
                </div>
                {result && (
                  <div className="mt-3 px-4 py-2.5 rounded-lg text-xs text-slate-300 leading-relaxed bg-slate-900 border border-slate-800">
                    {result.explanations[qi]}
                  </div>
                )}
              </div>
            ))}
          </div>

          {!result && (
            <button type="button" onClick={submitQuiz} className="btn-primary w-full mt-6">
              Submit quiz
            </button>
          )}
        </motion.div>
      )}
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