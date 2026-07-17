// ===========================================================================
//  src/data/presets.js
// ---------------------------------------------------------------------------
//  Ready-to-use L-System presets. Each preset demonstrates a different
//  Context-Free Grammar (axiom + production rules) and a different turtle
//  parameter set. Two presets (Parang & Mega Mendung) are original
//  Indonesia-themed geometrical "batik" patterns as originality bonus.
// ===========================================================================

// Helper to build a preset object.
function preset(p) {
  return {
    // Display
    id: p.id,
    name: p.name,
    tagline: p.tagline,
    category: p.category, // 'classic' | 'plant' | 'batik'
    // CFG definition
    axiom: p.axiom,
    rules: p.rules, // array of "A -> w" strings
    // Turtle parameters
    angle: p.angle,
    stepLength: p.stepLength,
    stepScale: p.stepScale ?? 1,
    iterations: p.iterations,
    startAngle: p.startAngle ?? -90,
    // Visual theming
    palette: p.palette, // [fromHex, toHex] depth gradient
    lineWidth: p.lineWidth ?? 1.2,
    background: p.background ?? '#0a0c10',
  }
}

export const PRESETS = [
  // -------------------------------------------------------------------------
  // CLASSIC GEOMETRIC FRACTALS
  // -------------------------------------------------------------------------
  preset({
    id: 'koch',
    name: 'Koch Snowflake',
    tagline: 'F → F+F−F−F+F',
    category: 'classic',
    axiom: 'F++F++F',
    rules: ['F -> F+F--F+F'],
    angle: 60,
    stepLength: 8,
    iterations: 4,
    startAngle: 0,
    palette: ['#38bdf8', '#e0f2fe'],
    lineWidth: 1.4,
  }),

  preset({
    id: 'sierpinski',
    name: 'Sierpiński Triangle',
    tagline: 'A → B−A−B,  B → A+B+A',
    category: 'classic',
    axiom: 'A',
    rules: ['A -> B-A-B', 'B -> A+B+A'],
    angle: 60,
    stepLength: 10,
    iterations: 5,
    startAngle: 0,
    palette: ['#a78bfa', '#f5d0fe'],
    lineWidth: 1.2,
  }),

  preset({
    id: 'dragon',
    name: 'Heighway Dragon',
    tagline: 'X → X+YF+,  Y → −FX−Y',
    category: 'classic',
    axiom: 'FX',
    rules: ['X -> X+YF+', 'Y -> -FX-Y'],
    angle: 90,
    stepLength: 8,
    iterations: 11,
    startAngle: 0,
    palette: ['#fb7185', '#fde68a'],
    lineWidth: 1.3,
  }),

  // -------------------------------------------------------------------------
  // BRACKETED PLANTS (push/pop stack → push-down automaton behaviour)
  // -------------------------------------------------------------------------
  preset({
    id: 'plant',
    name: 'Fractal Plant',
    tagline: 'X → F+[[X]−X]−F[−FX]+X',
    category: 'plant',
    axiom: 'X',
    rules: ['X -> F+[[X]-X]-F[-FX]+X', 'F -> FF'],
    angle: 25,
    stepLength: 6,
    stepScale: 1,
    iterations: 6,
    startAngle: -90,
    palette: ['#065f46', '#6ee7b7'], // dark green → bright green (depth)
    lineWidth: 1.4,
  }),

  preset({
    id: 'bush',
    name: 'Bushy Weed',
    tagline: 'F → FF−[−F+F+F]+[+F−F−F]',
    category: 'plant',
    axiom: 'F',
    rules: ['F -> FF-[-F+F+F]+[+F-F-F]'],
    angle: 22.5,
    stepLength: 6,
    stepScale: 1,
    iterations: 5,
    startAngle: -90,
    palette: ['#14532d', '#a7f3d0'],
    lineWidth: 1.3,
  }),

  // -------------------------------------------------------------------------
  // ORIGINAL INDONESIA-THEMED BATIK GEOMETRY (originality bonus)
  // -------------------------------------------------------------------------
  preset({
    id: 'parang',
    name: 'Parang (Batik)',
    tagline: 'Slanted S-curve batik motif',
    category: 'batik',
    axiom: 'X',
    // A slanted, repeating S-spiral reminiscent of the Parang curiga motif.
    rules: ['X -> F[+X][-X]F-X', 'F -> FF'],
    angle: 28,
    stepLength: 7,
    stepScale: 0.92,
    iterations: 6,
    startAngle: -90,
    palette: ['#f59e0b', '#fde68a'], // gold batik tones
    lineWidth: 1.4,
  }),

  preset({
    id: 'megamendung',
    name: 'Mega Mendung',
    tagline: 'Cloud-spiral batik of Cirebon',
    category: 'batik',
    axiom: 'X',
    // Concentric curling branches evoking the Cirebon cloud motif.
    rules: ['X -> F[+X]F[-X]+X', 'F -> FF'],
    angle: 20,
    stepLength: 6,
    stepScale: 0.9,
    iterations: 6,
    startAngle: -90,
    palette: ['#0ea5e9', '#bae6fd'], // cool cloud blue gradient
    lineWidth: 1.3,
  }),
]

export const CATEGORY_LABELS = {
  classic: 'Geometric Fractals',
  plant: 'Bracketed Plants',
  batik: 'Batik (Indonesia)',
}

export function getPresetById(id) {
  return PRESETS.find((p) => p.id === id) || PRESETS[0]
}
