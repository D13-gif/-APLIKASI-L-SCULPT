// ===========================================================================
//  StringViewer
// ---------------------------------------------------------------------------
//  Shows the REWRITTEN string of the selected iteration, truncated with a
//  total-character counter to avoid overflow at high iterations, plus a
//  step-by-step derivation trace of the first few generations — this is the
//  clearest view of the CFG rewriting process.
// ===========================================================================

const TRUNCATE_AT = 2400

export function StringViewer({
  string,
  totalLength,
  derivation,
  showDerivation,
  setShowDerivation,
  iterations,
}) {
  const truncated = string.length > TRUNCATE_AT
  const shown = truncated ? string.slice(0, TRUNCATE_AT) : string

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between border-b border-edge pb-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          Rewritten String · gen {iterations}
        </h2>
        <span className="font-mono text-[11px] text-slate-500">
          {totalLength.toLocaleString()} chars
        </span>
      </div>

      <pre className="max-h-28 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-edge bg-ink-900 p-3 font-mono text-[11px] leading-relaxed text-slate-300">
{shown}
{truncated && `\n… (${totalLength.toLocaleString()} characters total)`}
      </pre>

      <button
        onClick={() => setShowDerivation((s) => !s)}
        className="text-[11px] text-moss-300/80 hover:text-moss-300 transition-colors"
      >
        {showDerivation ? '▾ Hide' : '▸ Show'} derivation trace (first 3 gens)
      </button>

      {showDerivation && (
        <div className="animate-fade space-y-2">
          {derivation.map((s, i) => (
            <div key={i} className="rounded-lg border border-edge bg-ink-900 p-2.5">
              <div className="mb-1 flex items-center gap-2">
                <span className="rounded bg-ink-800 px-1.5 py-0.5 font-mono text-[10px] text-moss-300">
                  {i === 0 ? 'ω' : `→ gen ${i}`}
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  {s.length.toLocaleString()} chars
                </span>
              </div>
              <pre className="max-h-20 overflow-auto whitespace-pre-wrap break-all font-mono text-[10.5px] leading-relaxed text-slate-400">
                {s.length > 600 ? s.slice(0, 600) + ` … (+${s.length - 600} chars)` : s}
              </pre>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
