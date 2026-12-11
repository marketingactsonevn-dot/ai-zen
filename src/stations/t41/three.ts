import { fill, h } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, board, gatePosts, mai, notebook, shed, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, inked, moveTo, placeAt, spot, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const R = T.three
const MAI: Pt = [470, 500], WK: Pt = [300, 562]
const GATE: [number, number] = [580, 700], HUT = 850
/** Mai's own notebook in her hand, the garden's on the gate post, the Video room's on its door */
const BOOK: Pt[] = [[480, 438], [692, 354], [HUT - 15, 414]]
const INTO: Pt[] = BOOK.map(([x, y], i): Pt => [x + [12, 20, 15][i], y + [16, 26, 20][i]])
/** the rule Mai holds up: above her head on a wide screen, in the open sky on a phone */
const HOLD = { wide: [380, 318] as Pt, tall: [560, 250] as Pt }
/** names under each notebook; on a phone they step into two rows */
const NAME: Pt[] = [[MAI[0], 534], [(GATE[0] + GATE[1]) / 2, 500], [HUT, 500]]
const NAME_TALL: Pt[] = [[MAI[0], 618], [(GATE[0] + GATE[1]) / 2, 474], [HUT - 40, 630]]

/**
 * Three notebooks: yours (it goes with you to every garden), the garden's (everyone reads it), one room's (read only
 * in there). Write each rule in the right one, then send the worker in and see which he reads where.
 */
export function threeScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker(), mi = mai()
  const books = [notebook(...BOOK[0], 24), notebook(...BOOK[1], 40, true), notebook(...BOOK[2], 30, true)]
  const st = stage(ctx, {
    cls: 'p3-three-scene', band: [260, 960], aria: R.aria,
    art: [backdrop({ fence: [[-400, GATE[0] - 20], [GATE[1] + 20, 1600]], maple: true }), gatePosts(...GATE),
      shed(HUT), board(HUT, 376, 96, 24), books[1], books[2], wk, mi, books[0]],
  })
  placeAt(mi, ...MAI, 1.1)
  placeAt(wk, ...WK, 1.2)
  const v = voice(st)
  const hut = inked('Video', '', 'on-board p3-hut-name')
  const places = R.places.map((p, i) => {
    const b = spot(p.name, p.hint, '', `${p.name}: ${p.hint}`)
    b.addEventListener('click', () => send(i))
    return b
  })
  const slip = h('p', { class: 'p3-slip' })
  const walk = act(R.walk, () => go())
  let cur = -1, busy = true, held = false, hold = HOLD.wide
  const at = (p: Pt, fly: boolean) => {
    slip.classList.toggle('is-fly', fly && !ctx.reduced)
    st.put(slip, ...p)
  }
  /** the rule goes up in Mai's hand (and stays there through a resize) */
  const raise = () => {
    held = true
    at(hold, true)
  }
  st.onFit((tall) => {
    hold = tall ? HOLD.tall : HOLD.wide
    if (held) at(hold, false)
    places.forEach((b, i) => st.put(b, ...(tall ? NAME_TALL : NAME)[i]))
    st.put(hut, HUT, 388)
  })

  const catchAt = (b: SVGElement) => {
    b.classList.remove('is-catch')
    void b.getBoundingClientRect()
    b.classList.add('is-catch')
  }

  // Mai holds up the next rule
  function next() {
    cur++
    v.kicker(fill(R.count, { n: cur + 1, total: R.cards.length }))
    slip.textContent = R.cards[cur].t
    slip.className = 'p3-slip is-wind'
    at(INTO[0], false)
    void slip.offsetWidth
    slip.classList.remove('is-wind')
    raise()
    later(() => (busy = false), ctx.reduced ? 0 : 480)
  }

  function send(to: number) {
    if (busy || cur >= R.cards.length) return
    busy = true
    const c = R.cards[cur]
    ctx.chime('tap')
    held = false
    at(INTO[to], true)
    const t = ctx.reduced ? 0 : 520
    if (to !== c.a) {
      // a private habit in the garden's notebook: the whole shop has to read it
      const why = c.a === 0 && to === 1 ? R.wrongTeam : `${R.wrong} ${c.why}`
      later(() => {
        slip.classList.add('is-bump')
        v.say(why, 'wk', 'no')
        ctx.chime('low')
        ctx.prompt(R.prompt, 'wrong')
      }, t)
      later(() => {
        slip.classList.remove('is-bump')
        raise()
        busy = false
      }, t + (ctx.reduced ? 0 : 480))
      return
    }
    later(() => {
      slip.classList.add('is-in')
      catchAt(books[to])
      v.say(c.why, 'wk', 'yes')
      ctx.chime('ok')
      if (cur < R.cards.length - 1) return later(next, ctx.reduced ? 0 : 650)
      slip.hidden = true
      v.kicker('')
      v.say(R.done, 'wk', 'yes')
      v.acts(walk)
      walk.focus({ preventScroll: true })
      ctx.prompt(R.walk, 'ok')
    }, t)
  }

  // the worker comes in (he stops beside each place, never on its name): at the gate he reads Mai's notebook and the garden's; in the Video room, that one too
  function go() {
    v.acts()
    const step = ctx.reduced ? 0 : 1300
    wk.classList.add('is-walk')
    moveTo(wk, GATE[1] + 46, 562, 1.2)
    later(() => {
      wk.classList.remove('is-walk')
      books[0].classList.add('is-read')
      books[1].classList.add('is-read')
      v.say(R.readGarden, 'wk')
      ctx.chime('soft')
    }, step)
    later(() => {
      wk.classList.add('is-walk')
      moveTo(wk, HUT + 88, 560, 1.15)
    }, step * 3)
    later(() => {
      wk.classList.remove('is-walk')
      books[2].classList.add('is-read')
      v.say(R.readVideo, 'wk', 'yes')
      ctx.chime('ok')
      st.root.classList.add('is-done')
      ctx.insight(asFact(R.insight), asDetail(R.detail))
    }, step * 4)
  }

  v.say(R.open, 'wk')
  ctx.prompt(R.prompt)
  next()
}
