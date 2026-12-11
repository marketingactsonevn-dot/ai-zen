import type { SceneCtx } from '../types'
import { backdrop } from '../../ui/part3/art'
import { act, asDetail, asFact, moveTo, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { clayPot, flame, hearth, timeSun, vent } from './art'
import { FIRE, T, VENT } from './content'

const G = T.stages
/** three stoves in a row (think · do · check); the pot rides over them left to right */
const SX = [420, 600, 780], TOP = 488, HH = 52
/** how long each fire takes per stage; doing is the longest stage of the job */
const WAIT = [1, 1.5, 2.5, 4, 6], WEIGHT = [1, 3, 1]
/** one very high fire all morning, for the pale sun */
const ALL_HIGH = WEIGHT.reduce((a, w) => a + WAIT[3] * w, 0)
const SUN_X = 900, SUN_Y = 446

/** Fire by stage: one fire per stove; the pot rides over all three while the sun climbs; then the pale sun shows one very high fire all morning. */
export function stagesScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const sun = timeSun(), ghost = timeSun(true)
  const pot = clayPot()
  const fires = SX.map((x) => flame(x, TOP + HH - 3))
  const st = stage(ctx, {
    cls: 'p3-stages-scene', band: [340, 900], aria: G.aria,
    art: [backdrop({ sun: null, fence: [[-400, 320], [880, 1600]] }), ghost.g, sun.g, ...SX.map((x) => hearth(x - 70, x + 70, TOP, HH, [x])), ...fires.map((f) => f.g), pot],
  })
  placeAt(pot, SX[0], TOP)
  const v = voice(st)
  const climb = (total: number) => SUN_Y - 130 * Math.min(total / ALL_HIGH, 1.25)
  // on a phone the right edge is at x 900: bring the suns in so they show whole
  let sunX = SUN_X, sunY = SUN_Y, ghostY = SUN_Y
  const sunTo = (y: number, ms: number) => sun.to(sunX, (sunY = y), ms)
  const ghostTo = (y: number, ms: number) => ghost.to(sunX, (ghostY = y), ms)
  st.onFit((tall) => {
    sunX = tall ? 862 : SUN_X
    sunTo(sunY, 0)
    ghostTo(ghostY, 0)
  })
  sunTo(SUN_Y, 0)
  ghostTo(SUN_Y, 0)

  const fire = [1, 1, 1]
  let walking = false, good = false, done = false
  G.stoves.forEach((sv, i) => {
    const vt = vent(FIRE, sv.name, {
      input: (n) => {
        fire[i] = n
        fires[i].set(n)
      },
      release: () => go(),
    })
    vt.input.setAttribute('aria-label', `${VENT} · ${sv.name}, ${sv.hint}`)
    vt.el.classList.add('is-small')
    vt.set(1)
    fires[i].set(1)
    st.put(vt.el, SX[i], 586)
  })
  const goBtn = act(G.go, () => go())
  const cmpBtn = act(G.compare, () => compare())
  const onKey = (e: KeyboardEvent) => {
    if ((e.key === 's' || e.key === 'S') && !e.metaKey && !e.ctrlKey && !(e.target as Element).closest?.('textarea, input:not([type=range])')) compare()
  }
  addEventListener('keydown', onKey)
  ctx.onCleanup(() => removeEventListener('keydown', onKey))

  function go() {
    if (walking) return
    walking = true
    good = false
    v.acts(goBtn)
    ghost.g.classList.remove('is-shown')
    pot.classList.remove('is-ok', 'is-raw')
    placeAt(pot, SX[0], TOP)
    sunTo(SUN_Y, 0)
    const [t, d, c] = fire
    const total = WEIGHT.reduce((a, w, k) => a + WAIT[fire[k]] * w, 0)
    const legs = WEIGHT.map((w, k) => (ctx.reduced ? 80 : 300 + WAIT[fire[k]] * w * 130))
    const all = legs.reduce((a, b) => a + b, 0)
    sunTo(climb(total), ctx.reduced ? 0 : all)
    pot.classList.add('is-cooking')
    let at = 0
    legs.forEach((ms, k) => {
      later(() => {
        fires.forEach((f, j) => f.lit(j === k))
        if (k) moveTo(pot, SX[k], TOP)
      }, at)
      at += ms
    })
    later(() => {
      walking = false
      fires.forEach((f) => f.lit(false))
      pot.classList.remove('is-cooking')
      const why = t < 2 ? 'planLow' : c < 2 ? 'checkLow' : d < 1 ? 'doLow' : d > 2 ? 'doHigh' : 'ok'
      const tasty = why === 'ok' || why === 'doHigh'
      pot.classList.add(tasty ? 'is-ok' : 'is-raw')
      v.say(G.why[why], 'wk', why === 'ok' ? 'yes' : 'no')
      ctx.chime(why === 'ok' ? 'ok' : 'low')
      if (why !== 'ok') return void ctx.prompt(G.prompt, 'wrong')
      good = true
      v.acts(goBtn, cmpBtn)
      ctx.prompt(G.promptCompare)
    }, at)
  }
  function compare() {
    if (!good || walking) return
    ghost.g.classList.add('is-shown')
    ghostTo(climb(ALL_HIGH), ctx.reduced ? 0 : 900)
    v.say(G.compareSay, 'mai', 'yes')
    ctx.chime('soft')
    if (done) return
    done = true
    later(() => ctx.insight(asFact(G.insight), asDetail(G.detail)), ctx.reduced ? 0 : 1000)
  }

  v.task(G.task)
  v.acts(goBtn)
  ctx.prompt(G.prompt)
}
