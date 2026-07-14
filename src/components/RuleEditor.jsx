// ===========================================================================
//  RuleEditor
// ---------------------------------------------------------------------------
//  Interactive editor for the L-System CFG: axiom (start symbol), production
//  rules (one per line, "A -> w"), iteration count, and turtle parameters.
// ===========================================================================
import { Slider } from './Slider'

export function RuleEditor({
  axiom,
  setAxiom,
  rulesText,
  setRulesText,
  iterations,
  setIterations,
  angle,
  setAngle,
  stepLength,
  setStepLength,
  stepScale,
  setStepScale,
}) {
  return (
    <section className="space-y-4">
      <SectionTitle>Grammar · CFG</SectionTitle>

      <div>
        <label className="field-label">Axiom (start symbol ω)</label>
        <input
          value={axiom}
          onChange={(e) => setAxiom(e.target.value)}
          spellCheck={false}
          className="mt-1.5 w-full rounded-lg border border-edge bg-ink-900 px-3 py-2 font-mono text-sm text-moss-300 outline-none focus:border-moss-400/60"
        />
      </div>

      <div>
        <label className="field-label">Production rules (A → w)</label>
        <textarea
          value={rulesText}
          onChange={(e) => setRulesText(e.target.value)}
          spellCheck={false}
          rows={4}
          className="mt-1.5 w-full resize-y rounded-lg border border-edge bg-ink-900 px-3 py-2 font-mono text-[13px] leading-relaxed text-slate-300 outline-none focus:border-moss-400/60"
        />
        <p className="mt-1 text-[10px] text-slate-500">
          One rule per line. Symbols without a rule are copied verbatim.
        </p>
      </div>

      <Slider
        label="Iterations (derivations)"
        value={iterations}
        min={0}
        max={10}
        step={1}
        onChange={setIterations}
        suffix={`gen ${iterations}`}
      />
      <Slider
        label="Turn angle"
        value={angle}
        min={0}
        max={180}
        step={0.5}
        onChange={setAngle}
        suffix="°"
      />
      <Slider
        label="Step length"
        value={stepLength}
        min={1}
        max={40}
        step={0.5}
        onChange={setStepLength}
        suffix="u"
      />
      <Slider
        label="Branch taper (per [ )"
        value={stepScale}
        min={0.6}
        max={1}
        step={0.01}
        onChange={setStepScale}
        suffix="×"
      />
    </section>
  )
}

function SectionTitle({ children }) {
  return (
    <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400 border-b border-edge pb-2">
      {children}
    </h2>
  )
}
