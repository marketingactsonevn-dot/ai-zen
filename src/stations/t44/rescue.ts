import { fill, s } from '../../core/dom'
import { onDigit } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, tone, wash, worker } from '../../ui/part3/art'
import { asDetail, asFact, placeAt, spot, stage, timers, voice } from '../../ui/part3/kit'
import { hat, riceJar } from '../t43/art'
import { clayPot } from './art'
import { T } from './content'

const R = T.rescue
/** five spoilt pots along a plank at the back; the three ways to save one laid out on the sand in front */
const PX = [404, 518, 632, 746, 860], SHELF = 466
const TOOL_X = [490, 640, 790], TOOL_Y = 556

/** The three ways to save a pot, drawn: the master's hat (change the worker), the vent's wooden gate (change the fire), a basket of papers (add ingredients). */
function tools() {
  const [a, b, c] = TOOL_X, y = TOOL_Y
  return s('g', { class: 'p3-tools' },
    s('g', { transform: `translate(${a} ${y}) scale(1.6)` }, hat(2)),
    s('g', { transform: `translate(${b} ${y})` },
      s('ellipse', { class: 'p3-shadow', cx: 4, cy: 2, rx: 40, ry: 4 }),
      s('path', { class: 'p3-clay', d: 'M-34 0V-30Q-34 -40 -24 -40H24Q34 -40 34 -30V0Z' }),
      s('path', { class: 'p3-mouth', d: 'M-16 0V-18Q0 -32 16 -18V0Z' }),
      s('path', { class: 'p3-flame', d: 'M0 -2C-6 -4 -6 -12 -1 -20C0 -14 5 -11 5 -6C5 -3 3 -2 0 -2Z' }),
      tone('M-30 -14H8V-8H-30Z', 'k2', 0.75),
      tone(brushD([[-30, -14], [8, -14]], 1.4, 0.05, 0.1, 0.5, 0) + brushD([[8, -11], [18, -11]], 3, 0.1, 0.5, 0.3, 0), 'k', 0.85)),
    s('g', { transform: `translate(${c} ${y})` },
      s('ellipse', { class: 'p3-shadow', cx: 4, cy: 2, rx: 38, ry: 4 }),
      ...[[-22, -44, -10], [-6, -50, 4], [10, -46, 12]].map(([x, yy, r]) => s('rect', { class: 'p3-prop-paper', x, y: yy, width: 20, height: 26, rx: 1, transform: `rotate(${r} ${x + 10} ${yy + 13})` })),
      wash(tone('M-32 -26L-24 0H24L32 -26Z', 'k', 0.42)),
      tone(brushD([[-34, -26], [34, -26]], 2.6, 0.05, 0.05, 0.5, 0) + brushD([[-28, -14], [28, -14]], 0.9, 0.1, 0.1, 0.5, 0) + brushD([[-25, -6], [25, -6]], 0.9, 0.1, 0.1, 0.5, 0), 'k', 0.8)))
}

/** Five spoilt pots: for each, change the worker, change the fire, or add what was missing. More fire never fills an empty pot. */
export function rescueScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const pots = PX.map(() => clayPot('is-raw'))
  // the pot being saved wears a vermilion cord at its neck
  pots.forEach((p) => p.append(s('path', { class: 'p3-tie', d: 'M-31 -50Q0 -43 31 -50' })))
  const wk = worker()
  const jar = riceJar(350, 566)
  const jarAt = s('g', null, jar.g)
  const shelf = tone(brushD([[350, SHELF + 2], [914, SHELF]], 6, 0.04, 0.06, 0.6, 0.05) + brushD([[372, SHELF + 4], [370, SHELF + 22]], 4, 0.05, 0.2, 0.4, 0) + brushD([[892, SHELF + 4], [894, SHELF + 22]], 4, 0.05, 0.2, 0.4, 0), 'k', 0.8)
  const st = stage(ctx, {
    cls: 'p3-rescue-scene', band: [340, 900], aria: R.aria,
    art: [backdrop({ fence: [[-400, 320], [930, 1600]] }), shelf, ...pots, wk, jarAt, tools()],
  })
  pots.forEach((p, i) => placeAt(p, PX[i], SHELF, 0.9))
  placeAt(wk, 960, 560, 1.08)
  // on a phone the jar steps in and shrinks a little so it clears the left edge and the hat
  st.onFit((tall) => jarAt.setAttribute('transform', tall ? 'translate(398 566) scale(.86) translate(-350 -566)' : ''))
  const v = voice(st)

  let cur = 0, busy = false, done = false, level = 1
  const btns = R.tools.map((t, k) => {
    const b = spot(t.name, t.hint, 'p3-toolname p3-keep')
    b.addEventListener('click', () => save(k))
    return b
  })
  // on a phone the names hang from just under their tools (top-aligned), so a name folded on two lines never climbs into its tool
  st.onFit((tall) => btns.forEach((b, k) => st.put(b, TOOL_X[k], TOOL_Y + (tall ? 20 : 42))))
  ctx.onCleanup(onDigit((n) => n <= 3 && save(n - 1)))

  function show(i: number) {
    pots.forEach((p, k) => p.classList.toggle('is-now', k === i))
    v.task(R.pots[i].t, fill(R.count, { n: i + 1 }))
    ctx.prompt(R.prompt)
  }
  function save(k: number) {
    if (busy || done) return
    busy = true
    const p = R.pots[cur], pot = pots[cur], right = p.right.includes(k)
    btns.forEach((b, j) => b.classList.toggle('is-tried', j === k))
    v.say(p.says[k], 'wk', right ? 'yes' : 'no')
    if (right) {
      pot.classList.remove('is-raw')
      pot.classList.add('is-ok')
      ctx.chime('ok')
      return void later(() => {
        busy = false
        btns.forEach((b) => b.classList.remove('is-tried'))
        if (++cur < pots.length) return show(cur)
        done = true
        pots.forEach((q) => q.classList.remove('is-now'))
        v.say(R.done, 'mai', 'yes')
        ctx.insight(asFact(R.insight), asDetail(R.detail))
      }, ctx.reduced ? 200 : 1600)
    }
    // the wrong way still costs rice, and the lid comes off on an empty pot
    pot.classList.replace('is-raw', 'is-empty')
    wk.classList.add('is-shake')
    jar.mark()
    level = Math.max(0.18, level - 0.11)
    jar.level(level)
    ctx.chime('low')
    later(() => {
      busy = false
      pot.classList.replace('is-empty', 'is-raw')
      wk.classList.remove('is-shake')
      btns.forEach((b) => b.classList.remove('is-tried'))
      ctx.prompt(R.prompt, 'wrong')
    }, ctx.reduced ? 200 : 1500)
  }

  show(0)
}
