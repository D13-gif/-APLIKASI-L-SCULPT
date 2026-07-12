// ===========================================================================
//  src/lib/lsystem/turtle.js
// ---------------------------------------------------------------------------
//  TURTLE GRAPHICS INTERPRETER
// ---------------------------------------------------------------------------
//  The expanded L-System string is interpreted by a "turtle" that walks the
//  plane leaving a trail. The classic commands (primitives) are:
//
//     F  : move forward  -> draw a line segment
//     f  : move forward  -> move WITHOUT drawing (pen up)
//     +  : turn right by `angle` degrees
//     -  : turn left  by `angle` degrees
//     [  : PUSH current turtle state (pos + heading) onto a stack
//     ]  : POP  turtle state from the stack
//
//  The [ ] push/pop brackets are exactly the operations of a PUSH-DOWN
//  AUTOMATON: they let the turtle remember a branching point and return to it,
//  which is what gives L-Systems the ability to draw recursive trees/plants.
//
//  The interpreter produces a pure list of line SEGMENTS (no canvas / DOM
//  dependency) so the rendering layer and the grammar logic stay decoupled.
// ===========================================================================

// Turtle command primitives (alphabet accepted by the interpreter).
export const TURTLE_COMMANDS = {
  FORWARD_DRAW: 'F', // move forward and draw
  FORWARD_MOVE: 'f', // move forward without drawing
  TURN_RIGHT: '+',   // yaw clockwise
  TURN_LEFT: '-',    // yaw counter-clockwise
  PUSH: '[',
  POP: ']',
}

// Default behaviour for any symbol not listed above: ignore it (it is a
// non-drawing terminal such as X, Y, A used only for grammar structure).
const NOOP_SYMBOLS = new Set(['X', 'Y', 'A', 'B', 'C', 'D', 'G'])

// Interpret a string into an array of drawable line segments.
//   str        : the rewritten L-System string
//   options    : { angle, stepLength, stepScale, startAngle }
//     angle       : turn angle in degrees (+/-)
//     stepLength  : base forward distance (in turtle units)
//     stepScale   : per-depth length multiplier (for tapering branches),
//                   applied when a branch is pushed via '['
//     startAngle  : initial heading in degrees (0 = pointing right)
//   returns    : { segments, bounds, depthMax }
//     segments : [{ x1, y1, x2, y2, depth }]  depth = branch nesting level
//     bounds   : { minX, minY, maxX, maxY }   axis-aligned bounding box
//     depthMax : maximum branch depth reached (for depth-based coloring)
export function interpretTurtle(str, options = {}) {
  const {
    angle = 25,
    stepLength = 10,
    stepScale = 1,
    startAngle = -90, // default: point "up" like a growing plant
  } = options

  // Mutable turtle state.
  let x = 0
  let y = 0
  let heading = (startAngle * Math.PI) / 180
  let depth = 0 // current branch nesting depth (stack size)
  let step = stepLength

  const stack = [] // push-down store for [ and ]
  const segments = []
  const minX = { v: Infinity }
  const minY = { v: Infinity }
  const maxX = { v: -Infinity }
  const maxY = { v: -Infinity }
  let depthMax = 0

  const track = (px, py) => {
    if (px < minX.v) minX.v = px
    if (py < minY.v) minY.v = py
    if (px > maxX.v) maxX.v = px
    if (py > maxY.v) maxY.v = py
  }
  track(0, 0)

  const rad = (deg) => (deg * Math.PI) / 180

  for (const ch of str) {
    switch (ch) {
      case TURTLE_COMMANDS.FORWARD_DRAW: {
        const nx = x + Math.cos(heading) * step
        const ny = y + Math.sin(heading) * step
        track(x, y)
        track(nx, ny)
        segments.push({ x1: x, y1: y, x2: nx, y2: ny, depth })
        x = nx
        y = ny
        break
      }
      case TURTLE_COMMANDS.FORWARD_MOVE: {
        const nx = x + Math.cos(heading) * step
        const ny = y + Math.sin(heading) * step
        track(nx, ny)
        x = nx
        y = ny
        break
      }
      case TURTLE_COMMANDS.TURN_RIGHT:
        heading += rad(angle)
        break
      case TURTLE_COMMANDS.TURN_LEFT:
        heading -= rad(angle)
        break
      case TURTLE_COMMANDS.PUSH: {
        // Save full state (position, heading, step, depth) onto the stack.
        stack.push({ x, y, heading, step, depth })
        depth += 1
        if (depth > depthMax) depthMax = depth
        // Taper branch length at each nesting level (optional artistic effect).
        if (stepScale && stepScale < 1) step *= stepScale
        break
      }
      case TURTLE_COMMANDS.POP: {
        const s = stack.pop()
        if (s) {
          x = s.x
          y = s.y
          heading = s.heading
          step = s.step
          depth = s.depth
        }
        break
      }
      default:
        // Symbols such as X / Y are grammar-only terminals: no turtle action.
        if (!NOOP_SYMBOLS.has(ch)) {
          // Unknown single chars are treated as no-ops as well; keep silent.
        }
        break
    }
  }

  return {
    segments,
    bounds: {
      minX: minX.v,
      minY: minY.v,
      maxX: maxX.v,
      maxY: maxY.v,
    },
    depthMax,
  }
}
