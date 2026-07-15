// ===========================================================================
//  EducationalPanel
// ---------------------------------------------------------------------------
//  Collapsible explainer of the academic concepts: CFG, L-System as a parallel
//  rewriting CFG, and the turtle command mapping. Built for the journal article
//  and the presentation video.
// ===========================================================================
import { useState } from 'react'

export function EducationalPanel() {
  const [open, setOpen] = useState(true)

  return (
    <div className="panel-card w-full max-w-3xl overflow-hidden animate-fade">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
          What is an L-System? · CFG × Turtle Graphics
        </span>
        <span className="text-slate-500">{open ? '−' : '+'}</span>
      </button>

      {open && (
        <div className="grid grid-cols-1 gap-4 px-4 pb-4 md:grid-cols-3">
          <Concept
            title="Context-Free Grammar"
            body="An L-System is a tuple G = (V, Σ, ω, P): an alphabet V, terminals Σ, the start string ω (axiom), and production rules P of the form A → w. Like a CFG, each symbol rewrites independently of its neighbours."
          />
          <Concept
            title="Parallel Rewriting"
            body="At every generation ALL symbols are replaced simultaneously. This is a parallel (context-free) derivation: ω ⇒ ω₁ ⇒ ω₂ … The string grows exponentially, which is why high iterations explode in length."
          />
          <Concept
            title="Turtle Mapping"
            body={
              <>
                <Code>F</Code> forward + draw · <Code>f</Code> forward ·{' '}
                <Code>+</Code> turn right · <Code>-</Code> turn left ·{' '}
                <Code>[</Code> push state · <Code>]</Code> pop state. The [ ]
                stack is a push-down store — enabling recursive branches.
              </>
            }
          />
        </div>
      )}
    </div>
  )
}

function Concept({ title, body }) {
  return (
    <div className="rounded-lg border border-edge bg-ink-900 p-3">
      <div className="mb-1.5 text-xs font-semibold text-moss-300">{title}</div>
      <p className="text-[11.5px] leading-relaxed text-slate-400">{body}</p>
    </div>
  )
}

function Code({ children }) {
  return (
    <code className="rounded bg-ink-800 px-1 py-0.5 font-mono text-[11px] text-slate-200">
      {children}
    </code>
  )
}
