import { useRef, useState, useMemo, useCallback } from 'react'
import { getPresetById } from './data/presets'
import { parseRules, rewrite, derive } from './lib/lsystem/rewrite'
import { interpretTurtle } from './lib/lsystem/turtle'
import { makeGradient, segmentsToSVG } from './lib/lsystem/render'
import { FractalCanvas } from './components/FractalCanvas'
import { RuleEditor } from './components/RuleEditor'
import { StringViewer } from './components/StringViewer'
import { PresetGrid } from './components/PresetGrid'
import { EducationalPanel } from './components/EducationalPanel'

const MAX_DISPLAY_CHARS = 2400

export default function App() {
  // ---- L-System parameters (controlled by the editor) --------------------
  const [axiom, setAxiom] = useState('X')
  const [rulesText, setRulesText] = useState(['X -> F+[[X]-X]-F[-FX]+X', 'F -> FF'].join('\n'))
  const [iterations, setIterations] = useState(6)
  const [angle, setAngle] = useState(25)
  const [stepLength, setStepLength] = useState(6)
  const [stepScale, setStepScale] = useState(1)
  const [activeId, setActiveId] = useState('plant')

  // ---- Visual / render options -------------------------------------------
  const [palette, setPalette] = useState(['#065f46', '#6ee7b7'])
  const [lineWidth, setLineWidth] = useState(1.4)
  const [background, setBackground] = useState('#0a0c10')
  const [animate, setAnimate] = useState(true)
  const [showDerivation, setShowDerivation] = useState(true)

  const canvasRef = useRef(null)

  // ---- Pure computation: rewrite -> turtle segments ----------------------
  const { result, derivation, displayString } = useMemo(() => {
    const rules = parseRules(rulesText.split('\n'))
    const str = rewrite(axiom, rules, iterations)
    const interp = interpretTurtle(str, {
      angle,
      stepLength,
      stepScale,
    })
    const steps = derive(axiom, rules, 3)
    const truncated =
      str.length > MAX_DISPLAY_CHARS
        ? str.slice(0, MAX_DISPLAY_CHARS)
        : str
    return { result: interp, derivation: steps, displayString: truncated }
  }, [axiom, rulesText, iterations, angle, stepLength, stepScale])

  const colors = useMemo(
    () => makeGradient(palette, result.depthMax),
    [palette, result.depthMax]
  )

  // The fit transform is computed inside FractalCanvas (it knows its own pixel
  // size) so resizing / zoom / pan always stay correct. We only pass bounds.

  // ---- Preset loading (with fade animation handled in component) ---------
  const loadPreset = useCallback((id) => {
    const p = getPresetById(id)
    setActiveId(id)
    setAxiom(p.axiom)
    setRulesText(p.rules.join('\n'))
    setIterations(p.iterations)
    setAngle(p.angle)
    setStepLength(p.stepLength)
    setStepScale(p.stepScale ?? 1)
    setPalette(p.palette)
    setLineWidth(p.lineWidth)
    setBackground(p.background)
  }, [])

  // ---- Export helpers ----------------------------------------------------
  const exportPNG = useCallback(() => {
    const el = canvasRef.current
    if (!el) return
    const link = document.createElement('a')
    link.download = `l-sculpt-${activeId}.png`
    link.href = el.toDataURL('image/png')
    link.click()
  }, [activeId])

  const exportSVG = useCallback(() => {
    const svg = segmentsToSVG(result.segments, result.bounds, colors, {
      width: 1600,
      height: 1600,
      lineWidth,
      background,
    })
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = `l-sculpt-${activeId}.svg`
    link.href = url
    link.click()
    URL.revokeObjectURL(url)
  }, [result, colors, lineWidth, background, activeId])

  // ---- Layout: fixed left control panel + dominant center canvas ---------
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-ink-950">
      {/* ============ LEFT CONTROL PANEL (fixed width) ============ */}
      <aside className="flex h-full w-[380px] shrink-0 flex-col border-r border-edge bg-ink-900">
        {/* Branding */}
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-edge">
          <Logo />
          <div className="leading-tight">
            <div className="text-[15px] font-semibold tracking-tight text-slate-100">
              L<span className="text-moss-400">·</span>Sculpt
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
              L-System Fractal Studio
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <PresetGrid
            activeId={activeId}
            onSelect={loadPreset}
          />

          <RuleEditor
            axiom={axiom}
            setAxiom={setAxiom}
            rulesText={rulesText}
            setRulesText={setRulesText}
            iterations={iterations}
            setIterations={setIterations}
            angle={angle}
            setAngle={setAngle}
            stepLength={stepLength}
            setStepLength={setStepLength}
            stepScale={stepScale}
            setStepScale={setStepScale}
          />

          <StringViewer
            string={displayString}
            totalLength={rewrite(axiom, parseRules(rulesText.split('\n')), iterations).length}
            derivation={derivation}
            showDerivation={showDerivation}
            setShowDerivation={setShowDerivation}
            iterations={iterations}
          />
        </div>
      </aside>

      {/* ============ CENTER CANVAS (dominant) ============ */}
      <main className="relative flex-1 min-w-0">
        {/* Top bar overlay */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-4">
          <div className="pointer-events-auto panel-card px-3 py-1.5 text-xs text-slate-400">
            {result.segments.length.toLocaleString()} segments · depth {result.depthMax}
          </div>
          <div className="pointer-events-auto flex gap-2">
            <button className="btn" onClick={() => setAnimate((a) => !a)}>
              {animate ? '● Growth' : '○ Growth'}
            </button>
            <button className="btn" onClick={exportPNG}>PNG</button>
            <button className="btn" onClick={exportSVG}>SVG</button>
          </div>
        </div>

        <FractalCanvas
          ref={canvasRef}
          segments={result.segments}
          bounds={result.bounds}
          colors={colors}
          lineWidth={lineWidth}
          background={background}
          animate={animate}
        />

        {/* Bottom-left educational panel toggle */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex justify-center px-6 pb-5">
          <EducationalPanel />
        </div>
      </main>
    </div>
  )
}

function Logo() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" className="shrink-0">
      <path
        d="M16 3 L16 29 M16 11 L8 5 M16 11 L24 5 M16 19 L9 14 M16 19 L23 14"
        stroke="#34d399"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="3" r="2.2" fill="#6ee7b7" />
    </svg>
  )
}
