import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, Square, Volume2, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { voiceAPI } from '../api/client'

const SILENCE_HALLUCINATIONS = new Set([
  'thank you',
  'thank you.',
  'thanks',
  'thanks.',
  'you',
  'bye',
  'bye.',
])

export default function VoiceAssistant() {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [response, setResponse]     = useState('')
  const [loading, setLoading]       = useState(false)
  const [history, setHistory]       = useState([])

  const recRef       = useRef(null)
  const modeRef      = useRef(null)
  const chunksRef    = useRef([])
  const startedAtRef = useRef(0)

  const SR =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null

  const getAudioExtension = mimeType => {
    const clean = (mimeType || '').toLowerCase()
    if (clean.includes('mp4') || clean.includes('m4a')) return 'mp4'
    if (clean.includes('ogg')) return 'ogg'
    if (clean.includes('wav')) return 'wav'
    return 'webm'
  }

  const pickMimeType = () => {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return ''
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/ogg',
      'audio/mp4',
    ]
    return candidates.find(t => MediaRecorder.isTypeSupported(t)) || ''
  }

  const startListen = async () => {
    if (loading) return
    setTranscript('')
    setResponse('')

    if (SR) {
      modeRef.current = 'sr'
      const rec = new SR()
      recRef.current = rec
      rec.continuous = false
      rec.interimResults = false
      rec.lang = 'en-US'

      rec.onresult = e => {
        const text = (e.results?.[0]?.[0]?.transcript || '').trim()
        setTranscript(text)
        setListening(false)
        if (text) askAI(text)
      }
      rec.onerror = () => {
        setListening(false)
        toast.error('Microphone error')
      }
      rec.onend = () => setListening(false)

      rec.start()
      setListening(true)
      return
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast.error('Audio recording is not available here. Type your question below.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const preferredMime = pickMimeType()
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream)
      chunksRef.current = []
      modeRef.current = 'media'
      recRef.current = recorder

      recorder.ondataavailable = e => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      recorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop())
        const durationMs = Date.now() - startedAtRef.current
        const mimeType = recorder.mimeType || preferredMime || 'audio/webm'
        const ext = getAudioExtension(mimeType)
        const blob = new Blob(chunksRef.current, { type: mimeType })

        if (!blob.size || durationMs < 900 || blob.size < 4000) {
          toast.error('Recording too short. Speak for a couple of seconds and stop.')
          return
        }

        setLoading(true)
        try {
          const fd = new FormData()
          fd.append('file', blob, `recording.${ext}`)
          const { data } = await voiceAPI.transcribe(fd)
          const text = (data?.transcript || '').trim()
          const normalized = text.toLowerCase()

          if (!text || (blob.size < 25000 && SILENCE_HALLUCINATIONS.has(normalized))) {
            setTranscript('')
            toast.error('No clear speech detected. Type your question below.')
            return
          }

          setTranscript(text)
          await askAI(text)
        } catch (err) {
          toast.error(err.response?.data?.detail || 'Transcription failed. Type your question below.')
        } finally {
          setLoading(false)
        }
      }

      startedAtRef.current = Date.now()
      recorder.start()
      setListening(true)
    } catch {
      toast.error('Microphone permission denied')
    }
  }

  const stopListen = () => {
    if (modeRef.current === 'sr') {
      recRef.current?.stop()
    } else if (modeRef.current === 'media' && recRef.current?.state !== 'inactive') {
      recRef.current?.stop()
    }
    setListening(false)
  }

  const speak = text => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.95
    u.pitch = 1.0
    window.speechSynthesis.speak(u)
  }

  const askAI = async text => {
    const clean = text.trim()
    if (!clean) return
    setLoading(true)
    setResponse('')
    try {
      const { data } = await voiceAPI.ask({ transcript: clean })
      setResponse(data.reply)
      setHistory(h => [
        { q: clean, a: data.reply, time: new Date().toLocaleTimeString() },
        ...h.slice(0, 9),
      ])
      speak(data.reply)
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to get response'
      toast.error(msg)
      setResponse('Unable to get a response. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-slate-100">Voice Assistant</h2>
        <p className="text-slate-400 text-sm mt-1">Speak or type a question to hear responses read aloud</p>
      </div>

      <div className="card p-10 text-center mb-6 border border-slate-800">
        <button
          type="button"
          onClick={listening ? stopListen : startListen}
          className={`w-20 h-20 rounded-full border flex items-center justify-center mx-auto mb-4 transition-colors ${
            listening
              ? 'bg-rose-600 border-rose-500 text-white'
              : 'bg-slate-800 border-slate-700 hover:border-slate-500 text-slate-100'
          }`}
          aria-label={listening ? 'Stop recording' : 'Start recording'}
        >
          {listening ? <Square className="w-6 h-6" /> : <Mic className="w-7 h-7" />}
        </button>
        <p className="text-slate-200 font-medium text-sm">
          {loading ? 'Processing...' : listening ? 'Listening' : 'Press to speak'}
        </p>
        <p className="text-slate-500 text-xs mt-1.5">
          Uses browser speech recognition when available, with audio upload transcription fallback
        </p>
      </div>

      <div className="card p-5 mb-5 border border-slate-800">
        <label className="section-title">Question</label>
        <div className="flex gap-3">
          <textarea
            value={transcript}
            onChange={e => setTranscript(e.target.value)}
            placeholder="Enter a question"
            className="input flex-1 resize-none"
            rows={2}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), askAI(transcript))}
          />
          <button
            type="button"
            onClick={() => askAI(transcript)}
            disabled={loading || !transcript.trim()}
            className="btn-primary px-5 self-start inline-flex items-center gap-1.5"
          >
            {loading ? <Spinner /> : <><Send className="w-4 h-4" /><span>Ask</span></>}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {response && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-5 mb-5 border border-slate-800"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="section-title text-slate-300 mb-0">Response</p>
              <button
                type="button"
                onClick={() => speak(response)}
                className="text-xs px-3 py-1 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">{response}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {history.length > 0 && (
        <div>
          <p className="section-title">History</p>
          <div className="space-y-2">
            {history.map((item, i) => (
              <div key={i} className="card p-4 text-sm border border-slate-800">
                <div className="flex items-start justify-between gap-3 mb-1">
                  <span className="text-slate-200 font-medium">{item.q}</span>
                  <span className="text-slate-500 text-xs flex-shrink-0">{item.time}</span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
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