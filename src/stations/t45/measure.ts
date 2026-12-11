import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, mai, tone, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, inked, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { easel, jobs, ring, SUN, tools } from './art'
import { T } from './content'

const M = T.measure
/** the rack: two posts and three rungs; each tool hangs under its rung, its name beside it.
 * Rack and easel stand in front of the yard line, so their tops clear the voice on a short wide screen. */
const RACK_X = 400, RUNGS = [356, 414, 472], FLOOR = 512
const PAPER: [number, number, number, number] = [586, 814, 322, 486]
const WK: Pt = [866, 482], MAI: Pt = [1000, 486]
/** where each tool is laid against the sheet while it measures */
const USE: Pt[] = [[700, 442], [640, 430], [646, 434]]

/** Four jobs on the easel: hand the worker the right ruler, and he finds and fixes his own mistake before he reports. */
export function measureScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const ms = (n: number) => (ctx.reduced ? 0 : n)
  const wk = worker()
  const mi = mai()
  const kit = tools()
  const work = jobs(PAPER[0] + 18, PAPER[2] + 34)
  const mine = ring(), hers = ring('is-mai')
  const rack = s('g', { class: 'p3-rack' },
    s('ellipse', { class: 'p3-shadow', cx: RACK_X + 8, cy: FLOOR + 2, rx: 64, ry: 5 }),
    tone(brushD([[RACK_X - 48, RUNGS[0] - 36], [RACK_X - 50, FLOOR]], 5, 0.02, 0.05, 0.7, 0.05) + brushD([[RACK_X + 48, RUNGS[0] - 36], [RACK_X + 49, FLOOR]], 3.6, 0.02, 0.05, 0.7, 0.05)
      + RUNGS.map((y) => brushD([[RACK_X - 56, y - 22], [RACK_X + 56, y - 23]], 3, 0.03, 0.06, 0.6, 0.05)).join(''), 'k', 0.8),
    tone(RUNGS.map((y) => brushD([[RACK_X, y - 22], [RACK_X, y - 12]], 0.9, 0.1, 0.1, 0.5, 0)).join(''), 'k', 0.7))
  const st = stage(ctx, {
    cls: 'p3-measure-scene', band: [330, 900], aria: M.aria,
    art: [backdrop({ sun: SUN, fence: [[-400, 330], [960, 1600]] }), rack, easel(...PAPER), ...work.map((j) => j.g), mine, hers, ...kit, wk, mi],
  })
  // on a phone the rack stands in front of the easel, below it, so the tool names have room beside it
  let lift: Pt = [0, 0]
  const home = (i: number) => placeAt(kit[i] as SVGGElement, RACK_X + lift[0], RUNGS[i] + 4 + lift[1])
  placeAt(wk, ...WK, 1.05)
  placeAt(mi, ...MAI, 1.1)
  const v = voice(st)

  const title = inked('', '', 'p3-jobtitle')
  st.put(title, (PAPER[0] + PAPER[1]) / 2, PAPER[2] + 18)
  const names = M.tools.map((t, i) => {
    const b = h('button', { type: 'button', class: 'p3-inked p3-spot p3-toolname', 'aria-keyshortcuts': String(i + 1), onClick: () => give(i) },
      h('b', null, t.name), h('span', null, t.hint))
    return b
  })
  st.onFit((tall) => {
    lift = tall ? [40, 196] : [0, 0]
    rack.setAttribute('transform', `translate(${lift[0]} ${lift[1]})`)
    kit.forEach((_, i) => home(i))
    names.forEach((b, i) => st.put(b, RACK_X + 62 + lift[0], RUNGS[i] + 2 + lift[1]))
  })
  const none = act(M.none, () => give(-1))

  let job = 0, busy = false, done = false
  const ringAt = (el: SVGElement, j: number, on: boolean) => {
    const [cx, cy] = work[j].at, [rx, ry] = work[j].r
    for (const [k, n] of Object.entries({ cx, cy, rx: rx + 6, ry: ry + 6 })) el.setAttribute(k, String(n))
    el.classList.toggle('is-on', on)
  }

  function show(j: number) {
    work.forEach((w, k) => (w.g.classList.toggle('is-on', k === j), w.fix(false)))
    ringAt(mine, j, false)
    ringAt(hers, j, false)
    title.querySelector('b')!.textContent = M.jobs[j].t
    v.task('', fill(M.count, { n: j + 1 }))
    ctx.prompt(M.prompt)
  }

  function give(t: number) {
    if (busy || done) return
    busy = true
    ringAt(hers, job, false)
    const right = t === M.jobs[job].right
    if (t < 0) {
      // nothing to measure with: he reports at once, and the mistake is Mai's to find
      v.say(M.bare, 'wk', 'no')
      ctx.chime('low')
      later(() => ringAt(hers, job, true), ms(500))
      busy = false
      return void ctx.prompt(M.promptAgain, 'wrong')
    }
    const tool = kit[t] as SVGGElement
    tool.classList.add('is-out')
    tool.style.transform = `translate(${USE[t][0]}px, ${USE[t][1]}px)`
    ctx.chime('tap')
    if (!right) {
      later(() => {
        tool.classList.remove('is-out')
        home(t)
        tool.style.transition = ''
        v.say(fill(M.wrong, { tool: M.tools[t].name.toLowerCase() }), 'wk', 'no')
        ctx.chime('low')
        busy = false
        ctx.prompt(M.promptAgain, 'wrong')
      }, ms(1100))
      return
    }
    later(() => ringAt(mine, job, true), ms(650))
    later(() => work[job].fix(true), ms(1300))
    later(() => {
      tool.classList.remove('is-out')
      home(t)
      v.say(M.jobs[job].ok, 'wk', 'yes')
      ctx.chime('ok')
    }, ms(1900))
    later(() => {
      busy = false
      if (job < 3) return show(++job)
      done = true
      v.say(M.done, 'mai', 'yes')
      v.acts()
      ctx.insight(asFact(M.insight), asDetail(M.detail))
    }, ms(3500))
  }

  // the number keys hand over the tools, as the rack is numbered
  const key = (e: KeyboardEvent) => {
    const n = +e.key
    if (n >= 1 && n <= 3 && !(e.target as Element)?.closest?.('textarea, input')) give(n - 1)
  }
  document.addEventListener('keydown', key)
  ctx.onCleanup(() => document.removeEventListener('keydown', key))

  v.say(M.open, 'mai')
  v.acts(none)
  show(0)
}
