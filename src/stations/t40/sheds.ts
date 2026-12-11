import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, bamboo, board, brushD, chest, fenceRun, GY, shed, tone, worker } from '../../ui/part3/art'
import { asDetail, asFact, inked, placeAt, spot, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const S = T.sheds
const SX = [500, 660, 820], CHEST = 348
/** where each place stands: the three sheds inside the fence, the chest outside it */
const PX = [...SX, CHEST]
/** the chute runs down from a post on the right and drops each thing on a low tray */
const TOP: Pt = [1138, 300], END: Pt = [1016, 424], TRAY: Pt = [1000, 470]
const LAND: Pt = [TRAY[0], TRAY[1] - 38]
const WORKER: Pt = [1072, 586]
/** names: on the sheds' boards and above the chest; on a phone they go on the sand in two staggered rows */
const NAME: Pt[] = [[SX[0], 388], [SX[1], 388], [SX[2], 388], [CHEST, 396]]
const NAME_TALL: Pt[] = [[SX[0], 576], [SX[1], 724], [SX[2], 576], [CHEST + 44, 724]]

/** A split-bamboo chute on two crossed legs, a post at its head with the morning's pile, and a low tray at its foot. */
function chute(n: number) {
  const b = bamboo(TOP, END, 15)
  const [tx, ty] = TRAY
  const pile = s('g', { class: 'p3-chute-pile' },
    ...Array.from({ length: n }, (_, k) => s('rect', { class: 'p3-in-paper', x: TOP[0] - 14 + (k % 2) * 3, y: TOP[1] - 18 - k * 3.4, width: 28, height: 10, rx: 1 })))
  const legs = brushD([[1062, GY + 18], [1094, 344]], 3, 0.05, 0.1, 0.5, 0.05) + brushD([[1100, GY + 16], [1066, 352]], 3, 0.05, 0.1, 0.5, 0.05)
  return {
    pile,
    g: s('g', { class: 'p3-chute' },
      s('ellipse', { class: 'p3-shadow', cx: tx + 6, cy: ty + 3, rx: 52, ry: 5 }),
      tone(legs + brushD([[TOP[0] + 4, GY + 14], [TOP[0] + 2, TOP[1] + 4]], 6, 0.03, 0.1, 0.6, 0.05), 'k', 0.8),
      tone(b.culm, 'k', 0.7),
      tone(brushD([[TOP[0] - 2, TOP[1] - 5], [END[0] - 2, END[1] - 5]], 2, 0.05, 0.1, 0.4, 0.05), 'k', 0.3),
      tone(b.nodes, 'k', 0.55),
      pile,
      s('rect', { class: 'p3-tray', x: tx - 42, y: ty - 16, width: 84, height: 16, rx: 2 }),
      tone(brushD([[tx - 44, ty - 16], [tx + 44, ty - 17]], 2.4, 0.05, 0.1, 0.5, 0.05) + brushD([[tx - 44, ty], [tx + 44, ty]], 2, 0.05, 0.1, 0.4, 0.05), 'k', 0.8)),
  }
}

/**
 * Sort the morning's things into the plot, one at a time: each comes down the bamboo chute and Mai sends it to
 * the originals (look only), the references, the finished work, or the locked chest outside the fence.
 */
export function shedsScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker()
  const sheds = SX.map((x) => shed(x))
  const box = chest(CHEST, 480)
  const piles = PX.map(() => s('g', { class: 'p3-pile' }))
  const ch = chute(S.cards.length)
  const st = stage(ctx, {
    cls: 'p3-sheds-scene', band: [270, 1160], aria: S.aria,
    art: [backdrop({ fence: [[-400, 290], [940, 1600]], maple: true }), fenceRun(420, 900, 21),
      ...SX.flatMap((x, i) => [sheds[i], board(x, 376, 96, 24)]), box, ...piles, ch.g, wk],
  })
  const v = voice(st)
  const places = S.places.map((p, i) => {
    const b = spot(p.name, '', '', `${p.name}: ${p.hint}`)
    b.addEventListener('click', () => send(i))
    return b
  })
  const hints = S.places.map((p) => inked('', p.hint, 'p3-under'))
  st.onFit((tall) => {
    places.forEach((b, i) => {
      b.classList.toggle('on-board', !tall && i < 3)
      st.put(b, ...(tall ? NAME_TALL : NAME)[i])
      st.put(hints[i], (tall ? NAME_TALL : NAME)[i][0], tall ? NAME_TALL[i][1] + 22 : GY + 14)
    })
    placeAt(wk, ...WORKER, 1.2)
    edge = tall ? 990 : Infinity
  })

  const slip = h('p', { class: 'p3-slip' })
  const art = [...sheds, box]
  let cur = -1, busy = false
  // on a phone the chute's head is at the screen's edge: the slip keeps inside it
  let edge = Infinity
  const at = (el: HTMLElement, p: Pt, fly: boolean) => {
    el.classList.toggle('is-fly', fly && !ctx.reduced)
    st.put(el, Math.min(p[0], edge), p[1])
  }

  // the next thing slides down the chute onto the tray
  function next() {
    cur++
    v.kicker(fill(S.count, { n: cur + 1, total: S.cards.length }))
    ch.pile.lastElementChild?.remove()
    slip.textContent = S.cards[cur].t
    slip.className = 'p3-slip is-chute'
    at(slip, TOP, false)
    void slip.offsetWidth
    slip.classList.remove('is-chute')
    at(slip, LAND, true)
    later(() => (busy = false), ctx.reduced ? 0 : 460)
  }

  function send(to: number) {
    if (busy || cur >= S.cards.length) return
    busy = true
    const c = S.cards[cur]
    ctx.chime('tap')
    at(slip, [PX[to], GY - 44], true)
    const t = ctx.reduced ? 0 : 560
    if (to !== c.a) {
      // it bumps the wrong door and comes back to the tray
      later(() => {
        slip.classList.add('is-bump')
        v.say(`${S.wrong} ${c.why}`, 'wk', 'no')
        ctx.chime('low')
        ctx.prompt(S.prompt, 'wrong')
      }, t)
      later(() => {
        slip.classList.remove('is-bump')
        at(slip, LAND, true)
        busy = false
      }, t + (ctx.reduced ? 0 : 520))
      return
    }
    later(() => {
      slip.classList.add('is-in')
      const n = piles[to].childElementCount
      if (to < 3) piles[to].append(s('rect', { class: 'p3-in-paper', x: PX[to] - 13 + (n % 2) * 3, y: GY - 12 - n * 5, width: 26, height: 9, rx: 1 }))
      art[to].classList.remove('is-catch')
      void art[to].getBoundingClientRect()
      art[to].classList.add('is-catch')
      v.say(c.why, 'wk', 'yes')
      ctx.chime('ok')
      if (cur < S.cards.length - 1) return later(next, ctx.reduced ? 0 : 650)
      slip.hidden = true
      v.kicker('')
      v.say(S.done, 'wk', 'yes')
      st.root.classList.add('is-done')
      ctx.prompt(S.prompt, 'ok')
      ctx.insight(asFact(S.insight), asDetail(S.detail))
    }, t)
  }

  busy = true
  next()
  v.say(S.open, 'wk')
  ctx.prompt(S.prompt)
}
