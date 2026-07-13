// ===========================================================================
//  src/lib/lsystem/render.js
// ---------------------------------------------------------------------------
//  Rendering helpers that turn the PURE segment list produced by
//  interpretTurtle() into pixels (Canvas) or vector data (SVG).
//  Coloring is DEPTH-BASED: the branch nesting level (depth) drives a color
//  gradient so the recursive structure of the L-System is visually obvious.
// ===========================================================================

// Build a smooth color gradient (array of rgb strings) between two hex colors.
function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ]
}

export function makeGradient(stops, depthMax) {
  if (depthMax <= 0) return [stops[0]]
  const out = []
  for (let i = 0; i <= depthMax; i++) {
    const t = i / depthMax
    const seg = t * (stops.length - 1)
    const idx = Math.min(Math.floor(seg), stops.length - 2)
    const localT = seg - idx
    const a = hexToRgb(stops[idx])
    const b = hexToRgb(stops[idx + 1])
    const r = Math.round(a[0] + (b[0] - a[0]) * localT)
    const g = Math.round(a[1] + (b[1] - a[1]) * localT)
    const bl = Math.round(a[2] + (b[2] - a[2]) * localT)
    out.push(`rgb(${r}, ${g}, ${bl})`)
  }
  return out
}

// Compute a transform that fits `bounds` into a (w x h) viewport with padding.
export function fitTransform(bounds, w, h, padding = 0.08) {
  const bw = Math.max(bounds.maxX - bounds.minX, 1)
  const bh = Math.max(bounds.maxY - bounds.minY, 1)
  const padX = w * padding
  const padY = h * padding
  const scale = Math.min((w - 2 * padX) / bw, (h - 2 * padY) / bh)
  const offsetX = (w - bw * scale) / 2 - bounds.minX * scale
  const offsetY = (h - bh * scale) / 2 - bounds.minY * scale
  return { scale, offsetX, offsetY }
}

// Draw segments onto a 2D canvas context.
//   ctx         : CanvasRenderingContext2D
//   segments    : [{ x1,y1,x2,y2,depth }]
//   transform   : { scale, offsetX, offsetY } from fitTransform()
//   colors      : array of color strings indexed by depth
//   opts        : { lineWidth, background, upTo }  upTo limits drawn segments
//                 (used for the segmented "growth" animation)
export function drawSegments(ctx, segments, transform, colors, opts = {}) {
  const { scale, offsetX, offsetY } = transform
  const { lineWidth = 1, background = null, upTo = segments.length } = opts

  if (background) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  }

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const n = Math.min(upTo, segments.length)
  // Group by depth to minimise state changes & stroke calls.
  for (let i = 0; i < n; i++) {
    const s = segments[i]
    const color = colors[Math.min(s.depth, colors.length - 1)] || colors[0]
    ctx.strokeStyle = color
    // Thinner strokes for deeper (smaller) branches.
    ctx.lineWidth = Math.max(0.4, lineWidth - s.depth * 0.12)
    ctx.beginPath()
    ctx.moveTo(s.x1 * scale + offsetX, s.y1 * scale + offsetY)
    ctx.lineTo(s.x2 * scale + offsetX, s.y2 * scale + offsetY)
    ctx.stroke()
  }
}

// Serialize segments to an SVG string (for export). Mirrors the canvas draw.
export function segmentsToSVG(segments, bounds, colors, opts = {}) {
  const { width = 1200, height = 1200, lineWidth = 1.2, background = '#0a0c10' } = opts
  const t = fitTransform(bounds, width, height, 0.06)
  const { scale, offsetX, offsetY } = t

  const paths = segments
    .map((s) => {
      const color = colors[Math.min(s.depth, colors.length - 1)] || colors[0]
      const lw = Math.max(0.4, lineWidth - s.depth * 0.12)
      const x1 = (s.x1 * scale + offsetX).toFixed(2)
      const y1 = (s.y1 * scale + offsetY).toFixed(2)
      const x2 = (s.x2 * scale + offsetX).toFixed(2)
      const y2 = (s.y2 * scale + offsetY).toFixed(2)
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${lw.toFixed(
        2
      )}" stroke-linecap="round"/>`
    })
    .join('\n    ')

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${background}"/>
  <g>
    ${paths}
  </g>
</svg>`
}
