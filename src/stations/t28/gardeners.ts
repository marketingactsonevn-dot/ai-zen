import { h, nextId, s } from '../../core/dom'
import { createLoop } from '../../core/loop'
import { onMotionPreference } from '../../core/prefs'
import { hills, mist, moon, pine, reeds, water } from '../../ui/part2/paint'
import { p2Defs, rng } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { figure } from './brush'
import { C } from './data'

const ROWS = 25
const BEDS = 40
const TOTAL = ROWS * BEDS
const G = C.scenes.gardeners

/** A fixed viewpoint keeps the same thousand plots visible for both ways of watering. */
export function gardenersScene(ctx: SceneCtx) {
  p2Defs()
  const skyGradId = nextId('t28sky')
  const hillGradId = nextId('t28hill')
  const stop = (o: number, c: string, a: number) => s('stop', { offset: o, style: `stop-color:var(${c});stop-opacity:${a}` })
  const starRng = rng(2891)
  const stars = s('g', { class: 't28-field-stars' })
  for (let i = 0; i < 46; i++) {
    const sx = 12 + starRng() * 696
    const sy = 8 + starRng() * 124
    const sr = 0.55 + starRng() * 0.95
    stars.append(s('circle', { cx: sx.toFixed(1), cy: sy.toFixed(1), r: sr.toFixed(2), opacity: (0.25 + starRng() * 0.7).toFixed(2) }))
  }
  const art = s('svg', { viewBox: '0 0 720 380', class: 't28-field', role: 'img', 'aria-label': G.art },
    s('defs', null,
      s('radialGradient', { id: skyGradId, cx: '0.75', cy: '0.2', r: '0.72' },
        stop(0, '--moon', 0.2), stop(0.45, '--mist', 0.06), stop(1, '--paper', 0)),
      s('linearGradient', { id: hillGradId, x1: '0', y1: '0', x2: '0', y2: '1' },
        stop(0, '--moss-b', 0.72), stop(0.58, '--moss-b', 0.9), stop(1, '--umbra', 0.95))),
    stars,
    mist(539, 76, 210, 74),
    moon(539, 72, 36, 2812),
    hills(-70, 790, 174, 108, 2811, 0.72, 4),
    hills(-45, 770, 200, 72, 2814, 0.44, 3),
    mist(345, 178, 460, 42),
    water(-20, 162, 745, 385, 2810, 539, false),
    mist(160, 206, 220, 26),
    pine(68, 174, 56, 2824, 1),
    pine(96, 178, 38, 2825, 1),
    pine(545, 145, 68, 2804, -1),
    pine(572, 149, 46, 2819, -1),
    pine(612, 160, 34, 2827, -1))
  const terraces = s('g')
  // Grounded mountain hillside mass carrying the terraced paddies out of the mist
  terraces.append(
    s('path', {
      class: 't28-field-slope',
      d: 'M304 136Q428 122 558 140Q636 164 686 276L720 380H-10L42 296Q164 218 304 136Z',
      fill: `url(#${hillGradId})`,
    }),
    s('path', {
      class: 't28-field-ridge-mist',
      d: 'M246 144Q418 118 584 146',
    }))
  const foreground = s('g')
  art.append(terraces)
  const waterLines: SVGPathElement[] = []
  const rand = rng(2826)
  for (let i = 0; i < ROWS; i++) {
    const t = i / (ROWS - 1)
    const bank = Math.floor(i / 5)
    const y = 143 + 129 * t ** 1.35 + bank * 6.5
    const left = 306 - 252 * t + 22 * Math.sin(6 * t)
    const right = 548 + 111 * t - 23 * Math.sin(5 * t)
    const w = right - left
    const bend = 19 + 66 * t
    const at = (u: number) => {
      const v = 1 - u
      return [left + u * w, y + 3 * v * v * u * (-bend) + 3 * v * u * u * bend * 1.42 + u ** 3 * (8 + 18 * t)]
    }
    const d = `M${left} ${y}c${w / 3} ${-bend} ${w * 2 / 3} ${bend * 1.42} ${w} ${8 + 18 * t}`
    const width = 3.2 + 4.4 * t
    let leaves = ''
    for (let j = 0; j < BEDS; j += 2) {
      const [x, cy] = at((j + .3 + rand()) / BEDS)
      const k = (.9 + t * 1.8) * (.65 + rand() * .6)
      leaves += `M${x.toFixed(1)} ${cy.toFixed(1)}q${-k * 2} ${-k / 2} ${-k * 2.2} ${-k * 1.9}q${k * 1.5} 0 ${k * 2.2} ${k * 1.9}q${k / 2} ${-k * 2} ${k * 1.9} ${-k * 2.4}q0 ${k * 1.6} ${-k * 1.9} ${k * 2.4}Z`
    }
    const wet = s('path', { d, pathLength: BEDS, class: 't28-field-water', 'stroke-width': width, 'stroke-dasharray': '0 41' })
    // An earthen retaining wall every five rows separates the paddies on small screens.
    if (i % 5 === 4) terraces.append(
      s('path', { d, class: 't28-field-embankment', 'stroke-width': width * 1.72, transform: `translate(0 ${width * .85})` }),
      s('path', { d, class: 't28-field-rim', 'stroke-width': 1.4, transform: `translate(0 ${width * .96})` }))
    terraces.append(
      s('path', { d, class: 't28-field-wall', 'stroke-width': width * 1.65, transform: `translate(0 ${width * .43})` }),
      s('path', { d, class: 't28-field-earth', 'stroke-width': width, opacity: .72 + .06 * bank }),
      wet,
      s('path', { d: leaves, class: 't28-field-seedlings' }),
      s('path', { d, class: 't28-field-dividers', 'stroke-width': width, pathLength: BEDS, 'stroke-dasharray': '.04 .96' }))
    waterLines.push(wet)
  }
  // Bamboo aqueduct sluice manifold (GPU parallel irrigation) + cascading water jets
  const valve = s('g', { class: 't28-field-tool t28-field-valve', onClick: () => start(1) },
    s('circle', { cx: 520, cy: 134, r: 30, fill: 'transparent' }),
    s('circle', { class: 't28-field-valve-halo', cx: 520, cy: 132, r: 26, fill: 'url(#p2-lamp)' }),
    // bamboo feed pipe from mountain spring into a wide distribution trough
    s('path', { class: 't28-field-pipe', d: 'M562 122L488 139L489 144L564 127Z' }),
    s('path', { class: 't28-field-pipe-hi', d: 'M560 123L490 139' }),
    // wooden sluice gate & wheel lever
    s('path', { class: 't28-field-gate', d: 'M508 117h4v26h-4zm20 -5h4v26h-4zM503 121l34-8 1 4-34 8z' }),
    s('path', { class: 't28-field-spouts', d: 'M494 143l-4 14m14-17l-3 15m14-18l-2 16m14-19l-1 17' }))
  // Hillside watch shelter with warm glowing interior lantern
  const shelter = s('g', { class: 't28-field-shelter', transform: 'translate(418 141)' },
    s('circle', { class: 't28-field-shelter-glow', cx: -2, cy: -16, r: 28, fill: 'url(#p2-lamp)' }),
    s('path', { d: 'M-17 -29h2.2v30h-2.2zm27 1h2.2V1h-2.2zM-17 -6h29v2.2h-29z' }),
    s('ellipse', { class: 't28-field-shelter-lamp', cx: -2, cy: -18, rx: 3.4, ry: 4.6 }),
    s('path', { class: 't28-field-thatch', d: 'M-29 -27Q-15 -31 -4 -45Q9 -36 24 -30L28 -27Q8 -28 -4 -35Q-18 -28 -29 -27Z' }),
    s('path', { d: 'M-27 -27Q-13 -27 -4 -35Q10 -27 27 -27Q12 -24 -4 -31Q-18 -24 -27 -27Z' }))
  art.append(shelter, valve, foreground)
  foreground.append(
    s('path', { class: 't28-field-forebank', d: 'M-10 342Q115 314 238 352Q376 378 525 350Q636 322 730 344V390H-10Z' }),
    s('g', { class: 't28-field-bank' }, reeds(24, 336, 52, 2816), reeds(64, 344, 36, 2828), reeds(668, 346, 56, 2818), reeds(632, 354, 38, 2829)),
    s('g', { class: 't28-field-farmer t28-field-tool', onClick: () => start(0) },
      s('circle', { cx: 108, cy: 296, r: 32, fill: 'transparent', stroke: 'none' }),
      s('circle', { class: 't28-field-farmer-halo', cx: 112, cy: 298, r: 28, fill: 'url(#p2-lamp)' }),
      s('ellipse', { cx: 103, cy: 319, rx: 26, ry: 3.6, opacity: .28 }),
      s('path', { d: figure(100, 318, 43, 2811, 1, { hat: 'cone', stoop: .34 }) }),
      s('path', { d: 'M112 300h10l-1 9h-8Zm9 3 9-5 1 2-9 7ZM114 300q2-8 6 0h-1q-2-5-4 0Z' }),
      // water arc pouring from the watering can when CPU mode runs
      s('path', { class: 't28-field-pour', d: 'M131 299q14 -2 22 14m-21 -12q10 2 15 16m-14 -13q6 4 9 15' })))
  // Reframe the slopes on a phone while keeping the moon, trees and figure in proportion.
  const portrait = matchMedia('(max-aspect-ratio: 1/1)')
  const frame = () => {
    const tall = portrait.matches
    art.setAttribute('viewBox', tall ? '0 0 720 520' : '0 0 720 380')
    terraces.setAttribute('transform', tall ? 'translate(0 -88) scale(1 1.65)' : '')
    foreground.setAttribute('transform', tall ? 'translate(0 110)' : '')
  }
  frame()
  portrait.addEventListener('change', frame)
  ctx.onCleanup(() => portrait.removeEventListener('change', frame))
  const scores = [G.one, G.many].map(() => h('span', { class: 't28-field-score', 'aria-hidden': 'true' }, '0 / ' + format(TOTAL)))
  const actions = [G.one, G.many].map((label, i) => h('button', {
    type: 'button', class: 't28-field-button', 'aria-label': i ? G.manyAria : G.oneAria,
    'aria-pressed': 'false', onClick: () => start(i),
  }, s('svg', { viewBox: '0 0 42 22', class: 't28-flow-mark', 'aria-hidden': 'true' },
    s('path', { d: i ? 'M3 3v16M3 4h34m-4-3 4 3-4 3M3 11h34m-4-3 4 3-4 3M3 18h34m-4-3 4 3-4 3' : 'M3 4h30q8 0 8 4t-8 4H10q-7 0-7 4t7 4h22m-4-3 4 3-4 2' })),
    h('span', null, label), scores[i]))
  const status = h('p', { class: 'visually-hidden', role: 'status' })
  const root = h('div', { class: 't28-field-scene' }, art,
    h('div', { class: 't28-field-controls', role: 'group', 'aria-label': G.group }, ...actions), status)
  ctx.art.append(root)
  ctx.prompt(G.prompts[0])
  let mode = 0
  let elapsed = 0
  let running = false
  const seen = new Set<number>()
  const widths = Array<number>(ROWS).fill(0)
  const loop = createLoop(root, (_time, dt) => {
    elapsed += dt
    const fraction = Math.min(1, elapsed / (mode ? 1.45 : 4.8))
    render(fraction)
    if (fraction === 1) { finish(); return false }
  })
  ctx.onCleanup(() => loop.dispose())
  ctx.onCleanup(onMotionPreference(() => {
    if (running && ctx.reduced) { loop.stop(); render(1); finish() }
  }))

  function format(n: number) {
    return n === TOTAL ? '1' + G.sep + '000' : String(n)
  }
  const displayed = [-1, -1]
  function render(fraction: number) {
    const beds = mode ? ROWS * Math.floor(fraction * BEDS) : Math.floor(fraction * TOTAL)
    if (displayed[mode] !== beds) {
      displayed[mode] = beds
      scores[mode].textContent = `${format(beds)} / ${format(TOTAL)}`
    }
    waterLines.forEach((line, i) => {
      const filled = mode ? beds / ROWS : Math.max(0, Math.min(BEDS, beds - i * BEDS))
      if (filled === widths[i]) return
      widths[i] = filled
      line.setAttribute('stroke-dasharray', `${filled} ${BEDS + 1}`)
    })
  }
  function start(i: number) {
    mode = i
    elapsed = 0
    running = true
    root.dataset.mode = String(i)
    root.classList.add('is-running')
    ctx.chime('tap')
    actions.forEach((btn, n) => btn.setAttribute('aria-pressed', String(n === i)))
    status.textContent = i ? G.manyAria : G.oneAria
    if (seen.size < 2) ctx.prompt(G.prompts[i ? 2 : 1])
    if (ctx.reduced) { render(1); finish() }
    else { render(0); loop.start() }
  }
  function finish() {
    running = false
    root.classList.remove('is-running')
    const previous = seen.size
    seen.add(mode)
    status.textContent = G.done
    ctx.chime('soft')
    if (previous < 2 && seen.size === 2) ctx.insight(G.insight, G.detail)
  }
}
