import { useState, useRef } from 'react'
import { GitBranch, Download, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { mindmapAPI } from '../api/client'

const PALETTE = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6']

export default function MindMap() {
  const [topic, setTopic] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const canvasRef = useRef(null)

  const handleGenerate = async e => {
    e?.preventDefault()
    const clean = topic.trim()
    if (!clean || loading) return
    setLoading(true)
    try {
      const res = await mindmapAPI.generate({ topic: clean })
      setData(res.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to generate mind map')
    } finally {
      setLoading(false)
    }
  }

  const exportPNG = () => {
    if (!data || !canvasRef.current) return
    const branches = (data.branches || []).slice(0, 6)
    const rowGap = 54
    const totalNodes = branches.reduce((sum, b) => sum + Math.max(1, (b.nodes || []).length), 0)
    const height = Math.max(420, totalNodes * rowGap + 120)
    const width = 1120

    const svgParts = []
    const rootX = 150
    const rootY = height / 2
    const branchX = 470
    const leafX = 830

    let cursorY = 70
    const links = []
    const boxes = []

    branches.forEach((branch, idx) => {
      const color = branch.color || PALETTE[idx % PALETTE.length]
      const nodes = (branch.nodes || []).slice(0, 5)
      const startY = cursorY
      const branchHeight = Math.max(1, nodes.length) * rowGap
      const branchY = startY + branchHeight / 2 - rowGap / 2

      links.push(
        `<path d="M ${rootX + 85} ${rootY} C ${rootX + 190} ${rootY}, ${branchX - 180} ${branchY}, ${branchX - 85} ${branchY}" stroke="${color}" stroke-width="2.5" fill="none" opacity="0.75"/>`
      )

      nodes.forEach((node, nIdx) => {
        const nodeY = startY + nIdx * rowGap
        links.push(
          `<path d="M ${branchX + 85} ${branchY} C ${branchX + 180} ${branchY}, ${leafX - 190} ${nodeY}, ${leafX - 115} ${nodeY}" stroke="${color}" stroke-width="2" fill="none" opacity="0.55"/>`
        )
        const label = String(node).slice(0, 34)
        boxes.push(
          `<g transform="translate(${leafX - 115}, ${nodeY - 18})">
            <rect width="230" height="36" rx="9" fill="#0f172a" stroke="${color}" stroke-width="1.2"/>
            <text x="115" y="22" fill="#e2e8f0" font-size="12" font-family="Inter, sans-serif" text-anchor="middle">${escapeXml(label)}</text>
          </g>`
        )
      })

      const bLabel = String(branch.title || `Branch ${idx + 1}`).slice(0, 26)
      boxes.push(
        `<g transform="translate(${branchX - 85}, ${branchY - 21})">
          <rect width="170" height="42" rx="10" fill="#1e1b4b" stroke="${color}" stroke-width="1.8"/>
          <text x="85" y="26" fill="#f8fafc" font-size="13" font-weight="600" font-family="Inter, sans-serif" text-anchor="middle">${escapeXml(bLabel)}</text>
        </g>`
      )

      cursorY += branchHeight + 18
    })

    const centerLabel = String(data.center || topic || 'Mind Map').slice(0, 22)
    boxes.push(
      `<g transform="translate(${rootX - 85}, ${rootY - 26})">
        <rect width="170" height="52" rx="12" fill="#312e81" stroke="#818cf8" stroke-width="2"/>
        <text x="85" y="31" fill="#ffffff" font-size="14" font-weight="700" font-family="Inter, sans-serif" text-anchor="middle">${escapeXml(centerLabel)}</text>
      </g>`
    )

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="100%" height="100%" fill="#060913"/>
      ${links.join('')}
      ${boxes.join('')}
    </svg>`

    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = width
      c.height = height
      const ctx = c.getContext('2d')
      ctx.drawImage(img, 0, 0)
      const a = document.createElement('a')
      a.download = `${(data.center || 'mindmap').toLowerCase().replace(/\s+/g, '-')}.png`
      a.href = c.toDataURL('image/png')
      a.click()
    }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  }

  const branches = (data?.branches || []).slice(0, 6)

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-slate-100">Mind Map</h2>
        <p className="text-slate-400 text-sm mt-1">Visual topic hierarchies and exportable diagrams</p>
      </div>

      <form onSubmit={handleGenerate} className="flex gap-3 mb-6">
        <input
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="Enter a topic (e.g., Python, Operating Systems)"
          className="input flex-1"
        />
        <button type="submit" disabled={loading || !topic.trim()} className="btn-primary px-6 inline-flex items-center gap-2">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitBranch className="w-4 h-4" />}
          <span>Generate</span>
        </button>
        {data && (
          <button
            type="button"
            onClick={exportPNG}
            className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-200 hover:bg-slate-800 inline-flex items-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            <span>PNG</span>
          </button>
        )}
      </form>

      <div ref={canvasRef} className="card p-6 border border-slate-800 overflow-x-auto min-h-[360px]">
        {!data ? (
          <div className="h-[300px] flex items-center justify-center text-slate-500 text-sm">
            Enter a topic and click Generate to build a structured mind map.
          </div>
        ) : (
          <div className="min-w-[820px] flex items-center gap-8 py-4">
            {/* Root */}
            <div className="shrink-0 px-5 py-3.5 rounded-xl bg-indigo-950/90 border-2 border-indigo-400 text-white font-semibold text-sm shadow">
              {data.center || topic}
            </div>

            {/* Connector */}
            <div className="w-8 h-px bg-slate-700 shrink-0" />

            {/* Branches & Nodes (non-overlapping tree) */}
            <div className="flex-1 space-y-4">
              {branches.map((branch, idx) => {
                const color = branch.color || PALETTE[idx % PALETTE.length]
                const nodes = (branch.nodes || []).slice(0, 5)
                return (
                  <div key={idx} className="flex items-center gap-5">
                    <div
                      className="w-52 shrink-0 px-4 py-2.5 rounded-xl bg-slate-900/90 text-slate-100 font-medium text-sm border"
                      style={{ borderColor: color }}
                    >
                      {branch.title}
                    </div>
                    <div className="w-6 h-px shrink-0" style={{ backgroundColor: color }} />
                    <div className="flex flex-wrap gap-2 flex-1">
                      {nodes.map((node, nIdx) => (
                        <span
                          key={nIdx}
                          className="px-3 py-1.5 rounded-lg bg-slate-950 text-slate-300 text-xs border border-slate-800"
                        >
                          {node}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}