import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, shop, tone } from '../../ui/part3/art'
import { asDetail, asFact, grab, placeAt, spot, stage, timers, voice } from '../../ui/part3/kit'
import { hand, mat, riceJar } from './art'
import { CREW, T } from './content'

const J = T.jar
/** the three mats in the yard, smallest worker on the left; the basket waits on the porch, the jar at its other end */
const MAT_X = [470, 620, 770], MAT_Y = 540
const JAR: Pt = [352, 524]
/** where the basket waits: on the sand right of the mats, or on a phone in front of them */
const HOME = (tall: boolean): Pt => (tall ? [600, 692] : [918, 530])
/** what one sorting costs, as a share of the jar: the master forty times the apprentice, twice the craftsman */
const COST = [0.01, 0.2, 0.4]

/** A basket of messages drawn small, for the button that is the basket. */
const basketArt = () => s('svg', { class: 'p3-mailbasket-art', viewBox: '-44 -46 88 54', 'aria-hidden': 'true' },
  ...[[-20, -30, -8], [-6, -36, 4], [8, -32, 10], [20, -28, -6]].map(([x, y, r]) => s('rect', { class: 'p3-in-paper', x, y, width: 16, height: 20, rx: 1, transform: `rotate(${r} ${x + 8} ${y + 10})` })),
  tone('M-34 -18L-26 4H26L34 -18Z', 'k', 0.42),
  tone(brushD([[-36, -18], [36, -18]], 2.6, 0.05, 0.05, 0.5, 0) + brushD([[-31, -10], [31, -10]], 0.8, 0.1, 0.1, 0.5, 0) + brushD([[-29, -3], [29, -3]], 0.8, 0.1, 0.1, 0.5, 0) + brushD([[-34, -18], [-26, 4]], 1.8, 0.05, 0.2, 0.4, 0) + brushD([[-26, 4], [26, 4]], 2, 0.05, 0.05, 0.5, 0), 'k', 0.8))

/** The opening: a basket of 200 messages, three workers on three mats. Any of them sorts it right; only the rice jar tells them apart. */
// the shop stands back across the yard (smaller), so its eave stays under the words in the sky even on a short screen
export function jarScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const jar = riceJar(...JAR)
  // on a phone the jar steps right, inside the narrow view
  const jarAt = s('g', null, jar.g)
  const crew = [0, 1, 2].map((i) => hand(i))
  const st = stage(ctx, {
    cls: 'p3-jar-scene', band: [320, 900], aria: J.aria,
    art: [backdrop({ fence: [[-400, 300], [900, 1600]] }), s('g', { transform: 'translate(600 526) scale(.8) translate(-600 -490)' }, shop(300, 600, false)), jarAt, ...MAT_X.map((x) => mat(x, MAT_Y)), ...crew],
  })
  crew.forEach((c, i) => placeAt(c, MAT_X[i], MAT_Y - 4))
  const v = voice(st)

  const label = h('b', null, J.basket), sorted = h('span', { hidden: true }, J.trays)
  const basket = h('button', { type: 'button', class: 'p3-mailbasket p3-keep', 'aria-label': `${J.basket}. ${J.prompt}` }, basketArt(), label, sorted)
  let home = HOME(false)
  st.put(basket, ...home)
  const jarName = h('p', { class: 'p3-inked p3-jar-name', 'aria-hidden': 'true' }, h('b', null, J.jar))
  const mats = CREW.map((c, i) => {
    const b = spot(c.name, c.hint, 'p3-matname')
    b.addEventListener('click', () => give(i))
    st.put(b, MAT_X[i], MAT_Y + 42)
    return b
  })

  let busy = false, done = false, level = 1
  st.onFit((t) => {
    const dx = t ? 44 : 0
    jarAt.setAttribute('transform', `translate(${dx} 0)`)
    // on a phone the jar's name tucks in under its left side, clear of the first mat's name
    st.put(jarName, JAR[0] + dx - (t ? 14 : 0), JAR[1] + (t ? -2 : 26))
    // on a tall screen the names sit closer under the mats, leaving room for the basket below them
    mats.forEach((m, i) => st.put(m, MAT_X[i], MAT_Y + (t ? 34 : 42)))
    home = HOME(t)
    if (!busy) st.put(basket, ...home)
  })
  const given = new Set<number>()
  function give(i: number) {
    if (busy) return void v.say(J.busy)
    busy = true
    ctx.clearInsight()
    mats.forEach((m) => m.setAttribute('aria-disabled', 'true'))
    st.put(basket, MAT_X[i] + 34, MAT_Y - 30)
    basket.classList.add('is-out')
    crew[i].classList.add('is-busy')
    ctx.chime('tap')
    later(() => {
      if (level < COST[i] + 0.04) (level = 1), jar.level(1)
      jar.mark()
      level -= COST[i]
      jar.level(level)
    }, ctx.reduced ? 0 : 700)
    later(() => {
      crew[i].classList.remove('is-busy')
      const again = given.has(i)
      given.add(i)
      sorted.hidden = false
      st.put(basket, ...home)
      // its words return once it is home, not while it crosses the mats' names
      later(() => busy || basket.classList.remove('is-out'), ctx.reduced ? 0 : 700)
      mats.forEach((m) => m.removeAttribute('aria-disabled'))
      busy = false
      v.kicker(fill(J.count, { n: Math.min(2, given.size) }))
      ctx.chime(i === 2 ? 'low' : 'ok')
      if (given.size >= 2 && !done) {
        done = true
        v.say(`${J.says[i]} ${J.done}`, 'wk', 'yes')
        return void ctx.insight(asFact(J.insight), asDetail(J.detail))
      }
      v.say(again || given.size > 1 ? `${J.says[i]} ${J.same}` : J.says[i], 'wk')
      if (!done) ctx.prompt(J.promptAgain, 'ok')
    }, ctx.reduced ? 300 : 1900)
  }

  // drag the basket onto a mat, or press a mat's name; pressing the basket points at the mats
  grab(st, basket, {
    lift: () => !busy,
    drop: ([x, y]) => {
      const i = MAT_X.findIndex((mx) => Math.abs(x - mx) < 70 && y > MAT_Y - 130 && y < MAT_Y + 60)
      if (i >= 0) return give(i)
      st.put(basket, ...home)
    },
    tap: () => {
      if (busy) return
      mats[0].focus({ preventScroll: true })
      ctx.prompt(J.prompt)
    },
  })

  v.kicker(fill(J.count, { n: 0 }))
  v.say(J.open, 'mai')
  ctx.prompt(J.prompt)
}
