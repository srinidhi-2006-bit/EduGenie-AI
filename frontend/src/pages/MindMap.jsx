import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Download, Network } from 'lucide-react'
import toast from 'react-hot-toast'
import { mindmapAPI } from '../api/client'

function drawMindMap(canvas, mapData) {
  const W = canvas.width = canvas.offsetWidth || 800
  const H = canvas.height = canvas.offsetHeight || 500
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, W, H)

  ctx.fillStyle = '#0a0b14'
  ctx.fillRect(0, 0, W, H)

  const cx = W / 2
  const cy = H / 2
  const branches = mapData.branches || []
  const angleStep = (2 * Math.PI) / Math.max(branches.length, 1)
  const branchR = Math.min(W, H) * 0.27
  const nodeR = Math.min(W, H) * 0.13

  const drawRRect = (x, y, w, h, r, fill, stroke, lw = 1.5) => {
    ctx.beginPath()
    ctx.roundRect(x - w / 2, y - h / 2, w, h, r)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.strokeStyle = stroke
    ctx.lineWidth = lw
    ctx.stroke()
  }

  drawRRect(cx, cy, 136, 44, 10, '#1e293b', '#6366f1', 1.5)
  ctx.fillStyle = '#f1f5f9'
  ctx.font = '600 13px Inter, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText((mapData.center || 'TOPIC').slice(0, 16), cx, cy)

  branches.forEach((branch, bi) => {
    const angle = bi * angleStep - Math.PI / 2
    const bx = cx + branchR * Math.cos(angle)
    const by = cy + branchR * Math.sin(angle)

    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(bx, by)
    ctx.strokeStyle = `${branch.color || '#6366f1'}70`
    ctx.lineWidth = 1.5
    ctx.setLineDash([5, 4])
    ctx.stroke()
    ctx.setLineDash([])

    drawRRect(bx, by, 124, 38, 8, `${branch.color || '#6366f1'}24`, `${branch.color || '#6366f1'}80`, 1.5)
    ctx.fillStyle = branch.color || '#e2e8f0'
    ctx.font = '600 11px Inter, sans-serif'
    ctx.fillText((branch.title || '').slice(0, 16), bx, by)

    const nodes = branch.nodes || []
    nodes.forEach((node, ni) => {
      const spread = (ni - (nodes.length - 1) / 2) * 0.45
      const nodeAngle = angle + spread
      const nx = bx + nodeR * Math.cos(nodeAngle)
      const ny = by + nodeR * Math.sin(nodeAngle)

      ctx.beginPath()
      ctx.moveTo(bx, by)
      ctx.lineTo(nx, ny)
      ctx.strokeStyle = `${branch.color || '#6366f1'}40`
      ctx.lineWidth = 1
      ctx.stroke()

      drawRRect(nx, ny, 96, 26, 6, '#131929', '#1e2d4a', 1)
      ctx.fillStyle = '#cbd5e1'
      ctx.font = '10px Inter, sans-serif'
      const short = node.length > 13 ? `${node.slice(0, 12)}...` : node
      ctx.fillText(short, nx, ny)
    })
  })
}

export default function MindMap() {
  const [topic, setTopic] = useState('')
  const [loading, setLoad] = useState(false)
  const [mapData, setMapData] = useState(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!mapData || !canvasRef.current) return
    drawMindMap(canvasRef.current, mapData)
  }, [mapData])

  useEffect(() => {
    if (!mapData) return
    const onResize = () => {
      if (canvasRef.current) drawMindMap(canvasRef.current, mapData)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [mapData])

  const generate = async () => {
    if (!topic.trim()) return toast.error('Enter a topic first')
    setLoad(true)
    setMapData(null)
    try {
      const { data } = await mindmapAPI.generate({ topic })
      setMapData(data)
      toast.success('Mind map generated')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to generate mind map')
    }
    setLoad(false)
  }

  const download = () => {
    if (!canvasRef.current) return
    const a = document.createElement('a')
    a.download = `mindmap-${topic.replace(/\s+/g, '-')}.png`
    a.href = canvasRef.current.toDataURL()
    a.click()
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-slate-100">Mind Map</h2>
        <p className="text-slate-400 text-sm mt-1">Visual topic hierarchies and exportable diagrams</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          value={topic}
          onChange={e => setTopic(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && generate()}
          placeholder="Enter a topic"
          className="input flex-1"
        />
        <button
          type="button"
          onClick={generate}
          disabled={loading || !topic.trim()}
          className="btn-primary px-6 flex items-center justify-center gap-2"
        >
          {loading ? <><Spinner /><span>Mapping...</span></> : 'Generate'}
        </button>
        {mapData && (
          <button type="button" onClick={download} className="btn-ghost px-4 text-sm inline-flex items-center gap-1.5">
            <Download className="w-4 h-4" />
            <span>PNG</span>
          </button>
        )}
      </div>

      {mapData ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card overflow-hidden border border-slate-800"
        >
          <canvas ref={canvasRef} style={{ width: '100%', height: 520, display: 'block' }} />
          <div className="px-5 py-3 border-t border-dark-600 flex flex-wrap gap-3">
            {mapData.branches?.map(b => (
              <div key={b.title} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: b.color }} />
                <span className="text-xs text-slate-400">{b.title}</span>
              </div>
            ))}
          </div>
        </motion.div>
      ) : (
        <div className="card p-14 text-center border border-slate-800">
          <div className="w-11 h-11 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto mb-3 text-slate-400">
            <Network className="w-5 h-5" />
          </div>
          <p className="text-slate-300 text-sm font-medium">Enter a topic above to render a diagram</p>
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