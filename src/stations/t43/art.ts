import { s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import { brushD, f1, tone, wash, worker } from '../../ui/part3/art'

/**
 * Station 43's props (III·04 Choosing the worker): the three workers with the tools of their trade, straw mats,
 * the rice jar that pays them, rice bowls that fill grain by grain, and their straw hats. Drawn in the Part 3 hand.
 */

/** What each worker carries: the apprentice a small basket, the craftsman a soap knife, the master a scroll and a ruler. */
const TOOLS = [
  () => s('g', { class: 'p3-tool' },
    tone('M9 -31L27 -31L24 -19L12 -19Z', 'k', 0.45),
    tone(brushD([[8, -31], [28, -31]], 1.6, 0.1, 0.1, 0.5, 0) + brushD([[11, -27], [25, -27]], 0.7, 0.1, 0.1, 0.5, 0) + brushD([[12, -23], [24, -23]], 0.7, 0.1, 0.1, 0.5, 0), 'k', 0.8),
    tone(brushD([[12, -31], [18, -40], [24, -31]], 1, 0.1, 0.1, 0.5, 0), 'k', 0.7)),
  () => s('g', { class: 'p3-tool' },
    s('rect', { class: 'p3-soap', x: 9, y: -34, width: 17, height: 10, rx: 3 }),
    tone(brushD([[13, -40], [29, -47]], 1.4, 0.1, 0.2, 0.4, 0) + brushD([[29, -47], [36, -49]], 2.8, 0.1, 0.8, 0.2, 0), 'k', 0.85)),
  () => s('g', { class: 'p3-tool' },
    s('rect', { class: 'p3-scroll', x: 5, y: -41, width: 25, height: 8, rx: 4 }),
    tone(brushD([[25, -64], [28, -8]], 1.8, 0.05, 0.05, 0.6, 0), 'k', 0.8)),
]

/** Worker i (0 apprentice · 1 craftsman · 2 master) with the tool in hand. Feet at (0, 0); move it with moveTo. */
export function hand(i: number, cls = '') {
  return s('g', { class: `p3-crew c${i} ${cls}`.trim() }, worker(), TOOLS[i]())
}

/** A straw mat on the sand, w wide, centred on (x, y). */
export function mat(x: number, y: number, w = 120) {
  const l = x - w / 2, r = x + w / 2, d = 18
  let weave = ''
  for (let k = 1; k < 10; k++) {
    const t = l + (w * k) / 10
    weave += brushD([[t + 7, y - d / 2 + 1.5], [t - 7, y + d / 2 - 1.5]], 0.6, 0.1, 0.1, 0.5, 0)
  }
  return s('g', { class: 'p3-mat' },
    s('path', { class: 'p3-mat-straw', d: `M${l + 9} ${y - d / 2}H${r + 9}L${r - 9} ${y + d / 2}H${l - 9}Z` }),
    tone(weave, 'k', 0.22),
    tone(brushD([[l - 9, y + d / 2], [r - 9, y + d / 2]], 2.2, 0.05, 0.1, 0.5, 0.05) + brushD([[l + 9, y - d / 2], [r + 9, y - d / 2]], 1, 0.05, 0.1, 0.5, 0.05), 'k', 0.7))
}

/**
 * The rice jar that pays the workers, base at (x, y), about 120 tall. The rice inside carries a vermilion line at its
 * top; level(v) lowers it (1 full · 0 empty), mark() leaves a faint notch on the jar where the line stood.
 */
export function riceJar(x: number, y: number) {
  const id = `p3-jar-${Math.round(x)}-${Math.round(y)}`
  const body = `M${x - 18} ${y - 116}Q${x - 22} ${y - 102} ${x - 40} ${y - 92}Q${x - 54} ${y - 46} ${x - 32} ${y}H${x + 32}Q${x + 54} ${y - 46} ${x + 40} ${y - 92}Q${x + 22} ${y - 102} ${x + 18} ${y - 116}Z`
  const top = y - 100, span = 94
  const fill = s('g', { class: 'p3-rice-fill' },
    s('rect', { class: 'p3-rice', x: x - 60, y: top, width: 120, height: span + 10 }),
    s('path', { class: 'p3-rice-line', d: `M${x - 60} ${top}H${x + 60}` }))
  const notches = s('g', { class: 'p3-jar-notches' })
  let v = 1
  const g = s('g', { class: 'p3-jar' },
    s('defs', null, s('clipPath', { id }, s('path', { d: body }))),
    s('ellipse', { class: 'p3-shadow', cx: x + 6, cy: y + 3, rx: 50, ry: 6 }),
    s('path', { class: 'p3-jar-body', d: body }),
    s('g', { 'clip-path': `url(#${id})` }, fill),
    wash(tone(`M${x - 40} ${y - 92}Q${x - 54} ${y - 46} ${x - 32} ${y}H${x - 14}Q${x - 34} ${y - 46} ${x - 22} ${y - 92}Z`, 'k', 0.16)),
    tone(brushD([[x - 18, y - 116], [x - 24, y - 101], [x - 41, y - 91], [x - 51, y - 50], [x - 33, y]], 3, 0.04, 0.2, 0.4, 0.06) + brushD([[x + 18, y - 116], [x + 24, y - 101], [x + 41, y - 91], [x + 51, y - 50], [x + 33, y]], 1.4, 0.04, 0.2, 0.4, 0.06) + brushD([[x - 34, y], [x + 34, y]], 2.4, 0.05, 0.05, 0.5, 0.05), 'k', 0.82),
    tone(`M${x - 22} ${y - 120}h44a3 3 0 0 1 3 3v3h-50v-3a3 3 0 0 1 3-3Z`, 'k', 0.75),
    notches)
  return {
    g,
    level(to: number) {
      v = Math.max(0, Math.min(1, to))
      fill.style.transform = `translateY(${f1((1 - v) * span)}px)`
    },
    /** leave a notch where the line stands now (what was there before a job) */
    mark() {
      const ny = top + (1 - v) * span
      notches.append(s('path', { class: 'p3-jar-notch', d: `M${f1(x + 44)} ${f1(ny)}h10` }))
    },
  }
}

/** Where grain n rests in a bowl whose foot is at (x, y): a mound from the rim up, each row narrower than the one below. */
const ROWS = [70, 62, 54, 46, 38, 30, 22, 14, 8]
function grainAt(x: number, y: number, n: number): Pt {
  let k = n
  for (let row = 0; row < ROWS.length; row++) {
    const per = Math.floor(ROWS[row] / 6.4)
    if (k < per) return [x - ((per - 1) * 6.4) / 2 + k * 6.4 + (row % 2) * 1.6, y - 35 - row * 4.6]
    k -= per
  }
  return [x, y - 35 - ROWS.length * 4.6]
}

/**
 * A rice bowl, foot at (x, y). pour(n, out) drops n grains in (pale for reading, vermilion and bigger for writing; a
 * fraction drops one small grain). The grains fall from above the rim, one after another.
 */
export function riceBowl(x: number, y: number, reduced: boolean) {
  const grains = s('g', { class: 'p3-grains' })
  let n = 0
  const g = s('g', { class: 'p3-bowl' },
    s('ellipse', { class: 'p3-shadow', cx: x + 5, cy: y + 2, rx: 44, ry: 5 }),
    s('ellipse', { class: 'p3-bowl-in', cx: x, cy: y - 36, rx: 42, ry: 8 }),
    grains,
    s('path', { class: 'p3-bowl-face', d: `M${x - 42} ${y - 36}Q${x - 40} ${y - 6} ${x - 16} ${y - 1}H${x + 16}Q${x + 40} ${y - 6} ${x + 42} ${y - 36}Q${x} ${y - 26} ${x - 42} ${y - 36}Z` }),
    tone(brushD([[x - 42, y - 36], [x - 38, y - 14], [x - 16, y - 1]], 2.6, 0.05, 0.3, 0.3, 0.05) + brushD([[x - 16, y], [x + 16, y]], 2, 0.05, 0.05, 0.5, 0) + brushD([[x - 42, y - 36], [x, y - 27], [x + 42, y - 36]], 1.4, 0.05, 0.1, 0.5, 0), 'k', 0.8),
    tone(`M${x - 12} ${y - 1}h24v4h-24Z`, 'k', 0.6))
  return {
    g,
    count: () => n,
    pour(k: number, out: boolean) {
      const drops = Math.max(1, Math.round(k)), small = k < 1
      for (let j = 0; j < drops; j++) {
        const [cx, cy] = grainAt(x, y, n++)
        const r = out ? 3.2 : small ? 1.3 : 2.4
        const grain = s('ellipse', { class: `p3-grain${out ? ' is-out' : ''}`, cx: f1(cx), cy: f1(cy), rx: f1(r * 1.25), ry: f1(r) })
        grain.style.transitionDelay = reduced ? '0ms' : `${Math.min(j * 28, 1100)}ms`
        grains.append(grain)
        if (reduced) grain.classList.add('is-in')
        else requestAnimationFrame(() => requestAnimationFrame(() => grain.classList.add('is-in')))
      }
    },
  }
}

/** A conical straw hat lying on a plank, centred at (0, 0): the apprentice's plain, the craftsman's with one band, the master's with two. */
export function hat(i: number) {
  const k = [0.86, 1, 1.12][i]
  const w = 30 * k, h = 15 * k
  let bands = ''
  for (let b = 0; b < i; b++) bands += brushD([[-w * (0.62 - b * 0.16), -h * (0.36 + b * 0.18)], [w * (0.62 - b * 0.16), -h * (0.36 + b * 0.18)]], 1.2, 0.1, 0.1, 0.5, 0)
  let weave = ''
  for (let x = -w + 6; x < w; x += 7) weave += brushD([[0, -h], [x, -1]], 0.6, 0.1, 0.2, 0.4, 0)
  return s('g', { class: `p3-hat c${i}` },
    s('ellipse', { class: 'p3-shadow', cx: 3, cy: 2, rx: w + 2, ry: 4 }),
    wash(tone(`M${-w} 0L${-3} ${-h}H3L${w} 0Q0 5 ${-w} 0Z`, 'k', 0.32)),
    tone(weave, 'k2', 0.5),
    tone(bands, 'k', 0.75),
    tone(brushD([[-w - 1, 0], [0, 4.5], [w + 1, 0]], 2, 0.1, 0.2, 0.4, 0), 'k', 0.85))
}
