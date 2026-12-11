import { h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import { bamboo, brushD, dry, f1, tone, wash } from '../../ui/part3/art'

/**
 * Station 44's props (III·05 Small fire, big fire): a clay stove with fire mouths, the flame a vermilion tongue that
 * grows notch by notch, clay pots that come out cooked, raw or burnt, the sun that measures the wait, and the air vent
 * (a real slider) that sets the fire.
 */

/** the flame's size at each of the five notches, smallest first */
const FLAME = [0.34, 0.54, 0.76, 0.98, 1.24]

/** A clay stove block from x0 to x1, top at y, hh tall, with an arched fire mouth at each x in mouths. */
export function hearth(x0: number, x1: number, y: number, hh: number, mouths: number[]) {
  const b = y + hh
  let tex = ''
  for (let x = x0 + 22; x < x1 - 10; x += 37) tex += brushD([[x, y + 10], [x + 4, b - 6]], 1.2, 0.2, 0.4, 0.2, 0.3)
  return s('g', { class: 'p3-hearth' },
    s('ellipse', { class: 'p3-shadow', cx: (x0 + x1) / 2 + 8, cy: b + 4, rx: (x1 - x0) * 0.56, ry: 7 }),
    s('path', { class: 'p3-clay', d: `M${x0} ${b}V${y + 8}Q${x0} ${y} ${x0 + 10} ${y}H${x1 - 10}Q${x1} ${y} ${x1} ${y + 8}V${b}Z` }),
    dry(tone(tex, 'k', 0.14)),
    ...mouths.map((x) => s('path', { class: 'p3-mouth', d: `M${x - 23} ${b}V${f1(y + hh * 0.5)}Q${x} ${f1(y + hh * 0.08)} ${x + 23} ${f1(y + hh * 0.5)}V${b}Z` })),
    tone(brushD([[x0 - 6, y + 1], [x1 + 6, y + 1]], 3.4, 0.04, 0.06, 0.6, 0.06) + brushD([[x0, y + 6], [x0 + 2, b]], 2.6, 0.05, 0.2, 0.4, 0.05) + brushD([[x1, y + 6], [x1 - 1, b]], 3.4, 0.05, 0.2, 0.4, 0.05), 'k', 0.8))
}

/** A flame standing in a fire mouth, its foot at (x, y). set(n) sizes it to notch n; lit(true) makes it flicker; off hides it. */
export function flame(x: number, y: number) {
  const tongue = s('g', { class: 'p3-tongue' },
    s('path', { class: 'p3-flame', d: 'M0 0C-13 -5 -12 -22 -2 -40C0 -29 9 -24 11 -12C12 -4 7 0 0 0Z' }),
    s('path', { class: 'p3-flame-core', d: 'M0 -2C-5 -4 -5 -12 -1 -19C0 -13 4 -10 4 -6C4 -3 2 -2 0 -2Z' }))
  const g = s('g', { class: 'p3-fire', transform: `translate(${x} ${y})` }, tongue)
  return {
    g,
    set: (n: number) => void (tongue.style.transform = `scale(${FLAME[n]})`),
    lit: (on: boolean) => void g.classList.toggle('is-lit', on),
    off: (on: boolean) => void g.classList.toggle('is-off', on),
  }
}

/**
 * A clay pot with its lid, base at (0, 0), about 80 wide; move it with placeAt or moveTo. Its class says how it came
 * out: is-cooking (the lid rattles), is-ok (steam straight up), is-raw (lid off, pale and sparse), is-burnt (lid off,
 * black smoke), is-empty (lid off, nothing inside).
 */
export function clayPot(cls = '') {
  const steam = [-12, 0, 12].map((x, i) => brushD([[x, -78], [x + (i - 1) * 2, -96], [x + (i % 2 ? 3 : -3), -116], [x, -134]], 1.6, 0.3, 0.5, 0.1, 0.2)).join('')
  const smoke = brushD([[-4, -76], [-16, -96], [2, -112], [-12, -132], [4, -150]], 7, 0.2, 0.5, 0.2, 0.3) + brushD([[8, -78], [18, -100], [6, -118]], 5, 0.2, 0.5, 0.2, 0.3)
  return s('g', { class: `p3-pot ${cls}`.trim() },
    s('ellipse', { class: 'p3-shadow', cx: 4, cy: 2, rx: 38, ry: 4 }),
    s('path', { class: 'p3-pot-body', d: 'M-30 -58Q-46 -46 -40 -24Q-34 -2 -22 0H22Q34 -2 40 -24Q46 -46 30 -58Z' }),
    wash(tone('M-34 -50Q-44 -28 -26 -4H-12Q-30 -26 -22 -52Z', 'k', 0.16)),
    tone(brushD([[-36, -58], [36, -58]], 3.2, 0.05, 0.05, 0.6, 0.05) + brushD([[-40, -30], [-46, -34]], 3, 0.1, 0.4, 0.3, 0) + brushD([[40, -30], [46, -34]], 3, 0.1, 0.4, 0.3, 0) + brushD([[-34, -44], [-22, -2]], 2, 0.05, 0.3, 0.3, 0.1), 'k', 0.8),
    s('ellipse', { class: 'p3-pot-mouth', cx: 0, cy: -58, rx: 31, ry: 5 }),
    s('g', { class: 'p3-pot-grains' }, tone([[-14, -59], [-4, -57], [9, -59], [18, -57]].map(([x, y]) => `M${x - 2} ${y}h4v1.6h-4Z`).join(''), 'k', 0.5)),
    s('g', { class: 'p3-lid' },
      tone('M-33 -58Q0 -78 33 -58Z', 'k', 0.5),
      tone(brushD([[-35, -58], [0, -73], [35, -58]], 2.6, 0.05, 0.1, 0.5, 0.05) + 'M-5 -76h10v-5h-10Z', 'k', 0.85)),
    s('path', { class: 'p3-steam', d: steam }),
    s('path', { class: 'p3-smoke', d: smoke }))
}

/** The sun that measures the wait: a disc with its glow; to(x, y, ms) moves it. A ghost is an ink ring, for comparing. */
export function timeSun(ghost = false) {
  const g = s('g', { class: `p3-tsun${ghost ? ' is-ghost' : ''}` },
    ghost ? null : s('circle', { r: 120, fill: 'url(#p3-glow)' }),
    s('circle', { class: ghost ? 'p3-tsun-ring' : 'p3-sun', r: 24 }))
  return {
    g,
    to(x: number, y: number, ms = 600) {
      g.style.transitionDuration = `${ms}ms`
      g.style.transform = `translate(${f1(x)}px, ${f1(y)}px)`
    },
  }
}

/**
 * The air vent: a real slider with five notches (arrows move it), the fire named under it, and an optional button.
 * input(n) follows every move; release(n) comes when a drag ends, when Enter is pressed, or when the button is pressed.
 */
export function vent(fire: string[], label: string, o: { go?: string; input?(n: number): void; release?(n: number): void } = {}) {
  const input = h('input', { class: 'range p3-vent-range', type: 'range', min: 0, max: 4, step: 1, value: 1 }) as HTMLInputElement
  const name = h('b')
  const go = o.go ? h('button', { type: 'button', class: 'p3-next p3-vent-go', onClick: () => o.release?.(+input.value) }, o.go) : null
  const el = h('div', { class: 'p3-vent' }, input, h('p', { class: 'p3-vent-name' }, h('span', null, label), name, go))
  const show = () => {
    const n = +input.value
    name.textContent = fire[n]
    input.setAttribute('aria-label', label)
    input.setAttribute('aria-valuetext', fire[n])
    input.style.setProperty('--fill', `${n * 25}%`)
  }
  // a drag is "let go" when it ends (change); an arrow key also fires change, so only a pointer counts there
  let byPointer = false
  input.addEventListener('pointerdown', () => (byPointer = true))
  input.addEventListener('input', () => (show(), o.input?.(+input.value)))
  input.addEventListener('change', () => {
    if (byPointer) o.release?.(+input.value)
    byPointer = false
  })
  input.addEventListener('keydown', (e) => {
    byPointer = false
    if (e.key !== 'Enter') return
    e.preventDefault()
    o.release?.(+input.value)
  })
  show()
  return {
    el, input,
    get value() { return +input.value },
    set(n: number) { input.value = String(n); show() },
  }
}

/** A bamboo pole from a to b, drawn: the culm in ink, its joints left pale. */
export function pole(a: Pt, b: Pt, w: number) {
  const p = bamboo(a, b, w)
  return s('g', null, tone(p.culm, 'k', 0.82), tone(p.nodes, 'pp', 0.75))
}

/** A short string down from y at each x, to the slip that hangs there. */
export function strings(xs: number[], y: number, len = 20) {
  return tone(xs.map((x) => brushD([[x, y], [x + 1, y + len]], 0.9, 0.1, 0.1, 0.5, 0)).join(''), 'k', 0.7)
}
