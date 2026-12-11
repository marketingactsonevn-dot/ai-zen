import { fill, h, s } from '../../core/dom'
import { stroke, type Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, dry, gate, tone, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, bubble, moveTo, stage, voice } from '../../ui/part3/kit'
import { T } from './content'

const LT = T.latch
const STEPS = LT.notches.length - 1
/** the gate seen up close; it stands low enough that its roof stays under the voice */
const GK = 1.6, GATE: Pt = [600, 630]
/** the view through the gap was drawn for a 1.75 gate standing at y 604: scale it to this one */
const IN = GK / 1.75
const BAR_Y = GATE[1] - 92 * GK, X0 = 600 - 130 * IN, DX = 65 * IN
const notchX = (i: number) => X0 + i * DX

/** The latch: five trust levels, three jobs. Slide it to the notch that fits the job; let go and the worker does it. */
export function latchScene(ctx: SceneCtx) {
  const gt = gate('is-close')
  gt.bar.remove()
  const wk = worker('is-inside')
  const inside = s('g', { class: 'p3-inside', transform: `translate(${GATE[0]} ${GATE[1]}) scale(${IN}) translate(-600 -604)` },
    s('rect', { class: 'p3-inside-sky', x: 430, y: 316, width: 340, height: 290 }),
    s('path', { class: 'p3-ridge', d: 'M430 470Q520 450 600 462T770 452V606H430Z' }),
    s('ellipse', { class: 'p3-stone', cx: 600, cy: 590, rx: 60, ry: 10 }),
    wk)
  const bar = s('g', { class: 'p3-latchbar' },
    s('rect', { class: 'p3-latch-wood', x: X0 - 40, y: BAR_Y - 9, width: STEPS * DX + 80, height: 18, rx: 4 }),
    dry(tone(brushD([[X0 - 36, BAR_Y - 3], [X0 + STEPS * DX + 36, BAR_Y - 4]], 5, 0.05, 0.1, 0.4, 0.3) + brushD([[X0 - 30, BAR_Y + 4], [X0 + STEPS * DX + 30, BAR_Y + 5]], 3, 0.1, 0.2, 0.4, 0.3), 'k', 0.5)),
    ...Array.from({ length: STEPS + 1 }, (_, i) => s('path', { class: 'p3-latch-notch', d: `M${notchX(i)} ${BAR_Y - 9}v18` })),
    tone(brushD([[X0 - 41, BAR_Y - 9], [X0 - 41, BAR_Y + 9]], 3, 0.1, 0.1, 0.5, 0) + brushD([[X0 + STEPS * DX + 41, BAR_Y - 9], [X0 + STEPS * DX + 41, BAR_Y + 9]], 3, 0.1, 0.1, 0.5, 0), 'k', 0.9),
    s('path', { class: 'p3-ink', d: stroke([[X0 - 40, BAR_Y + 9], [X0 + STEPS * DX + 40, BAR_Y + 9]], 1.6, 0.05, 0.05, 0.5) }))
  const st = stage(ctx, {
    cls: 'p3-latch-scene', band: [300, 900], aria: LT.aria,
    art: [backdrop({ fence: [[-400, 1600]], maple: true }), inside,
      s('g', { transform: `translate(${GATE[0]} ${GATE[1]}) scale(${GK})` }, gt.g), bar],
  })
  moveTo(wk, 600, 596, 1.35)

  // the job and the worker's answers are in the voice; the notch's name is inked on the sand: under the gate on a
  // phone, beside it on a wide screen (a short one would have it under the guide at the foot)
  const v = voice(st)
  const next = act(LT.next, () => show(cur + 1))
  let nextUp = false
  const name = h('b'), hint = h('span')
  const notch = h('p', { class: 'p3-inked p3-notch', 'aria-live': 'polite' }, name, hint)
  st.onFit((tall) => st.put(notch, ...((tall ? [600, 668] : [880, 540]) as Pt)))
  const knob = h('button', { type: 'button', class: 'p3-knob', role: 'slider', 'aria-label': LT.latch, 'aria-valuemin': 0, 'aria-valuemax': STEPS })
  const say = bubble(st, 'is-worker')
  const overGap: Pt = [600, 352]

  let level = 1, cur = 0, done = false
  function set(l: number, x = notchX(l)) {
    level = l
    st.put(knob, x, BAR_Y)
    st.root.style.setProperty('--open', String(l / STEPS))
    name.textContent = LT.notches[l].name
    hint.textContent = LT.notches[l].hint
    knob.setAttribute('aria-valuenow', String(l))
    knob.setAttribute('aria-valuetext', `${LT.notches[l].name}. ${LT.notches[l].hint}`)
  }
  function show(i: number) {
    cur = i
    v.kicker(fill(LT.count, { n: i + 1 }))
    v.task(LT.jobs[i].q)
    nextUp = false
    v.acts()
    say.say(i ? '' : LT.open, overGap)
    if (i) knob.focus({ preventScroll: true })
    ctx.prompt(LT.prompt)
  }
  function tryIt() {
    if (nextUp) return
    const job = LT.jobs[cur]
    const mark = job.marks[level]
    say.say(job.says[level], overGap, mark === 2 ? 'yes' : mark === 1 ? 'ask' : 'no')
    ctx.chime(mark === 2 ? 'ok' : mark === 1 ? 'soft' : 'low')
    if (mark < 2) return ctx.prompt(LT.prompt, mark ? undefined : 'wrong')
    if (cur < LT.jobs.length - 1) {
      nextUp = true
      v.acts(next)
      next.focus({ preventScroll: true })
      return ctx.prompt(LT.next, 'ok')
    }
    say.say(`${job.says[level]} ${LT.done}`, overGap, 'yes')
    if (done) return
    done = true
    ctx.insight(asFact(LT.insight), asDetail(LT.detail))
  }

  // drag the knob along the bar (the doors follow), let go on the nearest notch; or arrows, then Enter
  const nearest = (x: number) => Math.round(Math.max(0, Math.min(STEPS, (x - X0) / DX)))
  let id = -1, moved = false
  knob.addEventListener('pointerdown', (e) => {
    id = e.pointerId
    moved = false
    knob.setPointerCapture(id)
    knob.classList.add('is-drag')
  })
  knob.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return
    moved = true
    const x = Math.max(X0, Math.min(notchX(STEPS), st.toWorld(e)[0]))
    set(nearest(x), x)
    st.root.style.setProperty('--open', String((x - X0) / (STEPS * DX)))
  })
  const letGo = (e: PointerEvent) => {
    if (e.pointerId !== id) return
    id = -1
    knob.classList.remove('is-drag')
    set(level)
    ctx.chime('tap')
    if (moved) tryIt()
  }
  knob.addEventListener('pointerup', letGo)
  knob.addEventListener('pointercancel', letGo)
  knob.addEventListener('keydown', (e) => {
    const to = ({ ArrowRight: level + 1, ArrowUp: level + 1, ArrowLeft: level - 1, ArrowDown: level - 1, Home: 0, End: STEPS } as Record<string, number>)[e.key]
    if (e.key === 'Enter' || e.key === ' ') return (e.preventDefault(), tryIt())
    if (to === undefined) return
    e.preventDefault()
    set(Math.max(0, Math.min(STEPS, to)))
  })
  knob.addEventListener('click', () => !moved && tryIt())
  set(1)
  show(0)
}
