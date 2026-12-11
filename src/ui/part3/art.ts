import { s } from '../../core/dom'
import { curve, p2Defs, stroke, type Pt } from '../../ui/part2/ink'
import { blob, curve as shape } from '../../stations/t01/brush'
import { arc, brush, ell, peaks, pine, poly, rng } from '../../stations/t03/brush'

/**
 * Part 3's drawings (Vườn Bình Minh, stations 40–60): Mai's soap shop and its garden at dawn, in the 1200 × 720 world every scene shares
 * (the yard's ground line is y = 470; hills, mist and raked sand run far past the frame so any crop stays filled).
 * Sumi-e as the first garden paints it, in three layers: soft bleeding washes for mass, dry streaky strokes for
 * texture (bark, grain, rock), and tapered ink strokes pressed hard on the shaded side. One vermilion only where
 * it means something (the rising sun, what is never allowed).
 * Figures and the gate are drawn around their own origin (feet / threshold at 0, 0) and placed with a transform.
 */

export const f1 = (n: number) => (Math.round(n * 10) / 10).toString()
export const GY = 470
type Kid = SVGElement | null

/** a tapered brush stroke along pts */
const B = (pts: Pt[], w: number, a = 0.14, b = 0.32, min = 0.16, wob = 0.1) => brush(pts, w, { a, b, min, wob }).d
/** a shape in one ink tone: k (darkest) · k2 · k3 (palest) · pp (the paper itself) · cd (a card) · moss */
const P = (d: string, tone = 'k', op?: number) => s('path', op == null ? { d, class: `p3-${tone}` } : { d, class: `p3-${tone}`, 'fill-opacity': op })
const wash = (...k: Kid[]) => s('g', { filter: 'url(#ink-wash)' }, ...k)
const dry = (...k: Kid[]) => s('g', { filter: 'url(#ink-dry)' }, ...k)

/** The same brush, for the props each scene draws itself. */
export { B as brushD, P as tone, wash, dry }

/** A bamboo pole from a to b: the culm, and pale gaps across it at the joints (as sumi-e leaves them unpainted). */
export function bamboo(a: Pt, b: Pt, w: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len
  let nodes = ''
  for (let d = 34; d < len - 10; d += 34 + ((d * 7) % 9)) {
    const c: Pt = [a[0] + ux * d, a[1] + uy * d]
    nodes += B([[c[0] + uy * w * 0.62, c[1] - ux * w * 0.62], [c[0] - uy * w * 0.62, c[1] + ux * w * 0.62]], 1.3, 0.1, 0.1, 0.5, 0)
  }
  return { culm: B([a, b], w, 0.02, 0.08, 0.8, 0.04), nodes }
}

/** Ink tones the drawings share (stops read tokens, so a theme change needs no JS), added to the page once. */
export function defs() {
  p2Defs()
  if (document.getElementById('p3-defs')) return
  const stop = (o: number, c: string, a = 1) => s('stop', { offset: o, style: `stop-color:${c};stop-opacity:${a}` })
  document.getElementById('p2-defs')!.append(s('defs', { id: 'p3-defs' },
    // the sun's halo and a lit lantern: warm light on the paper, faint
    s('radialGradient', { id: 'p3-glow' }, stop(0, 'var(--vermilion)', 0.2), stop(0.4, 'var(--vermilion)', 0.07), stop(1, 'var(--vermilion)', 0)),
    // a timber: ink, deeper at both edges so it reads round
    s('linearGradient', { id: 'p3-wood', x1: 0, y1: 0, x2: 1, y2: 0 }, stop(0, 'var(--ink)', 0.86), stop(0.45, 'var(--ink)', 0.62), stop(1, 'var(--ink)', 0.9)),
    // a board or a counter: a pale wash that deepens toward its foot
    s('linearGradient', { id: 'p3-woodv', x1: 0, y1: 0, x2: 0, y2: 1 }, stop(0, 'var(--ink)', 0.05), stop(1, 'var(--ink)', 0.16)),
    // mist lifting off the ground: the paper itself, fading in, so the hills' feet dissolve
    s('linearGradient', { id: 'p3-mist', x1: 0, y1: 0, x2: 0, y2: 1 }, stop(0, 'var(--paper)', 0), stop(0.7, 'var(--paper)', 0.85), stop(1, 'var(--paper)', 0.2))))
}

/** A bamboo fence fading into the mist: poles with nodes, two rails, a cord crossed over every joint. */
export function fenceRun(x0: number, x1: number, seed = 7) {
  const r = rng(seed)
  let poles = '', ties = ''
  for (let x = x0; x < x1; x += 22 + r() * 5) {
    const top = 384 + (r() - 0.5) * 12
    poles += B([[x, GY + 2], [x + (r() - 0.5) * 2, top]], 3.6 + r() * 1.2, 0.04, 0.1, 0.6, 0.05)
    for (const y of [top + 20 + r() * 6, top + 50 + r() * 6]) ties += B([[x - 3, y], [x + 3, y + 0.5]], 1.1, 0.2, 0.2, 0.4, 0)
    for (const y of [404, 446]) ties += B([[x - 4, y - 4], [x + 4, y + 4]], 0.9, 0.2, 0.2, 0.4, 0) + B([[x + 4, y - 4], [x - 4, y + 4]], 0.9, 0.2, 0.2, 0.4, 0)
  }
  const rails = [404, 446].map((y) => B([[x0 - 6, y], [(x0 + x1) / 2, y + 2], [x1 + 4, y - 1]], 2.6, 0.02, 0.06, 0.6, 0.05)).join('')
  return s('g', { class: 'p3-fence' }, P(rails, 'k', 0.8), P(poles, 'k', 0.85), P(ties, 'k', 0.9))
}

/** A flat stepping stone: a soft shadow, the body, light on its upper left, ink pooled along the shaded lower edge. */
export function stone(x: number, y: number, rx: number, ry: number, seed: number) {
  return s('g', { class: 'p3-stone' },
    P(blob(x + rx * 0.1, y + ry * 0.55, rx * 1.05, ry * 0.6, seed + 3, 0.1), 'k', 0.07),
    P(blob(x, y, rx, ry, seed, 0.1, 18), 'k', 0.08),
    P(blob(x - rx * 0.25, y - ry * 0.3, rx * 0.5, ry * 0.32, seed + 5, 0.2, 12), 'pp', 0.6),
    P(B(arc(x, y, rx * 0.96, ry * 0.9, 15, 160, 12), Math.max(1.4, ry * 0.26), 0.25, 0.4, 0.1, 0.1), 'k', 0.5),
    P(B(arc(x, y, rx, ry, 195, 330, 10), 0.9, 0.3, 0.5, 0.2, 0), 'k3', 0.6))
}

/**
 * A garden rock standing in raked sand, as the first garden paints one: a wash body with its shaded side deeper,
 * light on the crown, dry texture strokes, a hard contour on the shaded lower right, moss on top.
 */
function rock(x: number, y: number, k: number, seed: number) {
  const rx = 70 * k, ry = 44 * k
  const at = (u: number, v: number): Pt => [x + rx * u, y + ry * v]
  const body = [at(-1, 0), at(-0.95, -0.45), at(-0.62, -0.98), at(-0.12, -1.2), at(0.38, -1.08), at(0.82, -0.62), at(1, -0.08), at(0.62, 0.14), at(-0.45, 0.14)]
  const r = rng(seed)
  let moss = ''
  for (let i = 0; i < 16; i++) moss += ell(x - rx * 0.55 + r() * rx * 0.95, y - ry * (0.98 + r() * 0.2), 1.4 + r() * 2.4, 1 + r() * 1.3)
  return s('g', { class: 'p3-rock' },
    wash(
      P(ell(x + rx * 0.2, y + ry * 0.1, rx * 1.3, ry * 0.26), 'k', 0.16),
      P(shape(body), 'k', 0.26),
      P(shape([at(0.05, -1.16), at(0.38, -1.08), at(0.82, -0.62), at(1, -0.08), at(0.62, 0.14), at(0.12, 0.14), at(0.24, -0.5)]), 'k', 0.3),
      P(ell(x - rx * 0.42, y - ry * 0.62, rx * 0.32, ry * 0.28), 'pp', 0.6),
      P(shape([at(-0.66, -0.96), at(-0.12, -1.26), at(0.4, -1.12), at(0.12, -0.92), at(-0.42, -0.88)]), 'moss', 0.42)),
    dry(P(B([at(-0.32, -0.92), at(-0.12, -0.5), at(0.04, -0.08)], 3 * k, 0.1, 0.5, 0.1, 0.3) + B([at(0.3, -0.98), at(0.46, -0.52), at(0.52, 0)], 4.4 * k, 0.1, 0.5, 0.1, 0.3) + B([at(-0.7, -0.5), at(-0.6, -0.2), at(-0.55, 0.05)], 2.4 * k, 0.1, 0.5, 0.1, 0.3), 'k', 0.55)),
    P(B([at(0.38, -1.08), at(0.82, -0.62), at(1, -0.08), at(0.62, 0.14), at(-0.45, 0.14), at(-1, 0)], 4.4 * k, 0.08, 0.3, 0.12, 0.25), 'k', 0.82),
    P(B([at(-0.95, -0.45), at(-0.62, -0.98), at(-0.12, -1.2)], 1.2 * k, 0.2, 0.5, 0.2, 0.2), 'k3', 0.7),
    P(moss, 'moss', 0.55))
}

/** A tuft of grass: five blades sweeping out from one root. */
const tuft = (x: number, y: number, h: number) =>
  [-0.9, -0.45, 0, 0.4, 0.85].map((d, i) => B(curve([x + d * 2, y], [x + d * h * 0.22, y - h * 0.55], [x + d * h * 0.55, y - h * (0.78 + (i % 2) * 0.24)], 8), h * 0.09, 0.02, 0.7, 0.1, 0)).join('')

/** A distant pine on a ridge: a trunk and three dabs of foliage. */
const farPine = (x: number, y: number, h: number) =>
  B([[x, y], [x, y - h]], 1.1, 0.02, 0.2, 0.4, 0) + [0.35, 0.58, 0.8].map((t, i) => B([[x - h * (0.34 - i * 0.08), y - h * t], [x + h * (0.34 - i * 0.08), y - h * t - 1]], h * 0.16, 0.2, 0.3, 0.3, 0.1)).join('')

export interface BackOpts {
  /** the sun's disc; omitted = the morning sun up and to the right, null = none (the scene places its own) */
  sun?: Pt | null
  /** fence runs [x0, x1] along the back of the yard */
  fence?: [number, number][]
  /** stepping stones from a point toward the viewer */
  path?: Pt
  /** a pine bough reaching in from the top right */
  maple?: boolean
}

/**
 * The garden behind every scene: the dawn sun with cloud drawn across it, three ranges of hills (texture strokes
 * and Mi dots on the middle one, tiny pines on the nearest) lost in mist, birds, the ground's broken brush line,
 * raked sand ringing two mossy rocks, grass, the back fence, stepping stones and a pine bough.
 */
export function backdrop(o: BackOpts = {}) {
  defs()
  const r = rng(42)
  const sun = o.sun === undefined ? ([858, 150] as Pt) : o.sun
  const far = peaks(r, -500, 1700, 404, 90, 190, 250)
  const mid = peaks(r, -500, 1700, 440, 44, 110, 180)
  const near = peaks(r, -500, 1700, 468, 14, 42, 120)
  const ridgeY = (p: { mx: number; hgt: number; hw: number }, base: number, x: number) => base - p.hgt * Math.max(0, 1 - Math.abs(x - p.mx) / p.hw) ** 1.4
  let cun = '', dots = '', pines = ''
  for (const p of mid) {
    cun += B([[p.mx, 440 - p.hgt], [p.mx + p.hw * 0.22, 440 - p.hgt * 0.55], [p.mx + p.hw * 0.5, 440 - p.hgt * 0.12]], 2.4, 0.05, 0.6, 0.1, 0.3)
    cun += B([[p.mx - p.hw * 0.15, 440 - p.hgt * 0.78], [p.mx - p.hw * 0.06, 440 - p.hgt * 0.45], [p.mx + p.hw * 0.1, 440 - p.hgt * 0.1]], 1.5, 0.1, 0.6, 0.1, 0.3)
    for (let i = 0; i < 7; i++) {
      const x = p.mx + (r() - 0.5) * 1.5 * p.hw
      if (Math.abs(x - p.mx) > p.hw * 0.85) continue
      dots += ell(x, ridgeY(p, 440, x) + 3 + r() * 9, 2.4 + r() * 2.6, 1.3 + r() * 1)
    }
  }
  for (const p of near) if (r() < 0.55) for (let k = 0; k < 2 + Math.floor(r() * 3); k++) {
    const x = p.mx + (r() - 0.5) * p.hw
    pines += farPine(x, ridgeY(p, 468, x) + 3, 10 + r() * 12)
  }
  let rake = ''
  for (let y = 494; y < 1060; y += 17) rake += `M-400 ${y}Q200 ${y + (y % 2 ? 5 : -5)} 800 ${y}T2000 ${y}`
  // two rocks in the sand, each in a clearing of raked rings
  const rocks: [number, number, number, number][] = [[118, 604, 1, 5], [1112, 656, 0.8, 8]]
  const rings = rocks.map(([x, y, k]) => Array.from({ length: 4 }, (_, i) => ell(x, y, 96 * k + i * 22, (96 * k + i * 22) * 0.3)).join('')).join('')
  const clear = rocks.map(([x, y, k]) => ell(x, y, 96 * k + 78, (96 * k + 78) * 0.3)).join('')
  const ground = ([[[-420, 472], [120, 469], [272, 471]], [[318, 471], [560, 468], [770, 470]], [[820, 469], [1200, 472], [1620, 470]]] as Pt[][])
    .map((g) => B(g, 3.4, 0.04, 0.12, 0.25, 0.18)).join('')
  const tufts = ([[196, 474, 18], [262, 476, 12], [948, 474, 16], [1046, 478, 22], [52, 610, 14], [190, 612, 10], [1052, 664, 13]] as const).map(([x, y, hh]) => tuft(x, y, hh)).join('')
  const birds = [[742, 112], [764, 128], [788, 106]].map(([x, y]) => B([[x - 7, y - 4], [x, y], [x + 6, y - 5]], 1.5, 0.3, 0.4, 0.2, 0)).join('')
  const stones = o.path ? curve(o.path, [o.path[0] - 150, o.path[1] + 110], [o.path[0] - 40, 760], 6).map(([x, y], i) => stone(x, y, 22 + i * 9, 6 + i * 2.4, 11 + i)) : []
  let bough: SVGGElement | null = null
  if (o.maple !== false) {
    const main: Pt[] = [[1320, 6], [1200, 44], [1090, 92], [1010, 118], [962, 124]]
    const a = pine(rng(9), main, 12, 6)
    const b = pine(rng(19), [[1300, 70], [1214, 118], [1146, 146]], 7, 3)
    bough = s('g', { class: 'p3-pine' },
      wash(P(a.pads.join('') + b.pads.join(''), 'k', 0.1)),
      P(a.bough + b.bough + a.twigs.join('') + b.twigs.join(''), 'k', 0.86),
      dry(P(B(main, 7, 0.05, 0.7, 0.2, 0.3), 'k2', 0.7)),
      P(a.needles.join('') + b.needles.join(''), 'k', 0.6))
  }
  return s('g', { class: 'p3-back' },
    // the stage slides the sun in from the edge of a narrow view (data-sun-x)
    ...(sun ? [s('g', { 'data-sun-x': sun[0] },
      s('circle', { cx: sun[0], cy: sun[1], r: 160, fill: 'url(#p3-glow)' }),
      s('circle', { class: 'p3-sun', cx: sun[0], cy: sun[1], r: 26 }),
      wash(P(B([[sun[0] - 96, sun[1] + 28], [sun[0], sun[1] + 32], [sun[0] + 116, sun[1] + 25]], 9, 0.3, 0.4, 0.1, 0.1), 'k', 0.05)),
      P(B([[sun[0] - 74, sun[1] + 10], [sun[0] - 10, sun[1] + 6], [sun[0] + 60, sun[1] + 12]], 5, 0.3, 0.45, 0.1, 0.1) + B([[sun[0] - 30, sun[1] + 20], [sun[0] + 26, sun[1] + 17], [sun[0] + 92, sun[1] + 22]], 3.4, 0.3, 0.45, 0.1, 0.1), 'pp', 0.92))] : []),
    s('g', { class: 'p3-hills' },
      wash(...far.map((p) => P(p.d, 'k', 0.06)), P(B([[-500, 418], [600, 412], [1700, 420]], 26, 0.1, 0.1, 0.6, 0.2), 'pp', 0.75), ...mid.map((p) => P(p.d, 'k', 0.1)), P(dots, 'k', 0.24)),
      dry(P(cun, 'k2', 0.32)),
      s('rect', { x: -500, y: 340, width: 2200, height: 132, fill: 'url(#p3-mist)' }),
      wash(...near.map((p) => P(p.d, 'k', 0.13)), P(pines, 'k', 0.34))),
    P(birds, 'k', 0.62),
    wash(P(B([[-420, 478], [600, 480], [1620, 478]], 18, 0.02, 0.02, 0.9, 0.05), 'k', 0.04)),
    s('path', { class: 'p3-rake', d: rake }),
    P(clear, 'pp', 1),
    s('path', { class: 'p3-rake p3-ring', d: rings }),
    P(ground, 'k', 0.56),
    P(B([[90, 512], [330, 509], [470, 511]], 1.6, 0.2, 0.4, 0.1, 0.1) + B([[900, 536], [1100, 532], [1260, 535]], 1.6, 0.2, 0.4, 0.1, 0.1), 'k', 0.3),
    P(tufts, 'k', 0.6),
    ...(o.fence ?? []).map(([x0, x1], i) => fenceRun(x0, x1, 7 + i)),
    ...rocks.map(([x, y, k, seed]) => rock(x, y, k, seed)),
    ...stones, bough)
}

/** The worker: a traveller's robe in wash under a woven straw hat, a slot in the hand for a paper. Feet at (0, 0), about 88 tall. */
export function worker(cls = '') {
  const paper = s('g', { class: 'p3-carry' }, s('rect', { x: 12, y: -44, width: 15, height: 19, rx: 1 }), s('path', { d: 'M15 -38h9M15 -34h9M15 -30h6' }))
  const robe: Pt[] = [[0, -55], [-7, -54], [-12, -49], [-15, -38], [-16, -24], [-18, -12], [-21, -2], [-8, 1], [8, 1], [20, -2], [17, -14], [15, -28], [14, -42], [11, -51], [6, -55]]
  const arm: Pt[] = [[-9, -47], [-6, -36], [0, -30], [9, -29], [11, -33], [4, -35], [-1, -41], [-3, -48]]
  const hat: Pt[] = [[-25, -60], [-13, -66], [-3, -78], [3, -78], [13, -66], [25, -60], [12, -57], [-12, -57]]
  let weave = ''
  for (let x = -20; x <= 20; x += 6.6) weave += B([[0, -77], [x, -59]], 0.7, 0.1, 0.2, 0.4, 0)
  const body = s('g', { class: 'p3-wk-body' },
    wash(P(shape(robe), 'k', 0.42), P(shape(arm), 'k', 0.32)),
    P(B([[-14, -33], [0, -31], [14, -34]], 3.6, 0.05, 0.1, 0.5, 0.05), 'k2', 0.75),
    P(B([[-7, -54], [-13, -45], [-16, -28], [-18, -12], [-22, -1]], 4, 0.05, 0.4, 0.15, 0.2), 'k', 0.85),
    P(B([[8, -54], [14, -42], [16, -22], [20, -3]], 1.4, 0.1, 0.5, 0.2, 0.1), 'k2', 0.8),
    P(B([[-3, -28], [-6, -14], [-9, -2]], 1.1, 0.2, 0.5, 0.2, 0.1) + B([[5, -27], [7, -13], [9, -2]], 1, 0.2, 0.5, 0.2, 0.1) + B([[-8, -46], [-4, -36], [2, -31], [9, -30]], 1.3, 0.1, 0.5, 0.2, 0.1), 'k3', 0.9),
    P(ell(10.5, -31.5, 2.6, 2.3) + ell(-6, -0.5, 4.2, 1.7) + ell(7, -0.5, 4.2, 1.7), 'k', 0.8),
    paper,
    s('g', { class: 'p3-wk-head' },
      P(ell(0, -58.5, 6, 6.6), 'k', 0.9),
      wash(P(shape(hat), 'k', 0.3)),
      P(weave, 'k2', 0.55),
      P(B(curve([-26, -60], [0, -54], [26, -61], 12), 2.6, 0.15, 0.25, 0.3, 0.1), 'k', 0.85),
      P(ell(0, -77.5, 1.8, 1.5), 'k', 0.9)))
  return s('g', { class: `p3-worker ${cls}`.trim() }, s('g', { transform: 'scale(1.12)' }, P(ell(2, 0, 24, 4.4), 'k', 0.08), body))
}

/** A stranger at the lane: a long dark coat, a wide flat hat pulled low, hands hidden in the sleeves. Feet at (0, 0). */
export function stranger() {
  const coat: Pt[] = [[0, -56], [-8, -55], [-13, -49], [-15, -34], [-16, -18], [-17, -3], [-6, 1], [7, 1], [17, -3], [15, -20], [14, -36], [12, -50], [7, -55]]
  return s('g', { class: 'p3-stranger' }, s('g', { transform: 'scale(1.12)' },
    P(ell(1, 0, 22, 4.4), 'k', 0.08),
    wash(P(shape(coat), 'k', 0.72)),
    P(B([[-8, -54], [-13, -44], [-15, -26], [-17, -2]], 3.6, 0.05, 0.4, 0.15, 0.2), 'k', 0.9),
    P(B([[-12, -36], [0, -33], [12, -36]], 2, 0.1, 0.2, 0.4, 0.1) + B([[1, -50], [0, -30], [-1, -4]], 0.9, 0.2, 0.4, 0.3, 0.1), 'pp', 0.3),
    P(ell(0, -61, 6, 6.6), 'k', 0.95),
    wash(P(shape([[-24, -64], [-10, -69], [-6, -76], [6, -76], [10, -69], [24, -64], [8, -62], [-8, -62]]), 'k', 0.8)),
    P(B(curve([-25, -64], [0, -60], [25, -65], 12), 2.4, 0.15, 0.25, 0.3, 0.1), 'k', 0.95)))
}

/** Mai, who keeps the soap shop: a kimono in deep wash, an obi tied at the back, a pale apron, hair in a bun with a pin. Feet at (0, 0). */
export function mai(cls = '') {
  const robe: Pt[] = [[0, -53], [-6, -52], [-11, -48], [-13, -36], [-13, -20], [-14, -7], [-16, 0], [0, 1.5], [16, 0], [14, -7], [13, -20], [12, -36], [11, -48], [6, -52]]
  const sleeve: Pt[] = [[-11, -47], [-18, -36], [-19, -22], [-13, -19], [-7, -27], [-6, -42]]
  return s('g', { class: `p3-mai ${cls}`.trim() }, s('g', { transform: 'scale(1.12)' },
    P(ell(0, 0.5, 21, 4), 'k', 0.08),
    s('g', { class: 'p3-mai-body' },
      wash(P(shape(robe), 'k', 0.6)),
      P(poly([[-8, -31], [9, -31], [10.5, -6], [-9.5, -6]]), 'cd', 0.94),
      P(B([[-9.5, -6], [0, -5], [10.5, -6]], 1, 0.2, 0.2, 0.4, 0), 'k3', 0.8),
      P(poly([[-12.5, -42], [12, -42], [12.5, -32], [-12.5, -32]]), 'k2', 0.92),
      P(B([[-12, -37], [12, -37]], 0.9, 0.1, 0.1, 0.5, 0), 'pp', 0.7),
      P(shape([[11, -42], [19, -45], [20.5, -36], [12, -33]]), 'k', 0.85),
      P(B([[-5, -52], [0, -44]], 1.4, 0.1, 0.3, 0.3, 0) + B([[5, -52], [0, -44]], 1.4, 0.1, 0.3, 0.3, 0), 'pp', 0.85),
      P(B([[-6, -52], [-12, -40], [-13, -20], [-16, -1]], 3, 0.05, 0.4, 0.15, 0.2), 'k', 0.85),
      P(B([[7, -52], [12, -38], [13, -18], [16, -1]], 1.2, 0.1, 0.5, 0.2, 0.1), 'k2', 0.8),
      P(B([[-15, 0], [0, 1.6], [16, 0]], 1.3, 0.2, 0.2, 0.3, 0.1), 'k', 0.7),
      s('g', { class: 'p3-mai-hands' },
        wash(P(shape(sleeve), 'k', 0.72)),
        P(B([[-11, -46], [-18, -34], [-18, -21]], 1.6, 0.1, 0.4, 0.2, 0.1), 'k', 0.8),
        s('rect', { class: 'p3-mai-cup', x: -5, y: -35, width: 8, height: 7, rx: 2 }),
        s('rect', { class: 'p3-mai-paper', x: -12, y: -52, width: 18, height: 23, rx: 1 })),
      s('g', { class: 'p3-mai-head' },
        P(ell(0, -60, 6.2, 6.9), 'k', 0.9),
        P(ell(2.5, -69, 5, 4.2), 'k', 0.92),
        P(B([[-3, -71], [10, -75]], 1.1, 0.1, 0.2, 0.4, 0), 'k2', 0.9),
        P(ell(10.6, -75.3, 1.3, 1.3), 'k', 0.9)))))
}

/**
 * The garden gate, threshold at (0, 0): two posts on base stones, a tie beam, a curved tiled roof with a finial,
 * two plank doors with iron bands, studs and ring pulls, the bar across them and the bell under the roof.
 * Doors fold toward their posts (scaleX) when opened.
 */
export function gate(cls = '') {
  const door = (side: -1 | 1) => {
    const x0 = side < 0 ? -96 : 0
    const r = rng(side < 0 ? 31 : 37)
    let grain = ''
    for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) {
      const x = x0 + 6 + i * 24 + k * 9 + r() * 4
      grain += B([[x, -160], [x + (r() - 0.5) * 3, -110], [x + (r() - 0.5) * 3, -60], [x + (r() - 0.5) * 2, -8]], 1.1 + r() * 0.8, 0.1, 0.2, 0.3, 0.25)
    }
    const rx = side < 0 ? -20 : 20
    return s('g', { class: `p3-door ${side < 0 ? 'l' : 'r'}` },
      s('rect', { class: 'p3-door-face', x: x0, y: -164, width: 96, height: 160 }),
      dry(P(grain, 'k', 0.24)),
      P([24, 48, 72].map((d) => B([[x0 + d, -163], [x0 + d, -5]], 1.2, 0.02, 0.02, 0.8, 0)).join(''), 'k', 0.3),
      P(poly([[x0, -146], [x0 + 96, -146], [x0 + 96, -139], [x0, -139]]) + poly([[x0, -37], [x0 + 96, -37], [x0 + 96, -30], [x0, -30]]), 'k2', 0.72),
      ...[-142.5, -33.5].flatMap((y) => [12, 36, 60, 84].map((d) => s('circle', { class: 'p3-stud', cx: x0 + d, cy: y, r: 2 }))),
      P(ell(rx, -80, 2.2, 1.8), 'k', 0.85),
      s('circle', { class: 'p3-pull', cx: rx, cy: -73, r: 4.6 }))
  }
  const doors = [door(-1), door(1)]
  const topY = (x: number) => -192 - 38 * Math.max(0, 1 - Math.abs(x) / 168) ** 1.6
  const eaveY = (x: number) => -183 - 11 * Math.max(0, 1 - (x / 156) ** 2)
  let tiles = '', ends = '', holes = '', rafters = ''
  for (let x = -150; x <= 150; x += 12.5) {
    tiles += B([[x, topY(x) + 2.5], [x * 1.01, eaveY(x) - 1.5]], 1.6, 0.15, 0.3, 0.3, 0)
    ends += ell(x, eaveY(x) + 2.4, 3.4, 3)
    holes += ell(x, eaveY(x) + 2.4, 1.2, 1)
  }
  for (let x = -144; x <= 144; x += 9) rafters += B([[x, eaveY(x) + 5], [x, eaveY(x) + 10]], 2, 0.1, 0.1, 0.6, 0)
  const bell = s('g', { class: 'p3-bellg' },
    s('path', { class: 'p3-bell-rope', d: 'M0 -176V-161' }),
    P(ell(0, -168, 2.4, 2), 'k', 0.9),
    s('path', { class: 'p3-bell-body', d: 'M-10 -136Q-10 -158 0 -160Q10 -158 10 -136L13 -132H-13Z' }),
    P(B([[-9.6, -150], [9.6, -150]], 1.1, 0.1, 0.1, 0.5, 0) + B([[-10.6, -140], [10.6, -140]], 1.1, 0.1, 0.1, 0.5, 0), 'pp', 0.5),
    P(ell(-4.5, -146, 1.8, 6), 'pp', 0.28),
    s('circle', { class: 'p3-bell-tongue', cx: 0, cy: -128, r: 2.6 }),
    s('rect', { class: 'p3-bell-strip', x: -2.5, y: -126, width: 5, height: 16, rx: 0.5 }))
  const bar = s('rect', { class: 'p3-bar', x: -66, y: -95, width: 132, height: 7, rx: 2 })
  const post = (x: number) => [[x, 3], [x + Math.sign(x), -206]] as Pt[]
  const g = s('g', { class: `p3-gate ${cls}`.trim() },
    s('ellipse', { class: 'p3-shadow', cx: 0, cy: 2, rx: 150, ry: 8 }),
    P(B([[-124, 1], [0, 3], [124, 1]], 6, 0.05, 0.08, 0.5, 0.05), 'k', 0.42),
    ...doors, bar,
    wash(P(blob(-104, 1, 18, 6.5, 3, 0.12) + blob(104, 1, 18, 6.5, 4, 0.12), 'k', 0.22)),
    P(B(post(-104), 11, 0.03, 0.06, 0.62, 0.08) + B(post(104), 11, 0.03, 0.06, 0.62, 0.08), 'k', 0.82),
    dry(P(B([[-105, 0], [-104, -204]], 6, 0.05, 0.1, 0.4, 0.3) + B([[103, 0], [104, -204]], 6, 0.05, 0.1, 0.4, 0.3), 'k2', 0.55)),
    P(B([[-108, -2], [-107.5, -200]], 1.1, 0.1, 0.3, 0.2, 0.1) + B([[100, -2], [100.5, -200]], 1.1, 0.1, 0.3, 0.2, 0.1), 'pp', 0.32),
    P(B([[-136, -174], [136, -175]], 7, 0.05, 0.08, 0.5, 0.06), 'k', 0.82),
    P(poly([[-122, -180], [-115, -180], [-116, -168], [-121, -168]]) + poly([[115, -180], [122, -180], [121, -168], [116, -168]]), 'k', 0.75),
    bell,
    P(rafters, 'k', 0.6),
    wash(P('M-168 -192Q-90 -200 0 -230Q90 -200 168 -192L156 -183Q0 -205 -156 -183Z', 'k', 0.58)),
    dry(P(B(curve([-150, -196], [0, -222], [150, -196], 16), 12, 0.1, 0.2, 0.4, 0.3), 'k', 0.42)),
    P(tiles, 'pp', 0.36),
    P(ends, 'k', 0.82), P(holes, 'pp', 0.55),
    P(B(curve([-176, -191], [0, -240], [176, -191], 24), 5, 0.08, 0.1, 0.25, 0.08) + B([[-158, -187], [-172, -190], [-182, -199]], 3, 0.1, 0.7, 0.2, 0) + B([[158, -187], [172, -190], [182, -199]], 3, 0.1, 0.7, 0.2, 0), 'k', 0.88),
    P(B([[0, -232], [0, -244]], 2.2, 0.1, 0.4, 0.4, 0) + ell(0, -247, 3.6, 4.2), 'k', 0.85))
  return { g, doors, bell, bar }
}

/** Three stalks of bamboo in a glazed jar: the shop's one plant, by its door. */
function plant(x: number) {
  const r = rng(Math.round(Math.abs(x)) + 1)
  let culms = '', nodes = '', leaves = ''
  const tops: Pt[] = [[x - 12, 336], [x + 4, 352], [x + 15, 372]]
  for (const [tx, ty] of tops) {
    culms += B([[x + (tx - x) * 0.2, 440], [tx, ty]], 3.4, 0.02, 0.1, 0.5, 0.04)
    for (let y = 420; y > ty + 10; y -= 26 + r() * 6) {
      const u = (440 - y) / (440 - ty), nx = x + (tx - x) * (0.2 + 0.8 * u)
      nodes += B([[nx - 3, y], [nx + 3, y - 0.5]], 1.6, 0.2, 0.2, 0.4, 0)
    }
    for (let k = 0; k < 4; k++) {
      const a = (-150 + k * 34 + (r() - 0.5) * 16) * (Math.PI / 180), len = 18 + r() * 10
      leaves += B([[tx, ty + 6], [tx + Math.cos(a) * len, ty + 6 + Math.sin(a) * len * 0.8 + len * 0.3]], 5, 0.05, 0.8, 0.06, 0)
    }
  }
  return s('g', { class: 'p3-plant' },
    wash(P(shape([[x - 13, 470], [x - 17, 452], [x - 11, 436], [x + 11, 436], [x + 17, 452], [x + 13, 470]]), 'k', 0.3)),
    P(B([[x - 10, 437], [x - 17, 452], [x - 13, 469], [x + 13, 470]], 2.2, 0.05, 0.3, 0.2, 0.1), 'k', 0.8),
    P(ell(x, 436.5, 11, 2.4), 'k', 0.55),
    P(ell(x - 7, 452, 2.4, 7), 'pp', 0.35),
    P(culms, 'k', 0.72), P(nodes, 'k', 0.9), P(leaves, 'k', 0.66))
}

/**
 * The front of the soap shop from its left edge x0 rightward: a tiled eave with round tile-ends, shōji in fine
 * kumiko over low boards, two posts with dry grain, a split noren with the shop's mark (a bar of soap and a
 * jasmine flower), the porch boards and, unless `jar` is false, bamboo in a jar by the door.
 */
export function shop(x0: number, w = 420, jar = true) {
  const x1 = x0 + w
  const panels = Math.max(2, Math.round((w - 40) / 90))
  const pw = (w - 40) / panels
  let frame = '', kumiko = '', koshi = '', tiles = '', ends = '', holes = '', planks = ''
  for (let i = 0; i <= panels; i++) frame += `M${f1(x0 + 20 + i * pw)} 236V470`
  frame += `M${x0 + 20} 238H${x1 - 20}M${x0 + 20} 420H${x1 - 20}`
  for (let i = 0; i < panels; i++) {
    const a = x0 + 20 + i * pw
    for (let k = 1; k < 3; k++) kumiko += `M${f1(a + (pw * k) / 3)} 238V420`
    for (let k = 1; k < 6; k++) kumiko += `M${f1(a)} ${f1(238 + (182 * k) / 6)}H${f1(a + pw)}`
    for (let k = 1; k < 5; k++) koshi += `M${f1(a + (pw * k) / 5)} 422V468`
  }
  for (let x = x0 - 24; x <= x1 + 8; x += 11) {
    const top = x < x0 + 24 ? 216 - ((x - (x0 - 44)) / 68) * 48 : 168
    tiles += B([[x, top + 3], [x, 211]], 1.6, 0.15, 0.3, 0.3, 0)
    ends += ell(x, 215, 3.4, 3)
    holes += ell(x, 215, 1.2, 1)
  }
  for (const y of [478, 486]) planks += B([[x0 - 6, y], [x1 + 16, y]], 0.9, 0.1, 0.1, 0.5, 0)
  const nx = x0 + 20 + pw * 0.15, nw = pw * 1.7, gap = 2.4, third = (nw - gap * 2) / 3
  const cloth = [0, 1, 2].map((k) => {
    const a = nx + k * (third + gap), b = a + third, y = 318 - (k % 2) * 3
    return `M${f1(a)} 224H${f1(b)}V${f1(y)}Q${f1((a + b) / 2)} ${f1(y + 4)} ${f1(a)} ${f1(y - 1)}Z`
  }).join('')
  const postAt = (x: number): Pt[] => [[x, 476], [x + 1, 210]]
  return s('g', { class: 'p3-shop' },
    s('rect', { class: 'p3-shoji', x: x0 + 20, y: 236, width: w - 40, height: 234 }),
    P(`M${x0 + 20} 420H${x1 - 20}V470H${x0 + 20}Z`, 'k', 0.08),
    s('path', { class: 'p3-kumiko', d: kumiko }),
    s('path', { class: 'p3-koshi', d: koshi }),
    s('path', { class: 'p3-lattice', d: frame }),
    P(B(postAt(x0 + 15), 11, 0.02, 0.04, 0.8, 0.05) + B(postAt(x1 - 15), 11, 0.02, 0.04, 0.8, 0.05), 'k', 0.8),
    dry(P(B(postAt(x0 + 14), 6, 0.05, 0.1, 0.4, 0.3) + B(postAt(x1 - 16), 6, 0.05, 0.1, 0.4, 0.3), 'k2', 0.55)),
    wash(P(`M${x0 - 44} 216L${x0 + 24} 168H${x1 + 14}V216Z`, 'k', 0.5)),
    P(tiles, 'pp', 0.32),
    P(B([[x0 + 22, 168], [x1 + 16, 167]], 4, 0.05, 0.05, 0.6, 0.05) + B([[x0 - 48, 217], [x1 + 16, 216]], 3, 0.04, 0.06, 0.4, 0.08), 'k', 0.85),
    P(ends, 'k', 0.8), P(holes, 'pp', 0.5),
    s('g', { class: 'p3-noren' },
      P(B([[nx - 8, 223], [nx + nw + 8, 223]], 2.6, 0.1, 0.1, 0.6, 0), 'k', 0.85),
      s('path', { class: 'p3-noren-cloth', d: cloth }),
      s('rect', { class: 'p3-noren-mark', x: f1(nx + nw / 2 - 16), y: 252, width: 32, height: 20, rx: 6 }),
      s('circle', { class: 'p3-noren-flower', cx: f1(nx + nw / 2 + 14), cy: 250, r: 5 })),
    s('path', { class: 'p3-engawa', d: `M${x0} 470H${x1 + 10}L${x1 + 22} 490H${x0 - 12}Z` }),
    P(planks, 'k', 0.3),
    P(B([[x0 - 14, 491], [x1 + 24, 490]], 2.4, 0.04, 0.08, 0.4, 0.08), 'k', 0.8),
    jar ? plant(x1 - 34) : null)
}

/** A woven bamboo basket, base at (0, 0), about 130 wide; `rim` marks the third basket in vermilion. */
export function basket(rim = false) {
  const edge = (y: number) => 62 - (16 * (y + 76)) / 74
  const ribs = [-0.66, -0.33, 0, 0.33, 0.66]
  const bands = [-62, -47, -32, -17]
  let weave = ''
  bands.forEach((y, j) => {
    for (let i = -1; i < ribs.length; i++) {
      if ((i + j) % 2) continue
      const a = i < 0 ? -0.96 : ribs[i], b = i + 1 < ribs.length ? ribs[i + 1] : 0.96
      const sag = (u: number) => y + 6 * (1 - u * u)
      weave += B([[a * edge(y), sag(a)], [b * edge(y), sag(b)]], 4.4, 0.2, 0.2, 0.4, 0.1)
    }
  })
  // the papers dropped in go behind this front wash (the scene inserts them before it)
  const body = s('path', { d: 'M-62 -76L-46 -2Q0 6 46 -2L62 -76Q0 -66 -62 -76Z', class: 'p3-k p3-basket-body', 'fill-opacity': 0.08 })
  return s('g', { class: `p3-basket-art${rim ? ' is-never' : ''}` },
    P(ell(4, 2, 66, 6.5), 'k', 0.1),
    P('M-62 -78Q0 -90 62 -78L62 -74Q0 -84 -62 -74Z', 'k', 0.4),
    body,
    P(ribs.map((u) => B([[u * 62, -72], [u * 46, 2]], 1.4, 0.05, 0.1, 0.5, 0)).join('') + bands.map((y) => B(curve([-edge(y), y], [0, y + 12], [edge(y), y], 10), 0.8, 0.1, 0.1, 0.5, 0)).join(''), 'k', 0.28),
    P(weave, 'k', 0.26),
    P(B([[-62, -76], [-46, -2]], 2.6, 0.05, 0.3, 0.3, 0.05) + B([[62, -76], [46, -2]], 1.6, 0.05, 0.3, 0.3, 0.05) + B([[-46, -1], [0, 5], [46, -1]], 2.2, 0.1, 0.2, 0.3, 0.05), 'k', 0.85),
    s('path', { class: 'p3-basket-rim', d: B(curve([-66, -76], [0, -64], [66, -76], 14), 4.6, 0.06, 0.12, 0.4, 0.08) }),
    P(B(curve([-60, -71], [0, -60], [60, -71], 14), 0.9, 0.1, 0.1, 0.5, 0), 'k', 0.45))
}

/** A row of round tile-ends along an eave at height y, from x0 to x1. */
const tileEnds = (x0: number, x1: number, y: number, step = 11) => {
  let ends = '', holes = ''
  for (let x = x0; x <= x1; x += step) (ends += ell(x, y, 3.2, 2.8)), (holes += ell(x, y, 1.1, 0.95))
  return [P(ends, 'k', 0.78), P(holes, 'pp', 0.5)]
}

/** A tiled roof over [x0, x1]: the eave at y, the ridge `h` above, overhanging `o` on each side. */
function roof(x0: number, x1: number, y: number, h: number, o: number) {
  let tiles = ''
  for (let x = x0 - o + 14; x <= x1 + o - 14; x += 10) tiles += B([[x, y - h + 4], [x, y - 3]], 1.4, 0.15, 0.3, 0.3, 0)
  return [
    wash(P(`M${x0 - o} ${y}L${x0 - o + 24} ${y - h}H${x1 + o - 24}L${x1 + o} ${y}Z`, 'k', 0.36)),
    P(tiles, 'pp', 0.3),
    P(B([[x0 - o + 22, y - h], [x1 - x0 > 300 ? (x0 + x1) / 2 : x1, y - h - 0.5], [x1 + o - 22, y - h]], 3.6, 0.05, 0.05, 0.6, 0.05) + B([[x0 - o - 4, y + 1], [x1 + o + 4, y]], 2.8, 0.04, 0.06, 0.4, 0.08), 'k', 0.85),
    ...tileEnds(x0 - o + 6, x1 + o - 6, y + 2),
  ]
}

/**
 * A low house of n rooms, each w wide, from x0: a tiled roof, ink posts, a porch, and in every room a shōji that slides
 * aside on a dim inside. The scene fills the insides and slides the doors (style.transform on `doors[i]`).
 */
export function house(x0: number, w: number, n: number) {
  const x1 = x0 + n * w
  const insides = Array.from({ length: n }, (_, i) => s('g', { class: 'p3-room-in' }, P(`M${x0 + i * w + 6} 300H${x0 + (i + 1) * w - 6}V462H${x0 + i * w + 6}Z`, 'k', 0.17)))
  const doors = Array.from({ length: n }, (_, i) => {
    const a = x0 + i * w + 6, b = a + w - 12
    let kum = ''
    for (let k = 1; k < 3; k++) kum += `M${f1(a + ((b - a) * k) / 3)} 302V460`
    for (let k = 1; k < 5; k++) kum += `M${a} ${f1(300 + (162 * k) / 5)}H${b}`
    return s('g', { class: 'p3-slide' },
      s('rect', { class: 'p3-shoji', x: a, y: 300, width: b - a, height: 162 }),
      s('path', { class: 'p3-kumiko', d: kum }),
      s('path', { class: 'p3-lattice', d: `M${a} 300H${b}V462H${a}Z` }))
  })
  const posts = Array.from({ length: n + 1 }, (_, i) => [[x0 + i * w, 476], [x0 + i * w + 1, 290]] as Pt[])
  const g = s('g', { class: 'p3-house' },
    ...insides, ...doors,
    P(posts.map((p) => B(p, 9, 0.02, 0.04, 0.8, 0.05)).join(''), 'k', 0.8),
    dry(P(posts.map((p) => B(p, 5, 0.05, 0.1, 0.4, 0.3)).join(''), 'k2', 0.5)),
    P(B([[x0 - 4, 294], [x1 + 4, 293]], 5, 0.04, 0.05, 0.6, 0.05), 'k', 0.8),
    s('path', { class: 'p3-engawa', d: `M${x0 - 10} 470H${x1 + 10}L${x1 + 20} 486H${x0 - 20}Z` }),
    P(B([[x0 - 22, 487], [x1 + 22, 486]], 2.4, 0.04, 0.08, 0.4, 0.08), 'k', 0.8),
    ...roof(x0, x1, 290, 44, 46))
  return { g, doors, insides }
}

/** A small storehouse standing on the ground at x: plaster walls, a dark base, a plank door, a tiled roof. */
export function shed(x: number) {
  const w = 104, h = 100, l = x - w / 2, r = x + w / 2, top = GY - h
  let grid = ''
  for (let k = -3; k < 7; k++) grid += B([[l + k * 16, GY], [l + k * 16 + 30, GY - 30]], 1, 0.1, 0.1, 0.5, 0) + B([[l + k * 16 + 30, GY], [l + k * 16, GY - 30]], 1, 0.1, 0.1, 0.5, 0)
  return s('g', { class: 'p3-shed' },
    s('ellipse', { class: 'p3-shadow', cx: x + 8, cy: GY + 3, rx: w * 0.64, ry: 6 }),
    s('rect', { class: 'p3-shed-wall', x: l, y: top, width: w, height: h }),
    s('clipPath', { id: `p3-shed-${x}` }, s('rect', { x: l, y: GY - 32, width: w, height: 32 })),
    P(`M${l} ${GY - 32}H${r}V${GY}H${l}Z`, 'k', 0.14),
    s('g', { 'clip-path': `url(#p3-shed-${x})` }, P(grid, 'k', 0.32)),
    s('rect', { class: 'p3-shed-door', x: x - 17, y: top + 34, width: 34, height: h - 34 }),
    P(B([[x - 17, top + 34], [x - 17, GY]], 1.6, 0.05, 0.05, 0.5, 0) + B([[x + 17, top + 34], [x + 17, GY]], 1.6, 0.05, 0.05, 0.5, 0) + B([[x - 19, top + 33], [x + 19, top + 33]], 2.4, 0.05, 0.05, 0.5, 0), 'k', 0.75),
    P(B([[l, top], [l - 0.5, GY]], 3.2, 0.05, 0.2, 0.4, 0.1) + B([[r, top], [r + 0.5, GY]], 1.4, 0.05, 0.2, 0.4, 0.1) + B([[l - 4, GY + 1], [r + 4, GY]], 2.6, 0.05, 0.05, 0.5, 0.08), 'k', 0.82),
    ...roof(l, r, top + 2, 26, 18))
}

/** A name board of pale wood hung by two cords (its top edge at y): the scene writes the name on it in HTML. */
export const board = (cx: number, y: number, w: number, h: number) =>
  s('g', { class: 'p3-board' },
    P(B([[cx - w / 2 + 12, y - 14], [cx - w / 2 + 14, y]], 1, 0.1, 0.1, 0.5, 0) + B([[cx + w / 2 - 12, y - 14], [cx + w / 2 - 14, y]], 1, 0.1, 0.1, 0.5, 0), 'k', 0.7),
    s('rect', { class: 'p3-board-wood', x: cx - w / 2, y, width: w, height: h, rx: 2 }),
    P(B([[cx - w / 2, y + h], [cx + w / 2, y + h - 0.5]], 2.4, 0.05, 0.1, 0.4, 0.05) + B([[cx - w / 2, y], [cx - w / 2, y + h]], 1.8, 0.05, 0.2, 0.3, 0.05), 'k', 0.8))

/** A plank chest on the sand with two iron bands and a vermilion lock: where keys are kept, outside the fence. */
export function chest(x: number, y: number) {
  return s('g', { class: 'p3-chest' },
    s('ellipse', { class: 'p3-shadow', cx: x + 6, cy: y + 2, rx: 52, ry: 6 }),
    s('rect', { class: 'p3-chest-wood', x: x - 44, y: y - 46, width: 88, height: 46, rx: 2 }),
    P(`M${x - 46} ${y - 46}Q${x} ${y - 66} ${x + 46} ${y - 46}Z`, 'k', 0.55),
    dry(P(B([[x - 40, y - 30], [x + 40, y - 31]], 2, 0.1, 0.2, 0.4, 0.3) + B([[x - 40, y - 14], [x + 40, y - 13]], 2, 0.1, 0.2, 0.4, 0.3), 'k', 0.3)),
    P(poly([[x - 30, y - 56], [x - 24, y - 57], [x - 24, y], [x - 30, y]]) + poly([[x + 24, y - 57], [x + 30, y - 56], [x + 30, y], [x + 24, y]]), 'k2', 0.75),
    P(B([[x - 45, y - 46], [x - 45, y]], 2.6, 0.05, 0.2, 0.3, 0.1) + B([[x - 46, y + 1], [x + 46, y]], 2.4, 0.05, 0.05, 0.5, 0.08), 'k', 0.82),
    s('rect', { class: 'p3-lock', x: x - 7, y: y - 40, width: 14, height: 12, rx: 2 }),
    s('path', { class: 'p3-lock-loop', d: `M${x - 4} ${y - 40}V${y - 45}A4 4 0 0 1 ${x + 4} ${y - 45}V${y - 40}` }))
}

/** A bookcase of rows × cols boxes (bw × bh each) standing at x on the ground. Returns the boxes and their centres for labels. */
export function shelf(x: number, cols: number, rows: number, bw = 78, bh = 52) {
  const w = cols * bw + 16, h = rows * bh + 26, l = x - w / 2, top = GY - h
  const spots: Pt[] = []
  const boxes: SVGElement[] = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const bx = l + 8 + c * bw, by = top + 10 + r * bh
    spots.push([bx + bw / 2, by + bh / 2 + 4])
    boxes.push(s('g', { class: 'p3-box' },
      P(`M${bx + 5} ${by + 10}H${bx + bw - 5}V${by + bh - 3}H${bx + 5}Z`, 'k', 0.12),
      s('rect', { class: 'p3-box-slip', x: bx + bw * 0.62, y: by + 14, width: bw * 0.22, height: bh * 0.4, rx: 1 }),
      P(B([[bx + 5, by + bh - 3], [bx + bw - 5, by + bh - 3]], 1.6, 0.1, 0.1, 0.5, 0) + B([[bx + bw - 5, by + 10], [bx + bw - 5, by + bh - 3]], 1.2, 0.1, 0.1, 0.5, 0), 'k', 0.7),
      P(`M${bx + 3} ${by + 6}H${bx + bw - 3}V${by + 12}H${bx + 3}Z`, 'k', 0.4)))
  }
  const planks = Array.from({ length: rows + 1 }, (_, r) => B([[l, top + 6 + r * bh + (r ? 4 : 0)], [l + w, top + 6 + r * bh + (r ? 4 : 0)]], r ? 3 : 4, 0.03, 0.05, 0.6, 0.05)).join('')
  const g = s('g', { class: 'p3-shelf' },
    s('ellipse', { class: 'p3-shadow', cx: x + 8, cy: GY + 3, rx: w * 0.58, ry: 6 }),
    P(`M${l} ${top}H${l + w}V${GY}H${l}Z`, 'k', 0.05),
    ...boxes,
    P(planks, 'k', 0.78),
    P(B([[l, top], [l, GY + 2]], 5, 0.02, 0.05, 0.7, 0.05) + B([[l + w, top], [l + w, GY + 2]], 3, 0.02, 0.05, 0.7, 0.05), 'k', 0.82),
    dry(P(B([[l + 1, top + 4], [l + 1, GY]], 3, 0.05, 0.1, 0.4, 0.3), 'k2', 0.5)))
  return { g, boxes, spots }
}

/** A bound notebook (stitched on the left, a paper title strip), w wide, top-left at (x, y); `hang` adds the cord it hangs by. */
export function notebook(x: number, y: number, w = 46, hang = false) {
  const h = w * 1.36
  let stitch = ''
  for (let k = 0; k < 4; k++) stitch += B([[x + 3, y + 8 + k * (h - 16) / 3], [x + 8, y + 8 + k * (h - 16) / 3]], 1.1, 0.1, 0.1, 0.5, 0)
  return s('g', { class: 'p3-book' },
    hang ? P(B([[x + w / 2 - 10, y], [x + w / 2, y - 18], [x + w / 2 + 10, y]], 1.2, 0.1, 0.1, 0.5, 0), 'k', 0.7) : null,
    P(`M${x + 3} ${y + 4}H${x + w + 3}V${y + h + 4}H${x + 3}Z`, 'k', 0.12),
    s('rect', { class: 'p3-book-cover', x, y, width: w, height: h, rx: 1 }),
    P(stitch + B([[x + 10, y + 1], [x + 10, y + h - 1]], 0.9, 0.1, 0.1, 0.5, 0), 'k', 0.7),
    s('rect', { class: 'p3-book-title', x: x + w - 15, y: y + 6, width: 9, height: h * 0.55 }),
    P(B([[x, y], [x, y + h]], 2.4, 0.05, 0.2, 0.3, 0.1) + B([[x, y + h], [x + w, y + h]], 2, 0.05, 0.2, 0.3, 0.1), 'k', 0.8))
}

/** A low writing desk at x (top at y), an inkstone and a brush at its end. */
export function desk(x: number, y: number, w = 240) {
  const l = x - w / 2, r = x + w / 2
  return s('g', { class: 'p3-desk' },
    s('ellipse', { class: 'p3-shadow', cx: x + 6, cy: y + 52, rx: w * 0.55, ry: 6 }),
    P(`M${l} ${y}H${r}L${r + 10} ${y + 12}H${l - 10}Z`, 'k', 0.16),
    dry(P(B([[l + 6, y + 5], [r - 6, y + 6]], 3, 0.1, 0.2, 0.4, 0.3), 'k', 0.3)),
    P(B([[l - 12, y + 12], [r + 12, y + 12]], 3.6, 0.04, 0.05, 0.6, 0.06) + B([[l + 6, y + 13], [l + 2, y + 52]], 5, 0.05, 0.2, 0.4, 0.05) + B([[r - 6, y + 13], [r - 2, y + 52]], 4, 0.05, 0.2, 0.4, 0.05), 'k', 0.82),
    P(`M${r - 46} ${y - 8}h30a3 3 0 0 1 3 3v5h-36v-5a3 3 0 0 1 3-3Z`, 'k', 0.7),
    P(B([[r - 60, y - 3], [r - 90, y - 12]], 2.2, 0.05, 0.2, 0.4, 0) + B([[r - 90, y - 12], [r - 97, y - 15]], 3.6, 0.1, 0.9, 0.1, 0), 'k', 0.8))
}

/** An incense stick in a bowl of ash, h tall. burn(left, ms) shortens it to that share of its length over ms. */
export function incense(x: number, y: number, h = 90) {
  const body = s('rect', { class: 'p3-stick-body', x: x - 1.3, y: y - h, width: 2.6, height: h })
  const ember = s('circle', { class: 'p3-ember', cx: x, cy: y - h, r: 2.6 })
  return {
    g: s('g', { class: 'p3-incense' },
      s('ellipse', { class: 'p3-shadow', cx: x + 4, cy: y + 16, rx: 24, ry: 4 }),
      body, ember,
      wash(P(shape([[x - 20, y], [x - 16, y + 12], [x + 16, y + 12], [x + 20, y]]), 'k', 0.4)),
      P(ell(x, y, 20, 3.4), 'k', 0.55),
      P(B([[x - 20, y], [x - 15, y + 13], [x + 15, y + 13]], 1.6, 0.05, 0.3, 0.3, 0), 'k', 0.8)),
    burn(left: number, ms: number) {
      for (const el of [body, ember]) el.style.transitionDuration = `${ms}ms`
      body.style.transform = `scaleY(${left})`
      ember.style.transform = `translateY(${f1(h * (1 - left))}px)`
    },
  }
}

/** A small paper lantern on a stick, held by a figure (its base near the hand). */
export function handLantern() {
  return s('g', { class: 'p3-hand-lamp' },
    s('circle', { class: 'p3-lamp-glow', cx: 22, cy: -58, r: 34 }),
    P(B([[10, -40], [22, -66]], 1.2, 0.05, 0.1, 0.5, 0), 'k', 0.8),
    s('path', { class: 'p3-lamp-paper', d: 'M15 -66Q11 -58 15 -50H29Q33 -58 29 -66Z' }),
    P('M14 -68h16v3h-16zM14 -51h16v3h-16z', 'k', 0.85))
}

/** Washing lines strung between two bamboo poles at x0 and x1: fit(ys) re-strings them at those heights (call it on every fit). */
export function washLines(x0: number, x1: number) {
  const poles = [x0, x1].map((x) => ({ x, culm: s('path', { class: 'p3-k', 'fill-opacity': 0.78 }), joints: s('path', { class: 'p3-pp', 'fill-opacity': 0.75 }) }))
  const line = s('path', { class: 'p3-line' })
  return {
    g: s('g', { class: 'p3-lines' }, ...poles.flatMap((p) => [p.culm, p.joints]), line),
    fit(ys: number[]) {
      for (const p of poles) {
        const d = bamboo([p.x, 476], [p.x + 2, ys[0] - 28], 7)
        p.culm.setAttribute('d', d.culm)
        p.joints.setAttribute('d', d.nodes)
      }
      line.setAttribute('d', ys.map((y) => stroke([[x0, y], [(x0 + x1) / 2, y + 14], [x1, y]], 1.6, 0.05, 0.05, 0.6)).join(''))
    },
  }
}

/** A plain garden gate: two bamboo posts at x0 and x1 and a lintel with a little roof; the notebook hangs on the right post. */
export function gatePosts(x0: number, x1: number) {
  const a = bamboo([x0, 476], [x0 + 1, 318], 8), b = bamboo([x1, 476], [x1 - 1, 318], 8)
  return s('g', { class: 'p3-gateposts' },
    P(a.culm + b.culm, 'k', 0.78), P(a.nodes + b.nodes, 'pp', 0.75),
    P(B([[x0 - 22, 334], [(x0 + x1) / 2, 331], [x1 + 22, 334]], 5, 0.03, 0.05, 0.6, 0.05), 'k', 0.85),
    wash(P(`M${x0 - 34} 318L${x0 - 18} 300H${x1 + 18}L${x1 + 34} 318Z`, 'k', 0.4)),
    P(B([[x0 - 36, 319], [x1 + 36, 318]], 2.6, 0.04, 0.06, 0.4, 0.08), 'k', 0.85),
    ...tileEnds(x0 - 30, x1 + 30, 320, 12))
}
