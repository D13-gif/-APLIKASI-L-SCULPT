import { forwardRef, useEffect, useRef, useState, useCallback } from 'react'
import { fitTransform } from '../lib/lsystem/render'

// ===========================================================================
//  FractalCanvas
// ---------------------------------------------------------------------------
//  Renders the pure segment list onto an HTML5 Canvas. Supports:
//    - device-pixel-ratio aware crisp rendering
//    - zoom (wheel) + pan (drag)
//    - optional segmented "growth" animation (draws segment-by-segment)
//  The component only DRAWS — all geometry/colouring decisions live in
//  src/lib/lsystem (kept UI-free). The auto-fit transform is computed here
//  from the canvas's own pixel size so resize/zoom/pan stay correct.
// ===========================================================================

export const FractalCanvas = forwardRef(function FractalCanvas(
  { segments, bounds, colors, lineWidth, background, animate },
  ref
) {
  const containerRef = useRef(null)
  const [view, setView] = useState({ zoom: 1, panX: 0, panY: 0 })
  const [drawn, setDrawn] = useState(segments.length)
  const animRef = useRef(0)
  const dragRef = useRef(null)

  // Resize canvas backing store to its CSS size * DPR.
  const resize = useCallback(() => {
    const canvas = ref.current
    const container = containerRef.current
    if (!canvas || !container) return
    const dpr = window.devicePixelRatio || 1
    const w = container.clientWidth
    const h = container.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }, [ref])

  // Reset view (zoom/pan) when a new string is loaded so the new fractal
  // re-fits cleanly instead of inheriting the previous pan/zoom.
  useEffect(() => {
    setView({ zoom: 1, panX: 0, panY: 0 })
  }, [bounds])

  // Growth animation: progressively reveal segments.
  useEffect(() => {
    if (!animate) {
      setDrawn(segments.length)
      return
    }
    setDrawn(0)
    const total = segments.length
    if (total === 0) return
    const perFrame = Math.max(1, Math.ceil(total / 90)) // ~1.5s at 60fps
    cancelAnimationFrame(animRef.current)
    const tick = () => {
      setDrawn((d) => {
        const nextVal = d + perFrame
        if (nextVal >= total) {
          return total
        }
        animRef.current = requestAnimationFrame(tick)
        return nextVal
      })
    }
    animRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animRef.current)
  }, [segments, animate])

  // Redraw whenever inputs change.
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (background) {
      ctx.fillStyle = background
      ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr)
    }

    // Compute the auto-fit transform from the canvas's own pixel size, then
    // layer the user zoom/pan on top.
    const cssW = canvas.width / dpr
    const cssH = canvas.height / dpr
    const fit = fitTransform(bounds, cssW, cssH)
    const t = {
      scale: fit.scale * view.zoom,
      offsetX: fit.offsetX + view.panX,
      offsetY: fit.offsetY + view.panY,
    }

    if (animate) {
      // Animate by drawing incrementally.
      let i = 0
      const batch = Math.max(1, Math.ceil(drawn / 40))
      const drawBatch = () => {
        const end = Math.min(drawn, i + batch)
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        for (; i < end; i++) {
          const s = segments[i]
          const color = colors[Math.min(s.depth, colors.length - 1)] || colors[0]
          ctx.strokeStyle = color
          ctx.lineWidth = Math.max(0.4, lineWidth - s.depth * 0.12)
          ctx.beginPath()
          ctx.moveTo(s.x1 * t.scale + t.offsetX, s.y1 * t.scale + t.offsetY)
          ctx.lineTo(s.x2 * t.scale + t.offsetX, s.y2 * t.scale + t.offsetY)
          ctx.stroke()
        }
        if (i < drawn) requestAnimationFrame(drawBatch)
      }
      drawBatch()
    } else {
      // Static full draw.
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      for (let i = 0; i < drawn; i++) {
        const s = segments[i]
        const color = colors[Math.min(s.depth, colors.length - 1)] || colors[0]
        ctx.strokeStyle = color
        ctx.lineWidth = Math.max(0.4, lineWidth - s.depth * 0.12)
        ctx.beginPath()
        ctx.moveTo(s.x1 * t.scale + t.offsetX, s.y1 * t.scale + t.offsetY)
        ctx.lineTo(s.x2 * t.scale + t.offsetX, s.y2 * t.scale + t.offsetY)
        ctx.stroke()
      }
    }
  }, [segments, bounds, colors, lineWidth, background, view, drawn, animate, ref])

  useEffect(() => {
    resize()
    const onResize = () => resize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [resize])

  // ---- Wheel zoom (centered on cursor) ----
  const onWheel = useCallback(
    (e) => {
      e.preventDefault()
      const canvas = ref.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      setView((v) => {
        const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1
        const newZoom = Math.min(20, Math.max(0.2, v.zoom * factor))
        // keep cursor point stable
        const k = newZoom / v.zoom
        return {
          zoom: newZoom,
          panX: mx - (mx - v.panX) * k,
          panY: my - (my - v.panY) * k,
        }
      })
    },
    [ref]
  )

  // ---- Drag pan ----
  const onPointerDown = (e) => {
    dragRef.current = { x: e.clientX, y: e.clientY, panX: view.panX, panY: view.panY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    setView((v) => ({ ...v, panX: dragRef.current.panX + dx, panY: dragRef.current.panY + dy }))
  }
  const onPointerUp = (e) => {
    dragRef.current = null
    e.currentTarget.releasePointerCapture?.(e.pointerId)
  }

  return (
    <div ref={containerRef} className="absolute inset-0">
      <canvas
        ref={ref}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        className="block h-full w-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
      />
      <div className="pointer-events-none absolute bottom-3 right-4 text-[10px] uppercase tracking-wider text-slate-600">
        scroll · zoom &nbsp;|&nbsp; drag · pan
      </div>
    </div>
  )
})
