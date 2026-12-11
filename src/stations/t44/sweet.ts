import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, f1, tone, wash } from '../../ui/part3/art'
import { asDetail, asFact, stage, voice } from '../../ui/part3/kit'
import { flame, hearth, pole, strings, vent } from './art'
import { FIRE, T, VENT } from './content'

const S = T.sweet
/** the five fire mouths, low to full blast; the smoke is drawn above them, its height the value at that fire */
const X = [420, 525, 630, 735, 840], TOP = 520, BASE = 506, H = 200
/** the wait climbs at every fire, whatever the dish */
const WAIT = [0.1, 0.22, 0.4, 0.66, 1]
/** how good the dish is at fire n: it climbs to the dish's sweet spot and stays level after */
const taste = (n: number, best: number) => (n >= best ? 0.78 : 0.2 + (0.58 * (n + 1)) / (best + 1))
/** where the five dish slips hang: down a post on the left of a wide screen, in two rows above the stove on a phone */
const HOOK_W: Pt[] = [0, 1, 2, 3, 4].map((i) => [232, 330 + i * 58])
const HOOK_T: Pt[] = [[430, 172], [600, 172], [770, 172], [515, 262], [685, 262]]

/** Find the sweet spot: pick a dish, open the vent step by step; the moss smoke (how good) levels off while the brown (the wait) keeps climbing. */
export function sweetScene(ctx: SceneCtx) {
  const fires = X.map((x) => flame(x, TOP + 47))
  fires.forEach((f, n) => f.set(n))
  const wait = s('path', { class: 'p3-smoke-wait' })
  const good = s('path', { class: 'p3-smoke-good' })
  const dots = s('g', { class: 'p3-smoke-dots' })
  const spot = s('g', { class: 'p3-sweet is-hidden' }, s('circle', { class: 'p3-sweet-ring', r: 15 }), s('circle', { class: 'p3-sweet-dot', r: 6.5 }))
  // the smoke shows only as far as the vent has opened
  const reveal = s('rect', { class: 'p3-reveal', x: 360, y: 200, height: 340, width: 120 })
  const post = s('g', { class: 'p3-hookpost' }, pole([234, 640], [232, 296], 7), tone(HOOK_W.map(([x, y]) => brushD([[x - 2, y - 26], [x + 14, y - 30]], 2, 0.05, 0.2, 0.4, 0)).join(''), 'k', 0.8))
  const rail = s('g', { class: 'p3-hookpole' }, pole([384, 150], [816, 147], 6), strings([430, 600, 770], 152, 12), strings([515, 685], 150, 78))
  const st = stage(ctx, {
    cls: 'p3-sweet-scene', band: [340, 900], aria: S.aria,
    art: [backdrop({ fence: [[-400, 300], [900, 1600]] }), post, rail,
      s('clipPath', { id: 'p3-sweet-clip' }, reveal),
      s('g', { 'clip-path': 'url(#p3-sweet-clip)' }, wash(wait, good), dots), spot,
      hearth(380, 880, TOP, 50, X), ...fires.map((f) => f.g)],
  })
  const v = voice(st)

  let dish = 0, settled = false, done = false
  const tried = new Set<number>()
  const slips = S.dishes.map((d, i) => h('button', { type: 'button', class: 'p3-inked p3-spot p3-potslip', 'aria-pressed': 'false', onClick: () => pick(i) }, h('b', null, d.t)))
  st.onFit((tall) => {
    post.style.display = tall ? 'none' : ''
    rail.style.display = tall ? '' : 'none'
    slips.forEach((b, i) => st.put(b, ...(tall ? HOOK_T : HOOK_W)[i]))
  })

  const at = (n: number, val: number): Pt => [X[n], BASE - val * H]
  function draw(best: number) {
    const w = X.map((_, n) => at(n, WAIT[n])), g = X.map((_, n) => at(n, taste(n, best)))
    wait.setAttribute('d', brushD(w, 9, 0.05, 0.1, 0.5, 0.25))
    good.setAttribute('d', brushD(g, 9, 0.05, 0.1, 0.5, 0.25))
    dots.replaceChildren(...w.map(([x, y]) => s('circle', { class: 'p3-wait-dot', cx: x, cy: f1(y), r: 4 })), ...g.map(([x, y]) => s('circle', { class: 'p3-good-dot', cx: x, cy: f1(y), r: 4 })))
    const [sx, sy] = g[best]
    spot.setAttribute('transform', `translate(${sx} ${f1(sy)})`)
  }
  function open(n: number) {
    reveal.style.width = `${X[n] - 360 + 22}px`
    fires.forEach((f, k) => (f.off(k > n), f.lit(k === n)))
  }
  function pick(i: number) {
    dish = i
    settled = false
    slips.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)))
    spot.classList.add('is-hidden')
    draw(S.dishes[i].best)
    vt.set(0)
    open(0)
    v.task(S.legend, S.dishes[i].t)
    ctx.prompt(S.promptRelease)
  }
  function release(n: number) {
    if (settled) return
    settled = true
    const best = S.dishes[dish].best
    const r = n < best ? 'early' : n > best ? 'late' : 'right'
    spot.classList.remove('is-hidden')
    v.say(S[r], 'mai', r === 'right' ? 'yes' : 'no')
    ctx.chime(r === 'right' ? 'ok' : 'soft')
    tried.add(dish)
    v.kicker(fill(S.count, { n: Math.min(tried.size, 3) }))
    if (tried.size >= 3 && !done) {
      done = true
      return void ctx.insight(asFact(S.insight), asDetail(S.detail))
    }
    ctx.prompt(S.prompt)
  }
  const vt = vent(FIRE, VENT, {
    go: S.stop,
    input: (n) => {
      settled = false
      spot.classList.add('is-hidden')
      open(n)
    },
    release,
  })
  vt.el.classList.add('is-wide')
  st.put(vt.el, 630, 614)

  pick(0)
}
