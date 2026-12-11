import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, gatePosts, GY, mai, notebook, shelf, tone, wash, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, inked, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const S = T.sort
const GATE: [number, number] = [340, 450]
const BOOK: Pt = [452, 352]
const SHELF = 700, FIRE = 884
/** where a sheet goes: into the notebook, onto a shelf box, into the coals */
const INTO: Pt[] = [[BOOK[0] + 20, BOOK[1] + 26], [SHELF, 400], [FIRE, GY - 26]]
/** where Mai holds the sheet: over the fence on a wide screen, higher in the open sky on a phone (clear of the shelf) */
const HOLD = { wide: [600, 404] as Pt, tall: [600, 290] as Pt }
const WIND: Pt = [150, 300]
/** Mai stands in the middle, holding up whatever the wind brings */
const MAI_AT: Pt = [600, 612]
const WORKER = { wide: [980, 612] as Pt, tall: [950, 720] as Pt }
/** names under each place; on a phone the shelf's drops a row so the three never touch */
const NAME: Pt[] = [[(GATE[0] + GATE[1]) / 2, 500], [SHELF, 500], [FIRE, 500]]
const NAME_TALL: Pt[] = [[GATE[0] + 70, 500], [SHELF + 40, 584], [FIRE - 40, 500]]

/** A small clay brazier with live coals; it flares when a sheet goes in. */
function brazier() {
  const x = FIRE, y = GY
  const flame = s('g', { class: 'p3-flame' },
    s('path', { class: 'p3-flame-body', d: `M${x - 14} ${y - 34}Q${x - 18} ${y - 58} ${x - 4} ${y - 74}Q${x - 6} ${y - 56} ${x + 4} ${y - 50}Q${x + 6} ${y - 66} ${x + 14} ${y - 70}Q${x + 20} ${y - 50} ${x + 12} ${y - 34}Z` }))
  return {
    flame,
    g: s('g', { class: 'p3-brazier' },
      s('ellipse', { class: 'p3-shadow', cx: x + 6, cy: y + 3, rx: 44, ry: 5 }),
      flame,
      wash(tone(`M${x - 38} ${y - 36}Q${x - 40} ${y - 4} ${x - 22} ${y}H${x + 22}Q${x + 40} ${y - 4} ${x + 38} ${y - 36}Z`, 'k', 0.45)),
      s('ellipse', { class: 'p3-coals', cx: x, cy: y - 36, rx: 36, ry: 6 }),
      ...[-18, -6, 7, 19].map((d, k) => s('circle', { class: 'p3-coal-dot', cx: x + d, cy: y - 37 + (k % 2), r: 2.4 })),
      tone(brushD([[x - 39, y - 36], [x + 39, y - 37]], 2.6, 0.05, 0.1, 0.5, 0.05) + brushD([[x - 38, y - 34], [x - 24, y - 2]], 2, 0.05, 0.2, 0.4, 0.05), 'k', 0.85)),
  }
}

/**
 * The morning wind brings nine sheets, one at a time. Each goes in the notebook the worker reads every morning,
 * on the shelf to be opened when needed, or into the coals.
 */
export function sortScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker(), mi = mai()
  const book = notebook(...BOOK, 40, true)
  const case_ = shelf(SHELF, 2, 2, 62, 46)
  const rolls = s('g', { class: 'p3-rolls' })
  const fire = brazier()
  const st = stage(ctx, {
    cls: 'p3-sort-scene', band: [310, 1000], aria: S.aria,
    art: [backdrop({ fence: [[-400, GATE[0] - 20], [GATE[1] + 20, 1600]], maple: true }), gatePosts(...GATE), book, case_.g, rolls, fire.g, mi, wk],
  })
  const v = voice(st)
  const names = S.places.map((p) => inked(p.name, p.hint, 'p3-place'))
  st.onFit((tall) => {
    names.forEach((n, i) => st.put(n, ...(tall ? NAME_TALL : NAME)[i]))
    placeAt(wk, ...(tall ? WORKER.tall : WORKER.wide), 1.2)
    placeAt(mi, ...MAI_AT, 1.25)
  })
  const slip = h('p', { class: 'p3-slip' })
  const art = [book, case_.g, fire.g]
  let cur = -1, busy = true, shelved = 0, held = false, hold = HOLD.wide
  const at = (p: Pt, fly: boolean) => {
    slip.classList.toggle('is-fly', fly && !ctx.reduced)
    st.put(slip, ...p)
  }
  const raise = () => {
    held = true
    at(hold, true)
  }
  st.onFit((tall) => {
    hold = tall ? HOLD.tall : HOLD.wide
    if (held) at(hold, false)
  })
  const verbs = S.verbs.map((t, i) => act(t, () => send(i)))

  function next() {
    cur++
    v.kicker(fill(S.count, { n: cur + 1, total: S.cards.length }))
    slip.textContent = S.cards[cur].t
    slip.className = 'p3-slip is-wind'
    at(WIND, false)
    void slip.offsetWidth
    slip.classList.remove('is-wind')
    raise()
    later(() => (busy = false), ctx.reduced ? 0 : 480)
  }

  function send(to: number) {
    if (busy) return
    busy = true
    const c = S.cards[cur]
    ctx.chime('tap')
    held = false
    at(INTO[to], true)
    const t = ctx.reduced ? 0 : 520
    if (to !== c.a) {
      later(() => {
        slip.classList.add('is-bump')
        v.say(`${S.wrong} ${c.why}`, 'wk', 'no')
        ctx.chime('low')
        ctx.prompt(S.prompt, 'wrong')
      }, t)
      later(() => {
        slip.classList.remove('is-bump')
        raise()
        busy = false
      }, t + (ctx.reduced ? 0 : 480))
      return
    }
    later(() => {
      slip.classList.add(to === 2 ? 'is-ash' : 'is-in')
      if (to === 1) {
        // a rolled document on the next free shelf box
        const [bx, by] = case_.spots[shelved++ % case_.spots.length]
        rolls.append(s('rect', { class: 'p3-in-paper', x: bx - 20, y: by + 2, width: 40, height: 9, rx: 4.5 }))
      }
      if (to === 2) {
        fire.g.classList.remove('is-flare')
        void fire.g.getBoundingClientRect()
        fire.g.classList.add('is-flare')
      }
      art[to].classList.remove('is-catch')
      void art[to].getBoundingClientRect()
      art[to].classList.add('is-catch')
      v.say(c.why, 'wk', 'yes')
      ctx.chime('ok')
      if (cur < S.cards.length - 1) return later(next, ctx.reduced ? 0 : 700)
      slip.hidden = true
      v.acts()
      v.kicker('')
      v.say(S.done, 'wk', 'yes')
      st.root.classList.add('is-done')
      ctx.prompt(S.prompt, 'ok')
      ctx.insight(asFact(S.insight), asDetail(S.detail))
    }, t)
  }

  v.say(S.open, 'wk')
  ctx.prompt(S.prompt)
  // the three verbs stay put while the sheets come and go, so a keyboard keeps its place
  v.acts(...verbs)
  next()
}
