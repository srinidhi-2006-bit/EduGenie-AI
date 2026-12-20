import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Send, Trash2, Bot, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { chatAPI } from '../api/client'

export default function Chatbot() {
  const [messages, setMessages] = useState([])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [clearing, setClearing] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    chatAPI.history()
      .then(({ data }) => {
        if (Array.isArray(data?.messages)) {
          setMessages(data.messages)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async textToSend => {
    const text = (typeof textToSend === 'string' ? textToSend : input).trim()
    if (!text || loading) return

    const userMsg = { role: 'user', content: text, timestamp: new Date().toISOString() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const { data } = await chatAPI.send({ message: text })
      const reply = data?.reply || data?.response || ''
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: reply, timestamp: new Date().toISOString() },
      ])
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to get response')
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to generate a response right now. Please try again.',
          timestamp: new Date().toISOString(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const clearHistory = async () => {
    if (clearing || messages.length === 0) return
    setClearing(true)
    try {
      await chatAPI.clear()
      setMessages([])
      toast.success('Chat history cleared')
    } catch {
      toast.error('Failed to clear chat history')
    } finally {
      setClearing(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-7.5rem)]">
      <div className="flex items-center justify-between gap-4 mb-4 flex-shrink-0">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-100">AI Chatbot</h2>
          <p className="text-slate-400 text-sm mt-0.5">Ask questions, review concepts, and work through problems</p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={clearHistory}
            disabled={clearing || loading}
            className="btn-ghost text-xs py-2 px-3"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="card flex-1 overflow-y-auto p-5 space-y-4 border border-slate-800">
        {messages.length === 0 && !loading ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-11 h-11 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 mb-3">
              <Bot className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-200">Start a conversation</p>
            <p className="text-xs text-slate-500 mt-1">Type a question below to begin</p>
          </div>
        ) : (
          <>
            {messages.map((m, idx) => {
              const isUser = m.role === 'user'
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 flex-shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    className={`max-w-[78%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap border ${
                      isUser
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-dark-900 text-slate-200 border-dark-600'
                    }`}
                  >
                    {m.content}
                  </div>
                  {isUser && (
                    <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 flex-shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </motion.div>
              )
            })}

            {loading && (
              <div className="flex gap-3 items-center">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 flex-shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-dark-900 border border-dark-600 rounded-xl px-4 py-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" style={{ animation: 'bounce-d 1.2s infinite 0s' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" style={{ animation: 'bounce-d 1.2s infinite 0.2s' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" style={{ animation: 'bounce-d 1.2s infinite 0.4s' }} />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={e => {
          e.preventDefault()
          sendMessage()
        }}
        className="mt-3 flex gap-3 flex-shrink-0"
      >
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Message EduGenie"
          className="input flex-1"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="btn-primary px-5"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </form>
    </div>
  )
}