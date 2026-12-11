import { fill, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, dry, f1, tone, wash } from '../../ui/part3/art'
import { act, asDetail, asFact, inked, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { hand } from './art'
import { CREW, T } from './content'

const S = T.steps
/** where each worker stands: the bottom step, the middle, the top one at the porch's edge */
const STEP: Pt[] = [[470, 600], [610, 538], [750, 476]]
const HALF = 74, FOOT = 668

/** Three stone slabs climbing to the porch, each a little lighter than the one below; the porch's plank floor and two posts. */
function stair() {
  const slabs = STEP.map(([x, y], k) => {
    // every slab stands on the ground: the higher ones are taller blocks set behind and to the right
    const l = x - HALF, r = x + HALF, b = FOOT
    return s('g', { class: 'p3-slab' },
      s('ellipse', { class: 'p3-shadow', cx: x + 8, cy: b + 2, rx: HALF + 8, ry: 6 }),
      s('path', { class: `p3-slab-face s${k}`, d: `M${l} ${y}L${l + 8} ${y - 10}H${r + 6}L${r} ${y}V${b}H${l}Z` }),
      dry(tone(brushD([[l + 6, y + 14], [r - 10, y + 18]], 3, 0.1, 0.2, 0.4, 0.4) + brushD([[l + 20, b - 12], [r - 4, b - 16]], 2.2, 0.1, 0.2, 0.4, 0.4), 'k', 0.2)),
      tone(brushD([[l, y], [r, y]], 2, 0.04, 0.1, 0.5, 0.05) + brushD([[l, y], [l, b]], 2.6, 0.05, 0.2, 0.4, 0.05) + brushD([[l + 8, y - 10], [r + 6, y - 10]], 0.9, 0.1, 0.1, 0.5, 0.05), 'k', 0.7))
  })
  // the lintel sits low (y 310), under the words in the sky even on a short screen
  const fy = STEP[2][1] - 10, x0 = 890, x1 = 1240, TOP = 310
  // the shōji behind the porch: a frame every 70, fine kumiko across, low boards at the foot
  let kumiko = ''
  for (let x = x0 + 70; x < x1; x += 70) kumiko += `M${x} ${TOP}V${fy - 40}`
  for (let x = x0 + 23; x < x1; x += 23.3) kumiko += `M${f1(x)} ${TOP}V${fy - 40}`
  for (let y = TOP + 34; y < fy - 40; y += 34) kumiko += `M${x0} ${y}H${x1}`
  return s('g', { class: 'p3-stair' },
    s('rect', { class: 'p3-shoji', x: x0, y: TOP, width: x1 - x0, height: fy - TOP }),
    s('path', { class: 'p3-kumiko', d: kumiko }),
    tone(`M${x0} ${fy - 40}H${x1}V${fy}H${x0}Z`, 'k', 0.08),
    // the porch: a thick plank floor from the top step to the right, two posts, the eave beam far above
    wash(tone(`M${STEP[2][0] + 58} ${fy}H${x1}V${fy + 22}H${STEP[2][0] + 64}Z`, 'k', 0.34)),
    tone(brushD([[STEP[2][0] + 56, fy], [x1, fy]], 3, 0.04, 0.05, 0.6, 0.05) + brushD([[STEP[2][0] + 62, fy + 22], [x1, fy + 22]], 1.6, 0.04, 0.05, 0.6, 0.05) + brushD([[STEP[2][0] + 64, fy + 22], [STEP[2][0] + 66, FOOT]], 6, 0.04, 0.05, 0.6, 0.05), 'k', 0.78),
    tone(brushD([[x0 - 4, fy], [x0 - 2, TOP - 14]], 10, 0.03, 0.05, 0.7, 0.08) + brushD([[x1 - 50, fy], [x1 - 52, TOP - 14]], 9, 0.03, 0.05, 0.7, 0.08) + brushD([[x0 - 50, TOP - 16], [x1, TOP - 22]], 8, 0.05, 0.1, 0.5, 0.08), 'k', 0.8),
    ...slabs)
}

/** Step up when you need to: every job goes to the bottom step first, and climbs only when it falls short. */
export function stepsScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const crew = [0, 1, 2].map((i) => hand(i))
  // the vermilion ring round a worker's hands when the job came back short
  const miss = s('circle', { class: 'p3-miss', r: 22 })
  const laid = s('g', { class: 'p3-laid' })
  const st = stage(ctx, {
    cls: 'p3-steps-scene', band: [340, 900], aria: S.aria,
    art: [backdrop({ fence: [[-400, 340], [1300, 1600]] }), stair(), laid, ...crew, miss],
  })
  crew.forEach((g, k) => placeAt(g, ...STEP[k]))
  const v = voice(st)
  const names = CREW.map((c, k) => {
    const n = inked(c.name, c.hint, 'p3-stepname')
    st.put(n, STEP[k][0], STEP[k][1] + 36)
    return n
  })

  const give = act(S.give, () => hand_over())
  const up = act(S.up, () => climb())
  let job = 0, at = 0, busy = false
  const piles = [0, 0, 0]

  function show() {
    crew.forEach((g, k) => g.classList.toggle('is-carry', k === at))
    names.forEach((n, k) => n.classList.toggle('is-on', k === at))
    up.disabled = at >= 2
    if (up.disabled && document.activeElement === up) give.focus({ preventScroll: true })
  }
  function ring(k: number | null) {
    miss.classList.toggle('is-on', k != null)
    if (k != null) miss.setAttribute('transform', `translate(${STEP[k][0] + 16} ${STEP[k][1] - 40})`)
  }
  function start() {
    at = 0
    ring(null)
    v.task(S.jobs[job].t, fill(S.count, { n: job + 1 }))
    if (job) v.clear()
    else v.say(S.open, 'mai')
    v.acts(give, up)
    show()
    give.focus({ preventScroll: true })
    ctx.prompt(S.prompt)
  }
  function climb() {
    if (busy || at >= 2) return
    at++
    ring(null)
    v.clear()
    show()
    ctx.chime('tap')
  }
  function hand_over() {
    if (busy) return
    const j = S.jobs[job]
    if (at < j.right) {
      ring(at)
      v.say(j.low, 'wk', 'no')
      ctx.chime('low')
      return ctx.prompt(S.promptUp, 'wrong')
    }
    if (at > j.right) {
      // too high a step: the right job, at too high a price; the slip goes back to the bottom
      busy = true
      v.say(j.high, 'mai', 'no')
      ctx.chime('low')
      return later(() => {
        busy = false
        at = 0
        show()
        ctx.prompt(S.prompt, 'wrong')
      }, ctx.reduced ? 200 : 1400)
    }
    busy = true
    ring(null)
    v.say(j.ok, 'wk', 'yes')
    ctx.chime('ok')
    crew[at].classList.remove('is-carry')
    // the finished slip is laid on that worker's step, beside the others it did
    const n = piles[at]++, [x, y] = STEP[at]
    laid.append(s('rect', { class: 'p3-laid-slip', x: x - 62 + n * 7, y: y - 9 - n * 2, width: 16, height: 7, rx: 1, transform: `rotate(${(n * 7) % 11 - 5} ${x - 54 + n * 7} ${y - 6})` }))
    later(() => {
      busy = false
      job++
      if (job >= S.jobs.length) {
        v.acts()
        v.task(S.done, fill(S.count, { n: S.jobs.length }))
        return void ctx.insight(asFact(S.insight), asDetail(S.detail))
      }
      const next = act(S.next, start)
      v.acts(next)
      next.focus({ preventScroll: true })
    }, ctx.reduced ? 100 : 600)
  }

  start()
}
