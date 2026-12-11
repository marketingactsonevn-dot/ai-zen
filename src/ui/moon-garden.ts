import { h, s } from '../core/dom'
import { L, PARTS } from '../core/content'
import { prefs } from '../core/prefs'
import { icon } from './icons'

// The arched bridge and the paper veil carry the transition between the two gardens.
const f1 = (v: number) => v.toFixed(1)

// ───────── the bridge ─────────

/**
 * Taiko-bashi in side elevation (160 × 84, water line at y 57): a high drum arch whose reflection closes it into a
 * full circle — a moon in the water — ink outlines over a light wash, railing and posts, vermilion giboshi.
 */
function bridgeArt(): SVGSVGElement {
  const deckY = (x: number) => {
    const t = (x - 2) / 156
    return 54 - 160 * t * (1 - t)
  }
  const railY = (x: number) => {
    const t = (x - 6) / 148
    return 40 - 160 * t * (1 - t)
  }
  const xs = [6, 22, 40, 60, 80, 100, 120, 138, 154]
  const posts = xs.map((x) => `M${x} ${f1(railY(x))}V${f1(deckY(x) - 0.5)}`).join('')
  const mid = xs.map((x, i) => `${i ? 'L' : 'M'}${x} ${f1((railY(x) + deckY(x)) / 2)}`).join('')
  const giboshi = (x: number) =>
    s('path', { class: 'br-gibo', d: `M${x - 3} ${f1(railY(x) + 0.4)}q0-4 3-6.6q3 2.6 3 6.6z` })
  return s('svg', { class: 'bridge-art', viewBox: '0 0 160 84', 'aria-hidden': 'true' },
    // the arch's reflection closes it into a circle; the stream runs under it in broken strokes
    s('path', { class: 'br-reflect', d: 'M22 57A58 27 0 0 0 138 57' }),
    s('path', { class: 'br-water', d: 'M0 58.5q9-1.2 18 0M30 61q14-1.4 28 0M100 61q14-1.4 30 0M142 58.5q9-1.2 18 0M58 66q11-1 22 0M88 70q9-.8 16 0' }),
    s('g', { class: 'br-ink' },
      s('path', { class: 'br-body', d: 'M2 54Q80 -26 158 54L150 57L138 57A58 27 0 0 0 22 57L10 57Z' }),
      s('path', { class: 'br-fascia', d: 'M2 54Q80 -26 158 54L152 56Q80 -8 8 56Z' }),
      s('path', { class: 'br-rail', d: `M6 40Q80 -40 154 40${posts}` }),
      s('path', { class: 'br-midrail', d: mid })),
    giboshi(6),
    giboshi(154))
}

/**
 * The taiko-bashi link. Part 1: at the end of the stone path, out to the right edge, into the Moon Garden.
 * Part 2: back to the Day Garden. The map places the link beside its itinerary.
 */
export function bridgeLink(toPart: 1 | 2 | 3): HTMLAnchorElement {
  const href = PARTS[toPart - 1].route
  const label = toPart === 1
    ? h('span', { class: 'bridge-label' }, icon('arrowL', 'icon sm'), L.partOne)
    : h('span', { class: 'bridge-label' }, toPart === 2 ? L.partTwo : L.partThree, icon('arrowR', 'icon sm'))
  const a = h('a', {
    class: 'bridge',
    href,
    'data-to': toPart,
    'aria-label': [L.toPartOne, L.toPartTwo, L.toPartThree][toPart - 1],
    title: [L.toPartOne, L.bridgeHint, L.bridgeHintThree][toPart - 1],
  }, bridgeArt(), label)
  a.addEventListener('click', (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return // new tab / window: a plain link
    e.preventDefault()
    crossBridge(href, toPart, document.activeElement === a)
  })
  return a
}

// ───────── "trăng lên": the crossing between the two maps ─────────

let crossing = false

/**
 * rich: the night (or the dawn, going back) washes over from the top (from the bottom) in ~0.5 s, the maps swap
 * under it, then it lifts in ~0.4 s while the moon rises; calm: a 0.4 s fade through the other garden's paper.
 * Only opacity/transform, WAAPI; reduced motion: an instant swap. The router unmounts the old map before mounting
 * the new one, under the veil, so two maps are never alive at once.
 */
export function crossBridge(href: string, toPart: 1 | 2 | 3, refocus: boolean) {
  if (crossing) return
  // keyboard crossing: carry focus onto the new map (unless something, e.g. the B.5 card, already took it)
  const focusNew = () => {
    if (refocus && (document.activeElement === document.body || !document.activeElement))
      document.querySelector<HTMLElement>('.garden-continue')?.focus({ preventScroll: true })
  }
  if (prefs.reduced) {
    addEventListener('hashchange', focusNew, { once: true })
    location.hash = href
    return
  }
  const at = location.hash
  crossing = true
  const calm = prefs.calm
  const veil = h('div', { class: `moonrise to-${toPart}`, 'aria-hidden': 'true' })
  // Part 2: the moon rises in the indigo wash; Part 3: a peach sun climbs out of the dawn wash
  const moon = toPart !== 1 && !calm ? h('div', { class: toPart === 2 ? 'moonrise-moon' : 'moonrise-moon is-sun', 'aria-hidden': 'true' }) : null
  document.body.append(veil)
  if (moon) document.body.append(moon)
  const from = toPart === 2 ? '-100%' : '100%' // night soaks down from the top; day and dawn rise from below
  const cover = calm
    ? veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-in', fill: 'both' })
    : veil.animate([{ transform: `translateY(${from})` }, { transform: 'translateY(0)' }], { duration: 520, easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)', fill: 'both' })
  moon?.animate([{ opacity: 0, transform: 'translateY(60px) scale(0.92)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 900, easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)', fill: 'both' })
  let safety = 0
  const reveal = () => {
    removeEventListener('hashchange', reveal)
    clearTimeout(safety)
    focusNew()
    const out = veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 200 : 420, easing: 'ease-out', fill: 'both' })
    moon?.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-24px)' }], { duration: 420, easing: 'ease-out', fill: 'both' })
    out.finished.then(done, done)
  }
  const done = () => {
    veil.remove()
    moon?.remove()
    crossing = false
  }
  cover.finished.then(() => {
    if (location.hash !== at) return reveal() // the viewer went elsewhere under the veil (Back, keyboard): just lift it
    addEventListener('hashchange', reveal) // after the router's own listener: the new map is mounted when this runs
    safety = window.setTimeout(reveal, 900)
    location.hash = href
  }, done)
}
