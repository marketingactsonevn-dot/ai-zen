import { fill, s } from '../../core/dom'
import type { SceneCtx } from '../types'
import { backdrop, brushD, f1, tone, wash } from '../../ui/part3/art'
import { asDetail, asFact, inked, spot, stage, timers, voice } from '../../ui/part3/kit'
import { flame, hearth, timeSun, vent } from './art'
import { FIRE, T, VENT } from './content'

const I = T.inside
/** the rounds of work at each fire (indices into the turn names: think · re-read · try another way · check · write) */
const ROUNDS = [[0, 4], [0, 1, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 2, 3, 4], [0, 1, 2, 3, 1, 2, 3, 4]]
const CHECK = 3
/** the pot's section: rim at y 330, floor at 528; rings stack up from the floor, 24 apart, a little left of centre */
const FLOOR = 528, RING_X = 560, RING_Y = 504, GAP = 24
/** how far the sun climbs at each fire (share of its climb) */
const CLIMB = [0.1, 0.22, 0.42, 0.68, 1]

/** Inside the pot: open the vent notch by notch and lift the lid; the bigger the fire, the more rounds of ink, the higher the sun. */
export function insideScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const sun = timeSun()
  const fire = flame(600, 576)
  // the pot cut open: clay outside, the bare inside, the wall's cut face shaded
  const outer = 'M470 330Q448 342 432 360Q384 404 386 446Q390 500 470 528H730Q810 500 814 446Q816 404 768 360Q752 342 730 330Z'
  const inner = 'M482 342Q462 354 446 370Q402 410 404 446Q408 490 478 512H722Q792 490 796 446Q798 410 754 370Q738 354 718 342Z'
  const lid = s('g', { class: 'p3-biglid' },
    tone('M458 332Q600 290 742 332Z', 'k', 0.4),
    tone(brushD([[456, 332], [600, 294], [744, 332]], 3, 0.05, 0.1, 0.5, 0.05) + 'M588 300h24v-9h-24Z', 'k', 0.85))
  const rings = s('g', { class: 'p3-rings' })
  const st = stage(ctx, {
    cls: 'p3-inside-scene', band: [340, 900], aria: I.aria,
    art: [backdrop({ sun: null, fence: [[-400, 330], [880, 1600]] }), sun.g,
      hearth(470, 730, FLOOR, 50, [600]), fire.g,
      s('path', { class: 'p3-pot-body', d: outer }),
      s('path', { class: 'p3-pot-cut', d: inner }),
      // what is in the pot: a wash of rice and water at the bottom
      wash(tone('M406 466Q600 480 794 466Q788 494 722 512H478Q412 494 406 466Z', 'k', 0.12)),
      tone(brushD([[466, 330], [430, 362], [386, 440], [400, 500], [470, 530]], 3.6, 0.05, 0.1, 0.5, 0.1) + brushD([[734, 330], [770, 362], [814, 440], [800, 500], [730, 530]], 4.4, 0.05, 0.1, 0.5, 0.1) + brushD([[470, 529], [730, 529]], 3, 0.05, 0.1, 0.5, 0.05) + brushD([[456, 331], [744, 331]], 2.4, 0.05, 0.05, 0.6, 0.05), 'k', 0.82),
      rings, lid],
  })
  const v = voice(st)
  let sunX = 900, sunY = 446

  const lidBtn = spot(I.lid, '', 'p3-lidspot')
  st.put(lidBtn, 600, 312)
  const labels: HTMLElement[] = []
  let open = false, done = false
  const seen = new Set<number>()

  function shut() {
    open = false
    lid.classList.remove('is-open')
    lidBtn.classList.remove('is-up')
    rings.replaceChildren()
    labels.splice(0).forEach((l) => l.remove())
  }
  function lift() {
    if (open) return
    open = true
    const n = vt.value
    lid.classList.add('is-open')
    lidBtn.classList.add('is-up')
    ROUNDS[n].forEach((t, k) => {
      const y = RING_Y - k * GAP, rx = 56 - Math.abs(k - 3) * 2
      const ring = s('path', { class: `p3-ring${t === CHECK ? ' is-check' : ''}`, d: brushD([[RING_X - rx, y], [RING_X - rx * 0.5, y + 7], [RING_X + rx * 0.5, y + 7], [RING_X + rx, y], [RING_X + rx * 0.4, y - 6], [RING_X - rx * 0.6, y - 5], [RING_X - rx + 6, y - 1]], 2, 0.1, 0.2, 0.4, 0.15) })
      const word = inked(I.turns[t], '', `p3-turn${t === CHECK ? ' is-check' : ''}`)
      if (!ctx.reduced) for (const el of [ring, word]) el.style.animationDelay = `${f1(k * 0.16)}s`
      rings.append(ring)
      st.put(word, RING_X + 74, y)
      labels.push(word)
    })
    v.say(I.says[n], 'wk')
    ctx.chime('soft')
    seen.add(n)
    v.kicker(fill(I.count, { n: Math.min(seen.size, 3) }))
    const lo = Math.min(...seen), hi = Math.max(...seen)
    if (seen.size >= 3 && lo <= 1 && hi >= 2) {
      if (done) return
      done = true
      return void later(() => {
        v.say(I.done, 'mai', 'yes')
        ctx.chime('ok')
        ctx.insight(asFact(I.insight), asDetail(I.detail))
      }, ctx.reduced ? 0 : 1300)
    }
    ctx.prompt(seen.size < 3 ? I.prompt : lo > 1 ? I.needLow : I.needHigh, seen.size < 3 ? undefined : 'wrong')
  }
  const vt = vent(FIRE, VENT, {
    input: (n) => {
      shut()
      fire.set(n)
      sun.to(sunX, sunY - 150 * CLIMB[n], ctx.reduced ? 0 : 600)
      ctx.prompt(I.promptLid)
    },
    release: () => lift(),
  })
  vt.set(0)
  fire.set(0)
  fire.lit(true)
  st.put(vt.el, 600, 612)
  lidBtn.addEventListener('click', lift)
  // the sun stands beside the pot; on a phone it starts higher, clear of the vent's words
  st.onFit((tall) => {
    sunX = tall ? 862 : 900
    sunY = tall ? 300 : 446
    sun.to(sunX, sunY - 150 * CLIMB[vt.value], 0)
  })

  v.task(I.task, fill(I.count, { n: 0 }))
  ctx.prompt(I.prompt)
}
