import { fill, h, s } from '../../core/dom'
import type { SceneCtx } from '../types'
import { backdrop, worker } from '../../ui/part3/art'
import { asDetail, asFact, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { clayPot, flame, hearth, pole, strings, timeSun, vent } from './art'
import { FIRE, T, VENT } from './content'

const P = T.pots
/** the long stove; the three pots on it; the rack whose slips name each pot's job */
const POT_X = [430, 600, 770], TOP = 500, HH = 58, RACK = 300, SLIP = 348
/** the fires each pot cooks well on: below it comes out raw, above it burnt */
const GOOD: [number, number][] = [[0, 1], [1, 2], [3, 4]]
/** how long each fire takes, and how far the sun climbs meanwhile (share of its climb) */
const WAIT = [700, 1000, 1500, 2200, 3100], CLIMB = [0.12, 0.24, 0.42, 0.68, 1]

/** Three pots on the stove: give each its fire with the vent; the easy one burns on a big fire, the hard one stays raw on a small one. */
export function potsScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const sun = timeSun()
  const wk = worker()
  const pots = POT_X.map(() => clayPot())
  const fires = POT_X.map((x) => flame(x, TOP + HH - 3))
  // a bamboo rack behind the stove, a slip of paper on a string over each pot
  const rack = s('g', { class: 'p3-rack' }, pole([352, 476], [350, RACK - 10], 7), pole([848, 476], [850, RACK - 10], 7), pole([330, RACK], [870, RACK - 3], 6), strings(POT_X, RACK + 2, 22))
  const st = stage(ctx, {
    cls: 'p3-pots-scene', band: [330, 900], aria: P.aria,
    art: [backdrop({ sun: null, fence: [[-400, 300], [900, 1600]] }), sun.g, rack, wk, hearth(340, 860, TOP, HH, POT_X), ...fires.map((f) => f.g), ...pots],
  })
  pots.forEach((p, i) => placeAt(p, POT_X[i], TOP))
  placeAt(wk, 846, TOP - 2, 1.05)
  const v = voice(st)

  let sel = 0, busy = false, done = false
  const fireOf = [1, 1, 1], ok = [false, false, false]
  const cooked = () => ok.filter(Boolean).length
  // the sun rises from the hills on a wide screen; on a phone it climbs the sky above the rack
  let sunAt = (c: number, ms?: number) => sun.to(1010, 440 - 150 * c, ms)
  st.onFit((tall) => {
    sunAt = (c, ms) => (tall ? sun.to(600, 250 - 150 * c, ms) : sun.to(1010, 440 - 150 * c, ms))
    sunAt(0, 0)
  })

  const hints = P.pots.map(() => h('span'))
  const slips = P.pots.map((p, i) => {
    const b = h('button', { type: 'button', class: 'p3-inked p3-spot p3-potslip', 'aria-pressed': String(i === sel), onClick: () => pick(i) }, h('b', null, p.t), hints[i])
    st.put(b, POT_X[i], SLIP)
    return b
  })
  const vt = vent(FIRE, VENT, {
    go: P.cook,
    input: (n) => {
      fireOf[sel] = n
      fires[sel].set(n)
    },
    release: () => cook(),
  })
  st.put(vt.el, 600, 600)

  function pick(i: number) {
    if (busy) return
    sel = i
    slips.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)))
    fires.forEach((f, k) => f.off(k !== i))
    vt.set(fireOf[i])
    fires[i].set(fireOf[i])
    v.task(P.pots[i].t, fill(P.count, { n: cooked() }))
    ctx.prompt(ok[i] ? P.promptPick : P.prompt)
  }
  function cook() {
    if (busy || done) return
    const i = sel, n = vt.value
    if (ok[i]) return void v.say(P.pots[i].ok, 'wk', 'yes')
    busy = true
    pots[i].classList.remove('is-raw', 'is-burnt')
    pots[i].classList.add('is-cooking')
    fires[i].lit(true)
    const ms = ctx.reduced ? 150 : WAIT[n]
    sunAt(CLIMB[n], ms)
    v.say(P.cooking, 'wk')
    ctx.chime('tap')
    later(() => {
      busy = false
      pots[i].classList.remove('is-cooking')
      fires[i].lit(false)
      const [lo, hi] = GOOD[i]
      const r = n < lo ? 'raw' : n > hi ? 'burnt' : 'ok'
      // a spoilt pot lifts its own lid: change the fire and cook it again
      pots[i].classList.add(`is-${r}`)
      v.say(P.pots[i][r], 'wk', r === 'ok' ? 'yes' : 'no')
      if (r !== 'ok') {
        ctx.chime('low')
        return void ctx.prompt(P.promptAgain, 'wrong')
      }
      ok[i] = true
      hints[i].textContent = fill(P.cooked, { fire: FIRE[n] })
      v.kicker(fill(P.count, { n: cooked() }))
      ctx.chime('ok')
      if (ok.every(Boolean)) {
        done = true
        v.say(P.done, 'mai', 'yes')
        return void ctx.insight(asFact(P.insight), asDetail(P.detail))
      }
      later(() => pick(ok.indexOf(false)), ctx.reduced ? 0 : 1400)
    }, ms)
  }

  v.say(P.open, 'mai')
  pick(0)
}
