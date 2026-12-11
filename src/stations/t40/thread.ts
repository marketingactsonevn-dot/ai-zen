import { fill, s } from '../../core/dom'
import type { SceneCtx } from '../types'
import { backdrop, brushD, GY, stone, tone, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, inked, moveTo, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const R = T.thread
/** the path across the raked sand: where the worker stands before each job, and where the last one ends */
const STOP = [372, 532, 692, 852]
const PY = 562
/** the brief hangs as a scroll on a stand at the end of the path */
const SCROLL = 952
const WALK = 1100

/** The hanging scroll: a crossbar on two posts, the paper in two halves (the lower one tears away), lines of ink. */
function scroll() {
  const x = SCROLL, l = x - 26, r = x + 26, top = 356, mid = 404, bot = 452
  const lines = (a: number, b: number) => Array.from({ length: Math.floor((b - a - 8) / 9) }, (_, k) => brushD([[l + 8, a + 8 + k * 9], [r - 8 - ((k * 13) % 14), a + 8 + k * 9]], 1.3, 0.1, 0.2, 0.4, 0.2)).join('')
  const lower = s('g', { class: 'p3-scroll-low' },
    s('path', { class: 'p3-scroll-paper', d: `M${l} ${mid - 3}L${l + 9} ${mid + 3}L${l + 20} ${mid - 2}L${l + 33} ${mid + 4}L${r - 6} ${mid - 1}L${r} ${mid + 2}V${bot}H${l}Z` }),
    tone(lines(mid, bot), 'k', 0.55),
    tone(brushD([[l - 3, bot + 2], [r + 3, bot + 2]], 4, 0.05, 0.1, 0.5, 0), 'k', 0.8))
  return {
    lower,
    g: s('g', { class: 'p3-scroll' },
      tone(brushD([[l - 18, GY + 2], [l - 16, top - 12]], 4, 0.03, 0.1, 0.6, 0.05) + brushD([[r + 18, GY + 2], [r + 16, top - 12]], 4, 0.03, 0.1, 0.6, 0.05) + brushD([[l - 26, top - 10], [r + 26, top - 11]], 4.4, 0.03, 0.06, 0.6, 0.05), 'k', 0.82),
      tone(brushD([[x - 10, top - 10], [x, top - 2]], 1, 0.1, 0.1, 0.4, 0) + brushD([[x + 10, top - 10], [x, top - 2]], 1, 0.1, 0.1, 0.4, 0), 'k', 0.6),
      s('rect', { class: 'p3-scroll-paper', x: l, y: top, width: r - l, height: mid + 3 - top }),
      tone(brushD([[l - 3, top], [r + 3, top]], 3.4, 0.05, 0.1, 0.5, 0) + lines(top, mid), 'k', 0.6),
      lower),
  }
}

/** Footprints across stretch k of the path, left foot and right foot in turn. */
function prints(k: number) {
  const a = STOP[k] + 22, b = STOP[k + 1] - 20, out: SVGElement[] = []
  for (let x = a, i = 0; x < b; x += 19, i++) out.push(s('ellipse', { class: 'p3-print', cx: x, cy: PY + 14 + (i % 2 ? 5 : -3), rx: 5, ry: 2.2, 'data-x': x }))
  return out
}

/**
 * Three jobs across the raked sand; before each, set a stone on the path or not. The worker leaves footprints as he
 * works. The third job tears the brief: rake the sand back to the last stone, and whatever came after it is gone.
 */
export function threadScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker()
  const stones = [0, 1, 2].map((k) => s('g', { class: 'p3-setstone' }, stone(STOP[k], PY + 20, 30, 9, 7 + k * 5)))
  const trail = s('g', { class: 'p3-trail' })
  const outs = [0, 1].map((k) => s('g', { class: 'p3-out' },
    ...[0, 1, 2].map((j) => s('rect', { class: 'p3-in-paper', x: STOP[k + 1] - 46 + j * 3, y: PY + 36 - j * 4, width: 26, height: 10, rx: 1 }))))
  const sc = scroll()
  const rake = s('g', { class: 'p3-rake-tool' },
    tone(brushD([[0, -70], [-6, 18]], 3, 0.03, 0.1, 0.6, 0.05) + brushD([[-30, 18], [24, 20]], 4, 0.05, 0.1, 0.5, 0.05) + [-24, -12, 0, 12].map((d) => brushD([[d, 20], [d - 1, 28]], 1.6, 0.1, 0.2, 0.4, 0)).join(''), 'k', 0.85))
  const st = stage(ctx, {
    cls: 'p3-thread-scene', band: [300, 1020], aria: R.aria,
    art: [backdrop({ fence: [[-400, 300], [1010, 1600]], maple: true }), sc.g, trail, ...outs, ...stones, rake, wk],
  })
  placeAt(wk, STOP[0], PY, 1.2)
  const name = inked(R.scroll, '', 'p3-scroll-name')
  st.onFit((tall) => st.put(name, tall ? SCROLL - 70 : SCROLL, 318))
  const v = voice(st)
  const tie = act(R.tie, () => run(true)), go = act(R.go, () => run(false))
  const pull = act(R.pull, () => back()), again = act(R.again, () => reset())

  let job = 0, solved = false, busy = false
  const tied: number[] = []
  function show() {
    v.kicker(fill(R.count, { n: job + 1 }))
    v.task(R.jobs[job])
    v.acts(tie, go)
    busy = false
  }
  // one job is one stretch of the path: he walks it and the sand keeps his footprints
  function run(withStone: boolean) {
    if (busy) return
    busy = true
    v.acts()
    if (withStone) {
      tied.push(job)
      stones[job].classList.add('is-set')
    }
    v.say(withStone ? R.tied : R.doing, 'wk')
    ctx.chime(withStone ? 'soft' : 'tap')
    const t = ctx.reduced ? 0 : WALK
    const fp = prints(job)
    fp.forEach((p, i) => ((p as SVGElement).style.transitionDelay = `${Math.round((t * (i + 1)) / (fp.length + 1))}ms`))
    trail.append(...fp)
    void trail.getBoundingClientRect()
    fp.forEach((p) => p.classList.add('is-on'))
    wk.classList.add('is-walk')
    wk.style.transitionDuration = `${t}ms`
    moveTo(wk, STOP[job + 1], PY, 1.2)
    later(() => {
      wk.classList.remove('is-walk')
      wk.style.transitionDuration = ''
      if (job < 2) {
        outs[job].classList.add('is-on')
        ctx.chime('tap')
        job++
        show()
        tie.focus({ preventScroll: true })
        return ctx.prompt(R.prompt)
      }
      // the third job always slips: half the brief is gone
      sc.lower.classList.add('is-torn')
      v.kicker('')
      v.task('')
      v.say(R.broke, 'wk', 'no')
      v.acts(pull)
      pull.focus({ preventScroll: true })
      ctx.chime('low')
      ctx.prompt(R.pull, 'wrong')
    }, t + 40)
  }

  // rake from where he stands back to the last stone: every print and every job after it is smoothed away
  function back() {
    v.acts()
    const k = tied.length ? Math.max(...tied) : -1
    if (k < 0) {
      v.say(R.none, 'wk', 'no')
      ctx.chime('low')
      v.acts(again)
      again.focus({ preventScroll: true })
      return ctx.prompt(R.again, 'wrong')
    }
    const from = STOP[3], to = STOP[k], t = ctx.reduced ? 0 : 1400
    placeAt(rake, from - 30, PY + 6)
    rake.classList.add('is-on')
    rake.style.transitionDuration = `${t}ms`
    moveTo(rake, to + 26, PY + 6)
    wk.style.transitionDuration = `${t}ms`
    moveTo(wk, to, PY, 1.2)
    for (const p of trail.children as HTMLCollectionOf<SVGElement>) {
      const x = Number(p.dataset.x)
      if (x <= to) continue
      p.style.transitionDelay = `${Math.round((t * (from - x)) / (from - to))}ms`
      p.classList.remove('is-on')
    }
    outs.forEach((o, j) => j >= k && o.classList.remove('is-on'))
    ctx.chime('soft')
    later(() => {
      rake.classList.remove('is-on')
      wk.style.transitionDuration = ''
      sc.lower.classList.remove('is-torn')
      if (k < 2) {
        v.say(R.backOld, 'wk', 'ask')
        ctx.chime('soft')
        v.acts(again)
        again.focus({ preventScroll: true })
        return ctx.prompt(R.again, 'wrong')
      }
      v.say(R.back, 'wk', 'yes')
      ctx.chime('ok')
      st.root.classList.add('is-done')
      if (solved) return
      solved = true
      ctx.insight(asFact(R.insight), asDetail(R.detail))
    }, t + 60)
  }

  function reset() {
    job = 0
    tied.length = 0
    stones.forEach((n) => n.classList.remove('is-set'))
    outs.forEach((o) => o.classList.remove('is-on'))
    trail.replaceChildren()
    sc.lower.classList.remove('is-torn')
    st.root.classList.remove('is-done')
    placeAt(wk, STOP[0], PY, 1.2)
    v.say(R.open, 'wk')
    show()
    tie.focus({ preventScroll: true })
    ctx.prompt(R.prompt)
  }

  show()
  v.say(R.open, 'wk')
  ctx.prompt(R.prompt)
}
