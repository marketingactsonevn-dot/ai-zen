import { fill, h } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, tone, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { riceJar } from '../t43/art'
import { sandTray, stamp, SUN } from './art'
import { T } from './content'

const P = T.plan
// the tray stands in front of the yard line, so on a short wide screen its top clears a two-line voice
const TRAY: [number, number] = [384, 812], FOOT = 538
const WK: Pt = [338, 484], JAR: Pt = [880, 486], SEAL: Pt = [786, 508]
/** the recount step goes in before the report */
const ADD_AT = 4

/** The worker draws the plan in the sand: strike the wrong step, add the check, then stamp it; or let him start at once and pay for it. */
export function planScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const ms = (n: number) => (ctx.reduced ? 0 : n)
  const wk = worker()
  const stick = tone(brushD([[12, -30], [34, -4]], 1.6, 0.05, 0.2, 0.4, 0), 'k', 0.85)
  wk.querySelector('.p3-wk-body')!.append(stick)
  const tray = sandTray(TRAY[0], TRAY[1], FOOT)
  const seal = stamp(...SEAL)
  const jar = riceJar(...JAR)
  const st = stage(ctx, {
    cls: 'p3-plan-scene', band: [330, 900], aria: P.aria,
    art: [backdrop({ sun: SUN, fence: [[-400, 300], [940, 1600]] }), tray.g, seal, jar.g, wk],
  })
  placeAt(wk, ...WK, 1.05)
  const v = voice(st)

  const struck = P.steps.map(() => false)
  let added = false, busy = false, done = false
  const step = (text: string, i: number) => {
    const b = h('button', { type: 'button', class: 'p3-step', 'aria-pressed': 'false' }, h('span', null, text))
    b.addEventListener('click', () => toggle(i))
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return
      e.preventDefault()
      toggle(i)
    })
    return h('li', null, b)
  }
  const items = P.steps.map(step)
  const addLi = h('li', { class: 'p3-step-new' }, h('button', { type: 'button', class: 'p3-step', 'aria-pressed': 'false' }, h('span', null, P.add)))
  addLi.firstElementChild!.addEventListener('click', () => toggleAdd())
  const addBtn = h('button', { type: 'button', class: 'p3-inked p3-spot p3-addstep', onClick: () => toggleAdd() }, h('b', null, `+ ${P.addSpot}`))
  const list = h('ol', { class: 'p3-plan' }, ...items.slice(0, ADD_AT), addLi, ...items.slice(ADD_AT))
  const sheet = h('div', { class: 'p3-plan-box' }, list, addBtn)
  addLi.hidden = true

  // a phone has sky to spare: the tray grows upward so the list keeps its size
  let top = 346
  st.onFit((tall) => {
    top = tall ? 214 : 346
    tray.fit(top)
    st.put(sheet, (TRAY[0] + TRAY[1]) / 2, top + 10)
  })

  function toggle(i: number) {
    if (busy || done) return
    struck[i] = !struck[i]
    items[i].firstElementChild!.setAttribute('aria-pressed', String(struck[i]))
    items[i].firstElementChild!.setAttribute('aria-label', `${P.steps[i]} · ${struck[i] ? P.unstrike : P.strike}`)
    ctx.chime('tap')
  }
  function toggleAdd() {
    if (busy || done) return
    added = !added
    addLi.hidden = !added
    addBtn.hidden = added
    ctx.chime('tap')
    if (!added) addBtn.focus()
  }

  /** what is still wrong with the plan, in Mai's words; '' when it is ready to stamp */
  function fault() {
    const kept = struck.findIndex((x, i) => x && i !== P.bad)
    if (kept >= 0) return fill(P.needKeep, { step: P.steps[kept] })
    if (!struck[P.bad]) return P.needBad
    if (!added) return P.needCount
    return ''
  }

  function approve() {
    if (busy || done) return
    const why = fault()
    if (why) {
      v.say(why, 'mai', 'no')
      ctx.chime('low')
      return void ctx.prompt(P.promptAgain, 'wrong')
    }
    busy = true
    seal.classList.add('is-on')
    jar.level(1)
    ctx.chime('ok')
    v.say(P.working, 'wk')
    later(() => jar.level(0.82), ms(500))
    later(() => {
      done = true
      busy = false
      v.say(P.approved, 'wk', 'yes')
      v.acts()
      ctx.insight(asFact(P.insight), asDetail(P.detail))
    }, ms(1300))
  }

  /** Start without a plan: the copy lands in Originals, cleanup and two redos; the rice drops three times as far. */
  function skip() {
    if (busy || done) return
    busy = true
    jar.level(1)
    v.say(P.working, 'wk')
    ctx.chime('tap')
    const levels = [0.82, 0.64, 0.46]
    levels.forEach((l, k) => later(() => jar.level(l), ms(500 + k * 650)))
    later(() => {
      jar.mark()
      busy = false
      v.say(P.skipped, 'wk', 'no')
      ctx.chime('low')
      ctx.prompt(P.promptAgain, 'wrong')
      v.acts(act(P.stamp, approve), act(P.again, () => (jar.level(1), v.acts(act(P.stamp, approve), act(P.skip, skip)), v.say(P.open, 'wk'))))
    }, ms(500 + levels.length * 650 + 200))
  }

  v.task(P.job, P.kicker)
  v.say(P.open, 'wk')
  v.acts(act(P.stamp, approve), act(P.skip, skip))
  ctx.prompt(P.prompt)
}
