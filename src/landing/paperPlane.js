// Folds a sheet of paper into a paper airplane and flies it off to the right.
//
// The sheet is cut into flat pieces along every crease. Each piece sits inside
// one wrapper per fold it takes part in (innermost = first fold), and each
// wrapper rotates in 3D about its crease. Because every fold except the wings
// ends flat (180°), each crease can be written in the same screen-plane
// coordinates, which keeps the geometry simple.

const EASE = 'cubic-bezier(0.45, 0, 0.25, 1)'

// Timeline, in ms from the click.
const LIFT = { start: 0, dur: 500 }
const FOLD_CORNERS = { start: 550, dur: 420 }
const FOLD_EDGES = { start: 1070, dur: 420 }
const FOLD_HALF = { start: 1590, dur: 460 }
const FOLD_WINGS = { start: 2150, dur: 420 }
const FLIGHT = { start: 2720, dur: 1100 }

// Each crease is dotted onto the paper just before its fold, and fades once
// the fold is done.
const CREASE_LEAD = 260
const CREASE_FADE_IN = 180
const CREASE_FADE_OUT = 160

// Every time a piece is folded over, it ends up this much darker, so the
// layers read; mid-fold (standing on edge) it dips a little further.
const LAYER_SHADE = 0.09
const EDGE_ON_SHADE = 0.1
const TOTAL = FLIGHT.start + FLIGHT.dur
export const FOLD_DURATION = TOTAL

// Named stretches of the timeline, for the debug scrubber.
export const PHASES = [
  { name: 'Lift off the page', ...LIFT },
  { name: 'Fold corners', ...FOLD_CORNERS },
  { name: 'Fold edges', ...FOLD_EDGES },
  { name: 'Fold in half', ...FOLD_HALF },
  { name: 'Fold wings', ...FOLD_WINGS },
  { name: 'Wind up', start: FOLD_WINGS.start + FOLD_WINGS.dur, dur: FLIGHT.start - FOLD_WINGS.start - FOLD_WINGS.dur },
  { name: 'Flight', ...FLIGHT },
]

/* ---- 2D geometry --------------------------------------------------------- */

// Affine map [a, b, c, d, e, f]: x' = a·x + c·y + e, y' = b·x + d·y + f.
const IDENTITY = [1, 0, 0, 1, 0, 0]

const apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]
const applyLinear = (m, [x, y]) => [m[0] * x + m[2] * y, m[1] * x + m[3] * y]

// m ∘ n: apply n first.
const compose = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
]

function invert(m) {
  const det = m[0] * m[3] - m[1] * m[2]
  const a = m[3] / det
  const b = -m[1] / det
  const c = -m[2] / det
  const d = m[0] / det
  return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])]
}

// Mirror across the line through p with unit direction u.
function reflection(p, [ux, uy]) {
  const a = 2 * ux * ux - 1
  const b = 2 * ux * uy
  const d = 2 * uy * uy - 1
  return [a, b, b, d, p[0] - (a * p[0] + b * p[1]), p[1] - (b * p[0] + d * p[1])]
}

const unit = ([x, y]) => {
  const len = Math.hypot(x, y)
  return [x / len, y / len]
}

// > 0 on one side of the line, < 0 on the other.
const side = (p, u, v) => u[0] * (v[1] - p[1]) - u[1] * (v[0] - p[0])

const centroid = (poly) => {
  const n = poly.length
  return poly.reduce(([sx, sy], [x, y]) => [sx + x / n, sy + y / n], [0, 0])
}

const signedArea = (poly) =>
  poly.reduce((sum, [x, y], i) => {
    const [nx, ny] = poly[(i + 1) % poly.length]
    return sum + x * ny - nx * y
  }, 0) / 2

const area = (poly) => Math.abs(signedArea(poly))

// Splits a convex polygon by a line into its positive and negative sides.
function split(poly, p, u) {
  const pos = []
  const neg = []
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]
    const sa = side(p, u, a)
    const sb = side(p, u, b)
    if (sa >= 0) pos.push(a)
    if (sa <= 0) neg.push(a)
    if ((sa > 0 && sb < 0) || (sa < 0 && sb > 0)) {
      const t = sa / (sa - sb)
      const cut = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      pos.push(cut)
      neg.push(cut)
    }
  })
  return [pos, neg]
}

/* ---- The folds ----------------------------------------------------------- */

// Classic dart, nose pointing right. The sheet is w × h with the nose at the
// middle of the right edge; c is the centre crease's height.
function makeFolds(w, h) {
  const c = h / 2
  const nose = [w, c]
  const t = Math.tan((22.5 * Math.PI) / 180)
  const keel = c * 0.3 // depth of the body below the wings at the tail

  // `side` is the side of the crease that moves (sign of `side()` above);
  // `toward` is whether it swings toward the viewer (+1) or away (-1).
  const corners = { ...FOLD_CORNERS, angle: 180, toward: 1, lift: 1 }
  const edges = { ...FOLD_EDGES, angle: 180, toward: 1, lift: 3 }
  const half = { id: 'half', ...FOLD_HALF, angle: 180, toward: -1, lift: -5 }
  const wings = { id: 'wings', ...FOLD_WINGS, angle: 86, lift: 0 }
  const wingCrease = { p: nose, u: unit([-w, -keel]), side: 1 }

  return [
    // Top and bottom corners down to the centre crease.
    { ...corners, p: nose, u: unit([1, 1]), side: -1 },
    { ...corners, p: nose, u: unit([1, -1]), side: 1 },
    // The new slanted edges down to the centre crease again.
    { ...edges, p: nose, u: unit([-1, -t]), side: 1 },
    { ...edges, p: nose, u: unit([-1, t]), side: -1 },
    // In half, flaps outside: the bottom half swings behind the top.
    { ...half, p: [0, c], u: [1, 0], side: 1 },
    // Wings: the near one swings toward the viewer, the far one away.
    { ...wings, ...wingCrease, toward: 1, only: (piece) => !piece.folds.some((f) => f.id === 'half') },
    { ...wings, ...wingCrease, toward: -1, only: (piece) => piece.folds.some((f) => f.id === 'half') },
  ]
}

// Cuts the sheet along every crease, recording which folds move each piece.
function cutPieces(w, h, folds) {
  // `history[k]` is where the piece sat when fold k began (null if fold k
  // didn't apply to it), used to draw fold k's crease on the piece.
  let pieces = [{ poly: [[0, 0], [w, 0], [w, h], [0, h]], map: IDENTITY, folds: [], history: [] }]

  for (const fold of folds) {
    pieces = pieces.flatMap((piece) => {
      if (fold.only && !fold.only(piece)) return [{ ...piece, history: [...piece.history, null] }]
      piece = { ...piece, history: [...piece.history, piece.map] }

      // Pull the crease back onto the flat sheet to cut this piece with it.
      const inv = invert(piece.map)
      const halves = split(piece.poly, apply(inv, fold.p), unit(applyLinear(inv, fold.u)))

      return halves
        .filter((poly) => poly.length >= 3 && area(poly) > 0.5)
        .map((poly) => {
          const moves = Math.sign(side(fold.p, fold.u, apply(piece.map, centroid(poly)))) === fold.side
          if (!moves) return { ...piece, poly }
          return {
            poly,
            map: fold.angle === 180 ? compose(reflection(fold.p, fold.u), piece.map) : piece.map,
            folds: [...piece.folds, fold],
            history: piece.history,
          }
        })
    })
  }
  return pieces
}

/* ---- DOM ----------------------------------------------------------------- */

const div = (className) => {
  const el = document.createElement('div')
  el.className = className
  return el
}

// Every edge pushed outward a little, so neighbouring pieces overlap and
// leave no hairline gaps between them.
const clipPath = (poly) => {
  const d = 2
  const turn = Math.sign(signedArea(poly))
  const normal = (a, b) => {
    const [ux, uy] = unit([b[0] - a[0], b[1] - a[1]])
    return [uy * turn, -ux * turn]
  }
  const points = poly.map((v, i) => {
    const n1 = normal(poly[(i - 1 + poly.length) % poly.length], v)
    const n2 = normal(v, poly[(i + 1) % poly.length])
    // Mitre join, capped so very sharp corners don't spike out.
    const k = Math.min(d / Math.max(1 + n1[0] * n2[0] + n1[1] * n2[1], 0.25), 6 * d)
    return `${v[0] + (n1[0] + n2[0]) * k}px ${v[1] + (n1[1] + n2[1]) * k}px`
  })
  return `polygon(${points.join(', ')})`
}

const SVG = 'http://www.w3.org/2000/svg'

// Dotted lines for the creases that run along this piece's edges, in its flat
// (unfolded) coordinates. Each line is drawn from the same point of the crease
// on every piece, so the dots line up across neighbouring pieces.
function creaseLines(piece, folds, w, h, scale) {
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('class', 'creases')
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
  const lines = []
  folds.forEach((fold, k) => {
    const map = piece.history[k]
    if (!map) return
    const inv = invert(map)
    const p = apply(inv, fold.p)
    const u = unit(applyLinear(inv, fold.u))
    // Only creases this piece actually borders.
    if (Math.min(...piece.poly.map((v) => Math.abs(side(p, u, v)))) > 1) return
    const [x1, y1] = apply(inv, [fold.p[0] - fold.u[0] * 4000, fold.p[1] - fold.u[1] * 4000])
    const [x2, y2] = apply(inv, [fold.p[0] + fold.u[0] * 4000, fold.p[1] + fold.u[1] * 4000])
    const line = document.createElementNS(SVG, 'line')
    Object.entries({ x1, y1, x2, y2, 'stroke-width': 1.4 / scale, 'stroke-dasharray': `${4 / scale} ${4 / scale}` })
      .forEach(([name, value]) => line.setAttribute(name, value))
    svg.append(line)
    lines.push({ line, fold })
  })
  return { svg, lines }
}

function makePiece(piece, folds, w, h, scale, content) {
  const el = div('plane-piece')
  const lines = []

  const front = div('plane-face paper front')
  const frontCreases = creaseLines(piece, folds, w, h, scale)
  front.append(content.cloneNode(true), frontCreases.svg)
  front.style.clipPath = clipPath(piece.poly)
  lines.push(...frontCreases.lines)

  // The back face is turned over, which mirrors its x axis; its content is
  // mirrored back so the ink shows through faintly in the right place.
  const back = div('plane-face paper back')
  const backCreases = creaseLines(piece, folds, w, h, scale)
  back.append(content.cloneNode(true), backCreases.svg)
  back.style.clipPath = clipPath(piece.poly.map(([x, y]) => [w - x, y]))
  lines.push(...backCreases.lines)

  el.append(front, back)
  return { el, faces: [front, back], lines }
}

// A piece's brightness over the whole timeline: a step darker each time it
// is folded over (dipping while it stands on edge), then lit for flight once
// the wings are out: near wing bright, far wing and upright body in shade.
function shadeFrames(piece) {
  const frames = [{ offset: 0, filter: 'brightness(1)' }]
  const at = (ms) => ms / TOTAL
  let level = 1
  for (const fold of piece.folds) {
    if (fold.angle !== 180) continue
    const next = level - LAYER_SHADE
    frames.push(
      { offset: at(fold.start), filter: `brightness(${level})` },
      { offset: at(fold.start + fold.dur / 2), filter: `brightness(${next - EDGE_ON_SHADE})` },
      { offset: at(fold.start + fold.dur), filter: `brightness(${next})` },
    )
    level = next
  }
  const wing = piece.folds.some((f) => f.id === 'wings')
  const light = wing ? (piece.folds.some((f) => f.id === 'half') ? 0.8 : 1.04) : 0.7
  frames.push(
    { offset: at(FOLD_WINGS.start), filter: `brightness(${level})` },
    { offset: at(FOLD_WINGS.start + FOLD_WINGS.dur), filter: `brightness(${level * light})` },
    { offset: 1, filter: `brightness(${level * light})` },
  )
  return frames
}

const rigTransform = ({ x = 0, y = 0, rx = 0, ry = 0, rz = 0, s = 1 }) =>
  `translate3d(${x}px, ${y}px, 0) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`

/**
 * Replaces `card` (a sheet of paper) with a folding copy inside `stage`, and
 * fades `page` (the surface around the sheet) away.
 *
 * Calls `onFlight` as the plane takes off and `onDone` once it is off screen
 * (unless `hold` is set, which leaves the last frame up for scrubbing).
 *
 * Returns a controller: { duration, time, paused, play(), pause(), seek(ms),
 * setRate(rate), cancel() }. `cancel` stops everything and removes the copy.
 */
export function foldIntoPlane({ stage, card, page, onFlight, onDone, hold = false }) {
  const stageRect = stage.getBoundingClientRect()
  const rect = card.getBoundingClientRect()
  const w = rect.width
  const h = rect.height
  const left = rect.left - stageRect.left
  const top = rect.top - stageRect.top

  const rig = div('plane-rig')
  Object.assign(rig.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` })

  const content = card.firstElementChild
  const animations = []

  // How far the sheet shrinks as it lifts off the page.
  const s = Math.min(1, Math.min(560, stageRect.width * 0.62) / w)
  const folds = makeFolds(w, h)

  for (const piece of cutPieces(w, h, folds)) {
    const made = makePiece(piece, folds, w, h, s, content)
    let node = made.el
    for (const face of made.faces) {
      animations.push(face.animate(shadeFrames(piece), { duration: TOTAL, fill: 'both' }))
    }
    for (const { line, fold } of made.lines) {
      const end = fold.start + fold.dur
      animations.push(
        line.animate(
          [
            { offset: 0, opacity: 0 },
            { offset: (fold.start - CREASE_LEAD) / TOTAL, opacity: 0 },
            { offset: (fold.start - CREASE_LEAD + CREASE_FADE_IN) / TOTAL, opacity: 1 },
            { offset: end / TOTAL, opacity: 1 },
            { offset: (end + CREASE_FADE_OUT) / TOTAL, opacity: 0 },
            { offset: 1, opacity: 0 },
          ],
          { duration: TOTAL, fill: 'both' },
        ),
      )
    }
    for (const fold of piece.folds) {
      const wrap = div('plane-fold')
      wrap.append(node)
      node = wrap
      wrap.style.transformOrigin = `${fold.p[0]}px ${fold.p[1]}px`
      const [ux, uy] = fold.u
      const angle = fold.side * fold.toward * fold.angle
      animations.push(
        wrap.animate(
          [
            { transform: `translateZ(0px) rotate3d(${ux}, ${uy}, 0, 0deg)` },
            { transform: `translateZ(${fold.lift}px) rotate3d(${ux}, ${uy}, 0, ${angle}deg)` },
          ],
          { delay: fold.start, duration: fold.dur, easing: EASE, fill: 'both' },
        ),
      )
    }
    rig.append(node)
  }

  // The whole sheet: lifts off the page (shrinks), drops so the folded body is
  // centred, tilts to show the wings, then flies off to the right.
  const centred = (h / 4) * s
  const offscreen = stageRect.width - (left + w / 2) + w * s + 200
  const at = (ms) => ms / TOTAL
  const frames = [
    { offset: 0, easing: EASE, transform: rigTransform({}) },
    { offset: at(LIFT.start + LIFT.dur), transform: rigTransform({ s }) },
    { offset: at(FOLD_HALF.start), easing: EASE, transform: rigTransform({ s }) },
    { offset: at(FOLD_HALF.start + FOLD_HALF.dur), easing: EASE, transform: rigTransform({ y: centred, s }) },
    {
      offset: at(FOLD_WINGS.start + FOLD_WINGS.dur),
      easing: 'ease-in-out',
      transform: rigTransform({ y: centred * 0.4, rx: -38, ry: -10, rz: -4, s: s * 0.95 }),
    },
    // A small pull back before the throw.
    {
      offset: at(FLIGHT.start),
      easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)',
      transform: rigTransform({ x: -w * s * 0.08, y: centred * 0.5, rx: -38, ry: -10, rz: -1, s: s * 0.95 }),
    },
    {
      offset: 1,
      transform: rigTransform({
        x: offscreen,
        y: -stageRect.height * 0.28,
        rx: -32,
        ry: -16,
        rz: -12,
        s: s * 0.8,
      }),
    },
  ]
  const flight = rig.animate(frames, { duration: TOTAL, fill: 'both' })
  animations.push(flight)

  if (page) {
    animations.push(
      page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LIFT.dur, easing: 'ease', fill: 'both' }),
    )
  }

  stage.append(rig)

  // Everything runs on the flight's clock, so seeking and speed changes move
  // the take-off cue along with the animations.
  let frame = requestAnimationFrame(function watch() {
    if (flight.currentTime >= FLIGHT.start) onFlight?.()
    else frame = requestAnimationFrame(watch)
  })
  if (!hold) flight.finished.then(() => onDone?.()).catch(() => {})

  return {
    duration: TOTAL,
    get time() {
      return flight.currentTime
    },
    get paused() {
      return flight.playState !== 'running'
    },
    play() {
      if (flight.currentTime >= TOTAL) this.seek(0)
      animations.forEach((a) => a.play())
    },
    pause() {
      animations.forEach((a) => a.pause())
    },
    seek(ms) {
      const t = Math.min(Math.max(ms, 0), TOTAL)
      animations.forEach((a) => (a.currentTime = t))
    },
    setRate(rate) {
      animations.forEach((a) => (a.playbackRate = rate))
    },
    cancel() {
      cancelAnimationFrame(frame)
      animations.forEach((a) => a.cancel())
      rig.remove()
    },
  }
}
