// ===========================================================================
//  PresetGrid
// ---------------------------------------------------------------------------
//  Cards of ready-made L-Systems grouped by category. Selecting one loads its
//  CFG + turtle parameters into the editor (with a fade transition).
// ===========================================================================
import { PRESETS, CATEGORY_LABELS } from '../data/presets'

export function PresetGrid({ activeId, onSelect }) {
  const categories = ['classic', 'plant', 'batik']
  return (
    <section className="space-y-4">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400 border-b border-edge pb-2">
        Presets
      </h2>
      {categories.map((cat) => (
        <div key={cat} className="space-y-2">
          <div className="text-[10px] uppercase tracking-wider text-slate-500">
            {CATEGORY_LABELS[cat]}
          </div>
          <div className="grid grid-cols-1 gap-2">
            {PRESETS.filter((p) => p.category === cat).map((p) => (
              <button
                key={p.id}
                onClick={() => onSelect(p.id)}
                className={`preset-card text-left animate-fade ${
                  activeId === p.id ? 'preset-card-active' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-100">{p.name}</span>
                  <Swatch colors={p.palette} />
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-500">{p.tagline}</div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

function Swatch({ colors }) {
  return (
    <span
      className="h-3 w-8 rounded-full border border-edge"
      style={{
        background: `linear-gradient(90deg, ${colors[0]}, ${colors[colors.length - 1]})`,
      }}
    />
  )
}
