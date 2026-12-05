import './frame.css'
import { s } from '../../core/dom'
import { blob, curve, rng, stoneArt, stroke, type Pt } from '../../ui/part2/ink'
import { reeds } from '../../ui/part2/paint'

/**
 * Garden 10 (t28–t30) brushes on top of the Part 2 kit: bamboo, small ink figures, and a phone near shore.
 * Static SVG; colours come from classes in frame.css (tokens only).
 */

const f1 = (n: number) => (Math.round(n * 10) / 10).toString()
const P = (p: Pt) => `${f1(p[0])} ${f1(p[1])}`

/** A bamboo culm from a to b, w thick: a near-even stroke, darker node rings, a moonlit edge, a cut mouth at b. */
export function bamboo(a: Pt, b: Pt, w: number, seed: number, mouth = true, cls = '', bend?: number): SVGGElement {
  const r = rng(seed)
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L
  const nx = -uy, ny = ux
  const bow = bend ?? (r() - 0.5) * w * 0.6
  const mid: Pt = [(a[0] + b[0]) / 2 + nx * bow, (a[1] + b[1]) / 2 + ny * bow]
  const body = curve(a, mid, b, 16)
  let nodes = ''
  const step = Math.max(w * 3.2, 22) * (0.9 + r() * 0.3)
  for (let d = step * (0.4 + r() * 0.4); d < L - w; d += step * (0.85 + r() * 0.3)) {
    const t = d / L
    const [x, y] = body[Math.round(t * 16)]
    nodes += stroke([[x + nx * w * 0.62, y + ny * w * 0.62], [x + ux * 0.6, y + uy * 0.6], [x - nx * w * 0.62, y - ny * w * 0.62]], Math.max(1, w * 0.22), 0.2, 0.2, 0.5)
  }
  const edge = body.map(([x, y]) => [x - nx * w * 0.24, y - ny * w * 0.24] as Pt)
  return s('g', { class: `gb-bamboo ${cls}` },
    s('path', { class: 'gb-culm', d: stroke(body, w, 0.02, 0.02, 0.86) }),
    s('path', { class: 'gb-node', d: nodes }),
    s('path', { class: 'gb-culm-hi', d: stroke(edge.slice(1, -1), Math.max(0.8, w * 0.16), 0.2, 0.2, 0.2) }),
    mouth ? s('ellipse', { class: 'gb-mouth', cx: f1(b[0]), cy: f1(b[1]), rx: f1(w * 0.5), ry: f1(w * 0.26), transform: `rotate(${f1((Math.atan2(uy, ux) * 180) / Math.PI + 90)} ${f1(b[0])} ${f1(b[1])})` }) : null)
}

/** A sculpted Kyoto woodblock gardener silhouette, feet at (x, y), `hh` tall, facing dir: wide sugegasa sedge hat, tailored samue jacket & hakama, reaching sleeve. */
export function figure(x: number, y: number, hh: number, seed: number, dir = 1, opt: { hat?: 'cone' | 'cap'; stoop?: number } = {}): string {
  const r = rng(seed)
  const u = hh / 10
  const st = (opt.stoop ?? 0.2) * dir
  const Q = (dx: number, dy: number): Pt => [x + dir * dx * u, y - dy * u]
  const neck: Pt = [x + st * u * 2.8, y - u * 7.6]
  const head: Pt = [neck[0] + st * u * 1.1, neck[1] - u * 1.05]
  let d = ''
  // Tailored samue work coat torso + cinched obi waist + flaring hakama trousers + stepped stance
  const coat =
    `M${P([neck[0] - dir * u * 0.9, neck[1] + u * 0.2])}` +
    `Q${P([neck[0] - dir * u * 1.5, y - u * 4.8])} ${P([x - dir * u * 1.25, y - u * 3.1])}` +
    `L${P([x + dir * u * 1.35, y - u * 3.2])}` +
    `Q${P([neck[0] + dir * u * 1.5, y - u * 5.2])} ${P([neck[0] + dir * u * 0.8, neck[1] + u * 0.3])}Z`
  const legs =
    `M${P([x - dir * u * 1.2, y - u * 3.2])}L${P(Q(-1.55, 0.2))}L${P(Q(-0.35, 0.1))}L${P([x - dir * u * 0.1, y - u * 2.4])}` +
    `L${P(Q(0.55, 0.1))}L${P(Q(1.65, 0.25))}L${P([x + dir * u * 1.25, y - u * 3.3])}Z`
  d += coat + legs
  // Head & sculpted wide woven sugegasa hat (concave conical slope)
  d += blob(head[0], head[1], u * 0.64, u * 0.72, seed, 0.06, 12)
  if (opt.hat === 'cone') {
    d += `M${P([head[0] - u * 2.35, head[1] - u * 0.05])}Q${P([head[0] - u * 0.8, head[1] - u * 0.9])} ${P([head[0], head[1] - u * 2.15])}Q${P([head[0] + u * 0.8, head[1] - u * 0.9])} ${P([head[0] + u * 2.35, head[1] - u * 0.05])}Q${P([head[0], head[1] - u * 0.42])} ${P([head[0] - u * 2.35, head[1] - u * 0.05])}Z`
  } else if (opt.hat === 'cap') {
    d += `M${P([head[0] - u * 0.85, head[1] - u * 0.4])}Q${P([head[0], head[1] - u * 1.2])} ${P([head[0] + u * 0.95, head[1] - u * 0.45])}L${P([head[0] + u * 1.25, head[1] - u * 0.25])}Q${P([head[0], head[1] - u * 0.35])} ${P([head[0] - u * 0.85, head[1] - u * 0.4])}Z`
  }
  // Draped kimono sleeve extending gracefully forward
  d += stroke(curve([neck[0] + dir * u * 0.3, neck[1] + u * 0.7], [neck[0] + dir * u * 1.5, neck[1] + u * 2.0], [neck[0] + dir * u * (2.55 + r() * 0.2), neck[1] + u * 2.15], 8), u * 1.05, 0.1, 0.32, 0.45)
  return d
}

/**
 * A phone's near shore (review g10, round 3): an earth bank across the bottom of a tall frame whose edge rises at both
 * sides into a cove, so the water ends in a shoreline, not in the frame's edge. Moss on its crown, a few stones half sunk
 * where it meets the water, reeds at the corners. y0 = the bank's lowest edge (its middle), lift = how far the sides rise.
 */
export function nearShore(W: number, H: number, y0: number, lift: number, seed: number): SVGGElement {
  const r = rng(seed)
  const edge: Pt[] = Array.from({ length: 25 }, (_, i) => {
    const x = (i / 24) * (W + 20) - 10, u = (x / W) * 2 - 1 // −1 … 1
    return [x, y0 - lift * Math.pow(Math.abs(u), 2.2) + Math.sin(i * 1.7 + seed) * 2.5 + (r() - 0.5) * 3]
  })
  const top = edge.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')
  const bank = `M-10 ${f1(H + 10)}L${top}L${f1(W + 10)} ${f1(H + 10)}Z`
  let moss = ''
  for (let i = 0; i < 9; i++) {
    const [x, y] = edge[Math.round(1 + r() * 22)]
    moss += blob(x, y + 5, 14 + r() * 26, 3 + r() * 3, seed + 40 + i, 0.3, 10)
  }
  const stones = [0.16, 0.34, 0.71, 0.86].map((t, k) => {
    const [x, y] = edge[Math.round(t * 24)], w = 22 + r() * 22
    return s('g', { transform: `translate(${f1(x)} ${f1(y + 6)})` }, stoneArt(w, w * 0.42, seed + 60 + k))
  })
  return s('g', { class: 't28-shore', 'aria-hidden': 'true' },
    s('path', { class: 't28-shore-bank', d: bank }),
    s('path', { class: 't28-shore-lip', d: `M${top}` }),
    s('path', { class: 't28-shore-moss', d: moss }),
    ...stones,
    reeds(W * 0.05, H + 4, H * 0.12, seed + 80, 7), reeds(W * 0.95, H + 4, H * 0.1, seed + 81, 6))
}
