import { useState } from 'react'

// Reusable labelled range slider with live numeric readout & smooth transition.
export function Slider({ label, value, min, max, step, onChange, suffix = '' }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="field-label">{label}</label>
        <span className="font-mono text-xs text-moss-300">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="mt-2 w-full transition-opacity"
      />
    </div>
  )
}
