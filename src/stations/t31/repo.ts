import raw from '../../content/tram-31.json'
import { fill, h, s } from '../../core/dom'
import type { Fact } from '../../core/content'
import { grass, paperLantern, pine, steppingStones } from '../../ui/part2/paint'
import type { SceneCtx } from '../types'
import { blob, cardSheet, curve, ground, live, night, plank, rng, stroke, type Pt } from './kit'
import './repo.css'

const K = raw.scenes.repo
type Repo = (typeof K.repos)[number]
const f1 = (n: number) => (Math.round(n * 10) / 10).toString()

/** Several short brushed lines [x0, y0, x1, y1] as one path. */
const lines = (ls: number[][], w: number) => ls.map(([a, b, c, d]) => stroke([[a, b], [c, d]], w, 0.15, 0.15, 0.4)).join('')

/** A shōji panel (x, y, w, h): paper (lit or dark) behind a brushed lattice. */
function shoji(x: number, y: number, w: number, hh: number, lit: boolean, cls = '') {
  const ls: number[][] = []
  for (let k = 1; k < 3; k++) ls.push([x + (w * k) / 3, y + 1, x + (w * k) / 3, y + hh - 1])
  for (let k = 1; k < 4; k++) ls.push([x + 1, y + (hh * k) / 4, x + w - 1, y + (hh * k) / 4])
  return s('g', { class: cls },
    s('rect', { class: lit ? 't31r-paper lit' : 't31r-paper', x: f1(x), y: f1(y), width: f1(w), height: f1(hh) }),
    s('path', { class: 'g11-wash t31r-lattice', d: lines(ls, 0.9) }),
    s('path', { class: 'g11-wash t31r-jamb', d: lines([[x, y, x + w, y], [x, y + hh, x + w, y + hh], [x, y, x, y + hh], [x + w, y, x + w, y + hh]], 1.8) }))
}

/** A cobweb anchored in a corner (x, y) opening toward (dx, dy). */
function web(x: number, y: number, dx: number, dy: number, R: number) {
  let d = ''
  const spokes = 5
  for (let i = 0; i < spokes; i++) {
    const a = (i / (spokes - 1)) * (Math.PI / 2)
    d += `M${f1(x)} ${f1(y)}L${f1(x + dx * Math.cos(a) * R)} ${f1(y + dy * Math.sin(a) * R)}`
  }
  for (const k of [0.35, 0.6, 0.85]) {
    const pts = Array.from({ length: spokes }, (_, i) => { const a = (i / (spokes - 1)) * (Math.PI / 2); return [x + dx * Math.cos(a) * R * k, y + dy * Math.sin(a) * R * k] as Pt })
    d += `M${pts.map(([px, py]) => `${f1(px)} ${f1(py)}`).join('L')}`
  }
  return s('path', { class: 't31r-web', d })
}

/** A soft highlight ring over an architectural part when its GitHub signal chip is inspected. */
const spot = (part: string, cx: number, cy: number, rx: number, ry: number) =>
  s('ellipse', { class: 't31r-spot', 'data-part': part, cx: f1(cx), cy: f1(cy), rx: f1(rx), ry: f1(ry) })

/**
 * A wooden house on the stone path under the moon (viewBox 0 0 220 182). The cared-for one: lamps lit, porch swept, a
 * board of repairs, a straight name board, a vermilion license seal. The copy, same shape: door shut, cobwebs, leaves,
 * its name board carved askew and its seal plate empty.
 */
function houseArt(trust: boolean, seed: number): SVGSVGElement {
  const r = rng(seed)
  const roof = `M8 92Q20 96 34 92Q74 70 110 40Q146 70 186 92Q200 96 212 92Q212 100 200 104Q160 98 110 66Q60 98 20 104Q8 100 8 92Z`
  let tiles = ''
  for (let x = 30; x <= 190; x += 8) {
    const t = Math.abs(x - 110) / 80
    const y = 42 + t * 48
    tiles += stroke([[x, y + 2], [x + (x - 110) * 0.08, y + 14 - t * 4]], 1.2, 0.2, 0.3, 0.3)
  }
  let planks = ''
  for (let x = 48; x < 176; x += 7 + r() * 2) if (x < 88 || x > 132) planks += stroke([[x, 92], [x + 0.4, 138]], 0.8, 0.1, 0.1, 0.3)
  const posts = lines([[44, 88, 44, 142], [90, 88, 90, 140], [130, 88, 130, 140], [176, 88, 176, 142]], 3.6)
  const beam = stroke([[38, 90], [110, 89], [182, 90]], 3.4, 0.05, 0.05, 0.5)
  const name = s('g', { transform: trust ? '' : 'rotate(-6 110 80)' },
    s('rect', { class: 't31r-board', x: 96, y: 74.5, width: 28, height: 10, rx: 1.2 }),
    s('path', { class: 'g11-wash t31r-carve', d: lines(trust ? [[100, 79.5, 107, 79.5], [109, 79.5, 120, 79.5]] : [[100, 79.5, 107, 79.5], [109, 79.5, 113.5, 80.7], [114, 78.2, 120, 79.4]], 1.2) }))
  const sealPlaque = trust
    ? s('g', { class: 't31r-license' },
      s('rect', { class: 't31r-seal-board', x: 54, y: 125, width: 22, height: 11, rx: 1.2 }),
      s('circle', { class: 't31r-seal-stamp', cx: 61, cy: 130.5, r: 3 }),
      s('path', { class: 'g11-wash t31r-carve', d: lines([[66, 129, 73, 129], [66, 132, 72, 132]], 0.9) }))
    : s('g', { class: 't31r-license empty' },
      s('rect', { class: 't31r-seal-missing', x: 54, y: 125, width: 22, height: 11, rx: 1.2 }),
      s('circle', { class: 't31r-nail', cx: 57, cy: 127.5, r: 0.9 }),
      s('circle', { class: 't31r-nail', cx: 73, cy: 127.5, r: 0.9 }))
  const g = s('svg', { class: `t31r-art${trust ? ' on' : ''}`, viewBox: '0 0 220 182', 'aria-hidden': 'true' },
    // soft shore bank & lakeside reflection glints beneath the stone path
    s('path', { class: 't31r-bank', d: 'M0 148Q24 140 48 143T102 145T153 140Q191 140 220 147L220 172Q166 164 117 169T0 172Z' }),
    trust
      ? s('g', { class: 't31r-water-refl on' },
        s('ellipse', { cx: 112, cy: 173, rx: 32, ry: 4.5 }),
        s('ellipse', { cx: 186, cy: 171, rx: 16, ry: 3 }),
        s('path', { d: 'M86 176h52M96 180h32M174 175h22' }))
      : s('g', { class: 't31r-water-refl' },
        s('ellipse', { cx: 112, cy: 173, rx: 28, ry: 3.5 }),
        s('path', { d: 'M90 176h42M100 180h22' })),
    pine(31, 141, 44, seed + 15, -1),
    ground(112, 152, 104, 12, seed + 1, 0.24),
    // The shaded gable and its stone sill set the facade forward of the hill.
    s('path', { class: 't31r-gable', d: 'M176 88L191 80L191 132L176 141ZM176 141L191 132L194 136L177 146Z' }),
    s('path', { class: 't31r-eave', d: 'M108 40L124 34Q164 67 207 83L215 81L212 92Q167 84 108 40Z' }),
    // the wall: plaster between dark posts, plank cladding below the window line
    s('rect', { class: 't31r-wall', x: 44, y: 88, width: 132, height: 52 }),
    s('path', { class: 'g11-wash t31r-plank', d: planks }),
    shoji(52, 98, 30, 24, trust, 't31r-win'),
    sealPlaque,
    // the door: lit and drawn half open, or shut dark
    trust
      ? s('g', null, s('rect', { class: 't31r-inside', x: 92, y: 94, width: 36, height: 46 }), shoji(92, 94, 18, 46, true), s('ellipse', { class: 't31r-spill', cx: 112, cy: 146, rx: 28, ry: 6 }))
      : s('g', null, s('rect', { class: 't31r-shut', x: 92, y: 94, width: 36, height: 46 }), s('path', { class: 'g11-wash t31r-lattice', d: lines([[110, 95, 110, 139], [93, 106, 127, 106], [93, 118, 127, 118], [93, 130, 127, 130]], 1) })),
    trust
      ? s('g', null, // the board of repairs, pinned papers
        s('rect', { class: 't31r-board', x: 138, y: 96, width: 30, height: 26, rx: 1 }),
        s('path', { class: 't31r-note', d: `M141 99h11v9h-11ZM154 99h11v13h-11ZM141 110h11v9h-11Z` }),
        s('path', { class: 'g11-wash t31r-carve', d: lines([[142.5, 102, 150, 102], [142.5, 105, 149, 105], [155.5, 102, 163, 102], [155.5, 105, 162, 105], [155.5, 108, 163, 108], [142.5, 113, 150, 113], [142.5, 116, 148, 116]], 0.8) }))
      : shoji(140, 98, 28, 24, false, 't31r-win'),
    s('path', { class: 'g11-wash t31r-post', d: posts + beam }),
    name,
    // the roof
    s('path', { class: 't31r-roof', d: roof, filter: 'url(#ink-wash)' }),
    s('path', { class: 't31r-tiles', d: tiles }),
    s('path', { class: 'g11-wash t31r-ridge', d: stroke(curve([8, 92], [74, 72], [110, 39], 12).concat(curve([110, 39], [146, 72], [212, 92], 12).slice(1)), 3, 0.05, 0.05, 0.4) + stroke([[20, 104], [60, 97], [110, 66], [160, 97], [200, 104]], 2, 0.08, 0.08, 0.4) }),
    s('path', { class: 'g11-moonlit', d: stroke(curve([12, 91], [70, 71], [108, 41], 10), 1.6, 0.2, 0.3, 0.2) }),
    // the porch on stone footings, the step stones up to it
    plank(34, 140, 152, 6, seed + 2),
    s('path', { class: 't31r-foot', d: blob(48, 150, 7, 3.6, seed + 3, 0.2, 10) + blob(110, 150.5, 8, 3.6, seed + 4, 0.2, 10) + blob(172, 150, 7, 3.6, seed + 5, 0.2, 10), fill: 'url(#p2-rock)' }),
    steppingStones([112, 156], [104, 168], 2, 14, seed + 6))
  if (trust) {
    // lit lantern under the eave, a broom by the door
    g.append(
      paperLantern(190, 104, 6.8, seed + 7, 5),
      s('path', { class: 'g11-wash t31r-broom', d: stroke([[86, 104], [80, 139]], 1.4, 0.1, 0.1, 0.4) + lines([[80, 132, 76, 141], [80, 132, 79, 141.5], [81, 132, 82, 141], [81, 132, 85, 140.5]], 1) }))
  } else {
    // moss on roof eaves, cobwebs, a cold lantern, leaves on the porch, weeds round the footings
    let leaves = ''
    for (let i = 0; i < 11; i++) {
      const x = 40 + r() * 140, y = 141 + r() * 3.2
      leaves += blob(x, y, 2 + r() * 1.5, 0.9 + r() * 0.6, seed + 20 + i, 0.3, 8)
    }
    g.append(
      s('path', { class: 't31r-moss', d: blob(56, 84, 12, 3.4, seed + 31, 0.25, 10) + blob(166, 86, 10, 3, seed + 32, 0.25, 10) }),
      web(45, 92, 1, 1, 17),
      web(175, 92, -1, 1, 13),
      web(129, 95, -1, 1, 10),
      s('g', { class: 't31r-cold' }, paperLantern(190, 104, 6.8, seed + 7, 5)),
      s('path', { class: 't31r-leaf', d: leaves }),
      grass(46, 152, 19, seed + 8), grass(116, 153, 17, seed + 9), grass(170, 152, 21, seed + 10))
  }
  // Interactive architectural spotlight rings matching the 6 GitHub signals
  g.append(
    spot('readme', 153, 109, 22, 18),
    spot('stars', 190, 111, 16, 18),
    spot('forks', 109, 160, 26, 12),
    spot('issues', 106, 122, 32, 24),
    spot('releases', 110, 79, 22, 11),
    spot('license', 65, 130.5, 18, 10))
  return g
}

/** two look-alike houses: read six signals side by side, then choose the one to trust. */
export function repoScene(ctx: SceneCtx) {
  const say = live('g11-say t31r-say')
  const panel = live('t31r-panel')
  let picked = false
  const houses = K.repos.map((r) => {
    const val = h('p', { class: 't31r-val' })
    const pick = h('button', { class: 'g11-pill t31r-pick', type: 'button', 'aria-label': fill(K.pickAria, { name: r.name }), onClick: () => choose(r, el) }, K.pick)
    // both houses are built from the same seed: only their care differs
    const el = h('div', { class: 't31r-house' }, houseArt(r.trust, 3170), h('p', { class: 't31r-name' }, r.name), val, pick)
    return { r, el, val, pick }
  })
  const count = h('p', { class: 't31r-count' }, fill(K.count, { n: 0, total: K.signals.length }))
  const chips = K.signals.map((sg) => h('button', { class: 'g11-pill t31r-chip', type: 'button', 'aria-pressed': 'false', 'aria-label': fill(K.signalAria, { label: sg.label }), onClick: () => show(sg.id) }, sg.label))
  const root = h('div', { class: 'g11 t31r', role: 'group', 'aria-label': K.aria },
    night({ water: 390, low: false }),
    h('p', { class: 'visually-hidden' }, K.art),
    h('p', { class: 'g11-mock t31r-mock' }, K.mock),
    h('div', { class: 't31r-row' }, ...houses.map((x) => x.el)),
    h('div', { class: 't31r-chips' }, ...chips),
    count, panel, say)
  ctx.art.append(root)
  const sheet = cardSheet(root, K.takeaway, ctx.onCleanup)

  const read = new Set<string>() // the choice waits until two signals have been compared
  function show(id: string) {
    const sg = K.signals.find((x) => x.id === id)!
    read.add(id)
    root.dataset.sig = id
    count.textContent = fill(K.count, { n: read.size, total: K.signals.length })
    if (read.size === 2 && !root.classList.contains('t31r-ready')) {
      root.classList.add('t31r-ready')
      ctx.prompt(K.pickPrompt)
    }
    chips.forEach((c, k) => {
      c.setAttribute('aria-pressed', String(K.signals[k].id === id))
      c.classList.toggle('read', read.has(K.signals[k].id))
    })
    for (const x of houses) x.val.textContent = (x.r.values as Record<string, string>)[id]
    panel.say(h('p', null, h('strong', null, sg.label), ' — ', sg.what), h('p', { class: 'visually-hidden' }, houses.map((x) => `${x.r.name}: ${(x.r.values as Record<string, string>)[id]}`).join('. ')))
    ctx.chime('tap')
  }

  function choose(r: Repo, el: HTMLElement) {
    if (read.size < 2) return ctx.prompt(K.readFirst, 'wrong')
    for (const x of houses) x.el.classList.toggle('picked', x.el === el)
    say.say(r.trust ? K.right : h('span', { class: 'bad' }, K.wrong))
    ctx.chime(r.trust ? 'ok' : 'low')
    root.classList.add('judged')
    if (!r.trust || picked) return
    picked = true
    ctx.insight(K.insight as Fact, K.detail as Fact)
    sheet.show()
  }
  ctx.prompt(K.prompt)
  return () => root.remove()
}
