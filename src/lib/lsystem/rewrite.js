// ===========================================================================
//  src/lib/lsystem/rewrite.js
// ---------------------------------------------------------------------------
//  CORE CONCEPT (Context-Free Grammar / CFG):
//  An L-System is a parallel rewriting system and a special case of a
//  Context-Free Grammar. It is defined as a tuple G = (V, Σ, ω, P) where:
//    - V   : a set of non-terminal + terminal symbols (the alphabet)
//    - Σ   : the terminal symbols (drawn / ignored by the turtle)
//    - ω   : the AXIOM — the start/initial string (the CFG start symbol)
//    - P   : a set of PRODUCTION RULES of the form  A -> w
//            where A is a single symbol and w is a replacement string.
//
//  On every generation (derivation step) ALL symbols of the current string
//  are replaced *simultaneously* (in parallel) according to P — analogous to
//  a (parallel) leftmost derivation in a CFG. Symbols without a matching rule
//  are copied verbatim (they are terminals that remain unchanged).
// ===========================================================================

// Parse a list of "A -> BBB" text lines into a deterministic rule map.
// Each symbol maps to exactly one successor string (deterministic L-System).
//   input : array of strings, e.g. ["F -> F+F-F-F+F", "X -> F-[[X]+X]+F[+FX]-X"]
//   returns: { F: "F+F-F-F+F", X: "F-[[X]+X]+F[+FX]-X" }
export function parseRules(rawRules) {
  const map = {}
  for (const line of rawRules) {
    if (!line) continue
    // Allow both "->" and "=>" as the separator.
    const m = line.match(/^\s*([^\s=>-]+)\s*(?:->|=>)\s*(.*)$/)
    if (!m) continue
    const symbol = m[1].trim()
    const successor = m[2].trim()
    if (symbol) map[symbol] = successor
  }
  return map
}

// Deterministic rewriting of the axiom over `iterations` generations.
//   axiom      : initial string (the CFG start symbol ω)
//   rules      : { symbol -> successor }  (production rules P)
//   iterations : number of parallel derivation steps
//   returns    : the fully expanded string after `iterations` derivations
//
// NOTE: this is the heart of the CFG demonstration. Each pass scans the whole
// string; for every symbol we look up its production and substitute. Because
// every symbol is rewritten at once, the growth is exponential (~|w|^n).
export function rewrite(axiom, rules, iterations) {
  let current = axiom
  for (let gen = 0; gen < iterations; gen++) {
    let next = ''
    for (const ch of current) {
      // Parallel replacement: symbol → successor, or copy if no rule exists.
      next += rules[ch] !== undefined ? rules[ch] : ch
    }
    current = next
  }
  return current
}

// Build the step-by-step derivation strings for the first `maxSteps` generations.
// Useful for the educational "derivation trace" panel that shows how the CFG
// unfolds generation by generation.
export function derive(axiom, rules, maxSteps) {
  const steps = [axiom]
  let current = axiom
  const limit = Math.min(maxSteps, 8)
  for (let gen = 0; gen < limit; gen++) {
    let next = ''
    for (const ch of current) {
      next += rules[ch] !== undefined ? rules[ch] : ch
    }
    current = next
    steps.push(current)
  }
  return steps
}
