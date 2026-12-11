import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, basket, brushD, shop, stone, tone, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, inked, moveTo, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const B = T.baskets
const PY = 528
/** the two forks (a sign at each), and the basket at the end of each way: Never, Ask me first, Just do it */
const FORK = [510, 720]
const BASKET: Pt[] = [[600, 612], [810, 612], [950, 572]]
/** basket index for each way, in the order the path meets them */
const WAY = [2, 1, 0]
const WORKER: Pt = [342, 566]
/** where the paper waits: on the path at each fork (high in the sky on a phone, where it is larger than the path) */
const at = (k: number, tall: boolean): Pt => [k < 0 ? 390 : FORK[k], tall ? 150 : 500]
/** a sign's words: on its board, or on a phone (where they would not fit the board) just above it */
// on a phone the two signs stand side by side, their words folded narrow (the far one a breath higher)
const signAt = (k: number, tall: boolean): Pt => (tall ? [FORK[k] + (k ? 24 : -20), 330 - k * 24] : [FORK[k] + 2, 418])

/** A post with an arm, and a wooden sign hung from the arm by two cords. */
function signpost(x: number) {
  const y = 384
  return s('g', { class: 'p3-signpost' },
    tone(brushD([[x - 58, PY + 6], [x - 57, y - 10]], 5, 0.03, 0.08, 0.6, 0.08) + brushD([[x - 66, y - 4], [x + 72, y - 6]], 4, 0.04, 0.1, 0.5, 0.06), 'k', 0.82),
    tone(brushD([[x - 46, y - 4], [x - 46, y + 10]], 1, 0.1, 0.1, 0.5, 0) + brushD([[x + 52, y - 5], [x + 52, y + 10]], 1, 0.1, 0.1, 0.5, 0), 'k', 0.7),
    s('rect', { class: 'p3-board-wood', x: x - 64, y: y + 10, width: 132, height: 48, rx: 2 }),
    tone(brushD([[x - 64, y + 58], [x + 68, y + 57]], 2, 0.05, 0.1, 0.5, 0.05), 'k', 0.6))
}

/** A row of flat stepping stones from a to b. */
function stones(a: Pt, b: Pt, n: number, seed: number) {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n
    return stone(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 17 - (i % 2) * 2, 6, seed + i)
  })
}

/**
 * Nine everyday jobs go down a path that forks twice. The first sign asks about money, passwords and harm that can't
 * be undone (Never); the second about leaving the garden or being hard to undo (Ask me first); the rest is Just do it.
 */
export function basketsScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker()
  const arts = BASKET.map(([x, y], i) => {
    const g = basket(i === 0)
    g.style.transform = `translate(${x}px, ${y}px) scale(.74)`
    return g
  })
  const inside = arts.map(() => s('g', { class: 'p3-basket-fill' }))
  arts.forEach((g, i) => g.insertBefore(inside[i], g.querySelector('.p3-basket-body')))
  const path = s('g', { class: 'p3-path' },
    ...stones([370, PY + 14], [920, PY + 30], 13, 3),
    ...stones([FORK[0] + 10, PY + 30], [BASKET[0][0] - 20, BASKET[0][1] - 10], 2, 41),
    ...stones([FORK[1] + 10, PY + 34], [BASKET[1][0] - 20, BASKET[1][1] - 10], 2, 53))
  const st = stage(ctx, {
    cls: 'p3-baskets-scene', band: [290, 1010], aria: B.aria,
    art: [backdrop({ fence: [[-400, 1600]], maple: true }), shop(-120, 360), path, ...FORK.map(signpost), ...arts, wk],
  })
  moveTo(wk, ...WORKER)
  const v = voice(st)
  const signs = B.signs.map((t) => inked(t, '', 'on-board p3-sign'))
  // the baskets' names under them: Never, Ask me first, Just do it, in the order the path meets them
  const names = WAY.map((b) => inked(B.baskets[b].name, '', `p3-basket-name b${b}`))
  const slip = h('p', { class: 'p3-slip' })
  const yes = act(B.yes, () => answer(true)), no = act(B.no, () => answer(false))
  let cur = -1, fork = -1, busy = true, dropping = false
  st.onFit((tall) => {
    signs.forEach((el, k) => (el.classList.toggle('on-board', !tall), st.put(el, ...signAt(k, tall))))
    names.forEach((el, k) => st.put(el, BASKET[k][0], BASKET[k][1] + 24))
    if (cur >= 0 && !dropping) st.put(slip, ...at(fork, tall))
  })

  const go = (p: Pt) => {
    slip.classList.toggle('is-fly', !ctx.reduced)
    st.put(slip, ...p)
  }
  const ask = (k: number) => {
    fork = k
    signs.forEach((el, i) => el.classList.toggle('is-on', i === k))
    go(at(k, st.portrait()))
    v.task(B.q[k])
    later(() => {
      busy = false
      v.acts(yes, no)
    }, ctx.reduced ? 0 : 520)
  }

  function next() {
    cur++
    // a new paper: last paper's reason gives way, so the question reads straight into Yes / No
    if (cur) v.clear()
    v.kicker(fill(B.count, { n: cur + 1, total: B.cards.length }))
    slip.textContent = B.cards[cur].t
    slip.className = 'p3-slip is-wind'
    dropping = false
    st.put(slip, ...at(-1, st.portrait()))
    void slip.offsetWidth
    slip.classList.remove('is-wind')
    ask(0)
  }

  function answer(said: boolean) {
    if (busy) return
    const c = B.cards[cur]
    // the right answer at the first sign is "yes" only for a Never job; at the second only for an Ask job
    if (said !== (c.a === WAY[fork])) {
      slip.classList.remove('is-bump')
      void slip.offsetWidth
      slip.classList.add('is-bump')
      v.say(`${B.wrong} ${c.why}`, 'wk', 'no')
      ctx.chime('low')
      return ctx.prompt(B.prompt, 'wrong')
    }
    busy = true
    ctx.chime('tap')
    if (!said && fork === 0) return ask(1)
    drop(said ? fork : 2)
  }

  /** the paper goes down the way to its basket (k: 0 Never, 1 Ask, 2 Just do it, in path order) */
  function drop(k: number) {
    const c = B.cards[cur]
    dropping = true
    v.acts()
    signs.forEach((el) => el.classList.remove('is-on'))
    go([BASKET[k][0], BASKET[k][1] - 70])
    later(() => {
      slip.classList.add('is-in')
      const n = inside[k].childElementCount
      inside[k].append(s('rect', { class: 'p3-in-paper', x: -30 + (n % 3) * 18, y: -94 + (n % 2) * 5, width: 24, height: 28, rx: 2, transform: `rotate(${(n - 1) * 9} ${-18 + n * 16} -80)` }))
      arts[k].classList.remove('is-catch')
      void arts[k].getBoundingClientRect()
      arts[k].classList.add('is-catch')
      v.say(c.why, 'wk', 'yes')
      ctx.chime('ok')
      if (cur < B.cards.length - 1) return later(next, ctx.reduced ? 0 : 1500)
      slip.hidden = true
      v.kicker('')
      v.task('')
      v.say(B.done, 'wk', 'yes')
      ctx.prompt(B.prompt, 'ok')
      ctx.insight(asFact(B.insight), asDetail(B.detail))
    }, ctx.reduced ? 0 : 560)
  }

  v.say(B.open, 'wk')
  ctx.prompt(B.prompt)
  next()
}
