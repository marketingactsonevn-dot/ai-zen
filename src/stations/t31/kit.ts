import './kit.css'
import '../../ui/part2/part2.css'
import { h, s } from '../../core/dom'
import { L } from '../../core/content'
import { blob, curve, p2Defs, rng, stroke, type Pt } from '../../ui/part2/ink'
import { hills, mist, moon, wash, water } from '../../ui/part2/paint'
import { findTakeaway, takeaway } from '../../ui/part2/takeaway'

/**
 * Garden 11 (stations 31–33): shared painted pieces (sumi-e under the moon, built from the Part 2 paint kit) and small
 * UI helpers. Art is fixed-viewBox SVG built once per mount, or per layout where it has to follow HTML boxes.
 */

export { stroke, curve, blob, rng, type Pt }

const f1 = (n: number) => (Math.round(n * 10) / 10).toString()

/**
 * The night behind a scene: moonlit sky, a far ink range, two nearer ridges whose feet melt into mist, optionally still
 * water with the moon's road. Fixed viewBox 1000 × 600, xMaxYMid slice, so a phone keeps the moon (top right).
 */
export function night(o: { water?: number; hills?: boolean; moon?: boolean; low?: boolean } = {}): SVGSVGElement {
  p2Defs()
  const g = s('svg', { class: 'g11-night', viewBox: '0 0 1000 600', preserveAspectRatio: 'xMaxYMid slice', 'aria-hidden': 'true' })
  const base = o.low ? 410 : 340
  g.append(mist(640, base - 120, 720, 230))
  if (o.moon !== false) g.append(moon(936, 88, 28, 1131, true))
  if (o.hills !== false) {
    g.append(
      hills(-40, 1040, base, 120, 1101, 0.9, 6),
      hills(-30, 470, base + 26, 96, 1102, 0.62, 2),
      hills(600, 1040, base + 34, 84, 1103, 0.66, 2),
      mist(500, base + 30, 640, 64))
  }
  if (o.water != null) g.append(water(-20, o.water, 1020, 640, 1104, 936), mist(520, o.water + 4, 620, 22))
  return g
}

/** A bamboo pole from a to b, w thick: a brushed culm, a node every `seg` px, a moonlit edge. */
export function bamboo(a: Pt, b: Pt, w: number, seed: number, seg = 40, cls = 'g11-bamboo'): SVGGElement {
  const r = rng(seed)
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len
  const nx = -uy, ny = ux
  const mid: Pt = [(a[0] + b[0]) / 2 + nx * (r() - 0.5) * w * 0.4, (a[1] + b[1]) / 2 + ny * (r() - 0.5) * w * 0.4]
  const body = curve(a, mid, b, 12)
  let nodes = ''
  for (let t = seg * (0.5 + r() * 0.4); t < len - seg * 0.3; t += seg * (0.85 + r() * 0.3)) {
    const c: Pt = [a[0] + ux * t, a[1] + uy * t]
    nodes += stroke([[c[0] - nx * w * 0.62, c[1] - ny * w * 0.62], [c[0] + nx * w * 0.62, c[1] + ny * w * 0.62]], Math.max(1.2, w * 0.24), 0.2, 0.2, 0.4)
  }
  const edge = body.map(([x, y]) => [x - nx * w * 0.26, y - ny * w * 0.26] as Pt)
  return s('g', { class: cls },
    s('path', { class: 'g11-bamboo-culm', d: stroke(body, w, 0.02, 0.03, 0.85) }),
    s('path', { class: 'g11-bamboo-node', d: nodes }),
    s('path', { class: 'g11-bamboo-hi', d: stroke(edge, Math.max(0.8, w * 0.16), 0.1, 0.1, 0.2) }))
}

/** A wooden plank (x, y, w, h): a brushed slab with grain, a darker underside and a moonlit top edge. */
export function plank(x: number, y: number, w: number, hh: number, seed: number, cls = 'g11-wood'): SVGGElement {
  const r = rng(seed)
  let grain = ''
  for (let i = 0; i < Math.max(2, Math.round(hh / 4)); i++) {
    const yy = y + hh * (0.25 + r() * 0.6)
    const x0 = x + r() * w * 0.4
    grain += stroke([[x0, yy], [x0 + w * (0.2 + r() * 0.4) * 0.5, yy + (r() - 0.5) * 1.2], [x0 + w * (0.2 + r() * 0.4), yy + (r() - 0.5)]], 0.8 + r() * 0.6, 0.2, 0.3, 0.2)
  }
  return s('g', { class: cls },
    s('path', { class: 'g11-wood-face', d: `M${f1(x)} ${f1(y)}L${f1(x + w)} ${f1(y + 0.6)}L${f1(x + w - 1)} ${f1(y + hh)}L${f1(x + 1)} ${f1(y + hh - 0.4)}Z` }),
    s('path', { class: 'g11-wood-grain', d: grain }),
    s('path', { class: 'g11-wood-ink', d: stroke([[x - 2, y + hh], [x + w / 2, y + hh + 0.6], [x + w + 2, y + hh]], Math.max(1.4, hh * 0.22), 0.05, 0.05, 0.4) }),
    s('path', { class: 'g11-wood-hi', d: stroke([[x + 2, y + 0.6], [x + w * 0.6, y + 0.4]], 1.2, 0.2, 0.4, 0.2) }))
}

/** A soft ground shadow (bleeding wash ellipse) under something standing at (x, y). */
export const ground = (x: number, y: number, rx: number, ry: number, seed: number, o = 0.2) => wash(blob(x, y, rx, ry, seed, 0.14), o)

/** The take-away card behind a pill: the pill appears when `show()` is called, the card opens over the art as a sheet. */
export function cardSheet(root: HTMLElement, id: string, onCleanup?: (fn: () => void) => void) {
  const card = findTakeaway(id)
  const sheet = h('div', { class: 'g11-sheet', hidden: true })
  const pill = h('button', { class: 'g11-pill g11-take', type: 'button', hidden: true, 'aria-expanded': 'false' }, L.takeaway)
  const close = () => {
    sheet.hidden = true
    pill.setAttribute('aria-expanded', 'false')
    pill.focus({ preventScroll: true })
  }
  pill.addEventListener('click', () => {
    if (!card) return
    if (!sheet.childElementCount) sheet.append(h('button', { class: 'g11-close', type: 'button', 'aria-label': L.close, onClick: close }, '×'), takeaway(card, null, onCleanup))
    root.scrollTop = 0
    sheet.hidden = false
    pill.setAttribute('aria-expanded', 'true')
    ;(sheet.querySelector('.p2k-copy') as HTMLElement | null)?.focus({ preventScroll: true })
  })
  sheet.addEventListener('keydown', (e) => e.key === 'Escape' && (e.stopPropagation(), close()))
  root.append(pill, sheet)
  return { show: () => card && (pill.hidden = false), pill }
}

/** A polite live region that is only made live after its first fill (so entering the scene is not read twice). */
export function live(cls: string): HTMLElement & { say(...kids: (Node | string)[]): void } {
  const el = h('div', { class: cls }) as unknown as HTMLElement & { say(...kids: (Node | string)[]): void }
  el.say = (...kids) => {
    el.replaceChildren(...kids)
    if (!el.hasAttribute('aria-live')) el.setAttribute('aria-live', 'polite')
  }
  return el
}
