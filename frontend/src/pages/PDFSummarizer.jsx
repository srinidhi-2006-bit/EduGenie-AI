import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { UploadCloud, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { pdfAPI } from '../api/client'

export default function PDFSummarizer() {
  const [file, setFile]         = useState(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
  const inputRef = useRef(null)

  const handleFile = f => {
    const allowed = ['.pdf', '.txt', '.md']
    const ext = '.' + f.name.split('.').pop().toLowerCase()
    if (!allowed.includes(ext)) return toast.error('Only .pdf, .txt, .md files supported')
    if (f.size > 10 * 1024 * 1024) return toast.error('File too large (max 10MB)')
    setFile(f)
    setResult(null)
  }

  const onDrop = e => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const analyze = async () => {
    if (!file) return toast.error('Select a file first')
    setLoading(true)
    setResult(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const { data } = await pdfAPI.upload(fd)
      setResult(data)
      toast.success('Document analyzed')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to analyze document')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-slate-100">PDF Summarizer</h2>
        <p className="text-slate-400 text-sm mt-1">Extract concise summaries, key points, and practice questions</p>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`card p-10 text-center cursor-pointer transition-colors mb-4 border ${
          dragging ? 'border-teal-500/60 bg-teal-500/5' : 'border-dashed border-slate-700 hover:border-slate-500'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt,.md"
          className="hidden"
          onChange={e => e.target.files[0] && handleFile(e.target.files[0])}
        />
        <div className="w-11 h-11 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto mb-3 text-slate-300">
          {file ? <FileText className="w-5 h-5 text-teal-400" /> : <UploadCloud className="w-5 h-5" />}
        </div>
        {file ? (
          <div>
            <p className="text-teal-400 font-medium text-sm">{file.name}</p>
            <p className="text-slate-400 text-xs mt-1">{(file.size / 1024).toFixed(1)} KB - click to replace</p>
          </div>
        ) : (
          <div>
            <p className="text-slate-200 font-medium text-sm">Drop a file here or click to browse</p>
            <p className="text-slate-400 text-xs mt-1">PDF, TXT, MD - up to 10 MB</p>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={analyze}
        disabled={loading || !file}
        className="btn-primary w-full mb-8 flex items-center justify-center gap-2"
      >
        {loading ? <><Spinner /><span>Analyzing document...</span></> : 'Analyze document'}
      </button>

      <AnimatePresence>
        {result && !result.error && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {result.difficulty && (
                <span className="badge bg-slate-800 border-slate-700 text-slate-200">{result.difficulty}</span>
              )}
              {result.estimated_read_time && (
                <span className="badge bg-slate-800 border-slate-700 text-slate-300">{result.estimated_read_time}</span>
              )}
              {result.topics?.map(t => (
                <span key={t} className="badge bg-slate-800 border-slate-700 text-slate-300">{t}</span>
              ))}
            </div>

            <div className="card p-5 border border-slate-800">
              <p className="section-title text-teal-400">Summary</p>
              <p className="text-slate-300 text-sm leading-relaxed">{result.summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="card p-5 border border-slate-800">
                <p className="section-title text-amber-400">Key Points</p>
                <ol className="space-y-2">
                  {result.key_points?.map((p, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <span className="text-slate-400 font-semibold flex-shrink-0">{i + 1}.</span>
                      <span className="text-slate-300 leading-relaxed">{p}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="card p-5 border border-slate-800">
                <p className="section-title text-rose-400">Practice Questions</p>
                <ol className="space-y-2">
                  {result.important_questions?.map((q, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <span className="text-slate-400 font-semibold flex-shrink-0">Q{i + 1}.</span>
                      <span className="text-slate-300 leading-relaxed">{q}</span>
                    </li>
                  ))}
                </ol>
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