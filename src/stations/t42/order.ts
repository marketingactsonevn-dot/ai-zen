import { fill, s } from '../../core/dom'
import { stroke, type Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, board, brushD, gate, mai, shop, tone, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, inked, moveTo, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const O = T.order
/** 0 blocked · 1 asks · 2 does it · 3 asks (no sign mentions it) */
type Outcome = 0 | 1 | 2 | 3

/** The worker reads the signs top to bottom and stops at the first that matches: Never, then Ask me first, then Just do it. */
export function decide(hits: boolean[]): { outcome: Outcome; at: number } {
  const at = hits.findIndex(Boolean)
  return at < 0 ? { outcome: 3, at: -1 } : { outcome: at as Outcome, at }
}

const GATE: Pt = [740, 470], WORKER: Pt = [630, 560], MAI: Pt = [910, 536]
/** three boards hung one under another from the post's arm, read from the top */
// they hang low, from just under the voice down to the ground, so a two-line reply never covers the top one;
// on a phone the words are larger than the world, so the boards grow (taller, wider, starting higher in the open sky)
const WIDE = { SX: 420, BW: 200, BH: 60, TOP: [282, 356, 430] }
const TALL = { SX: 470, BW: 300, BH: 108, TOP: [150, 272, 394] }
const geo = (tall: boolean) => (tall ? TALL : WIDE)
const signAt = (i: number, tall: boolean): Pt => [geo(tall).SX, geo(tall).TOP[i] + geo(tall).BH / 2]
/** "also matches" is inked beside the board it belongs to, between the post and the gate (on a phone the dimmed board says it) */
const alsoAt = (i: number): Pt => [WIDE.SX + WIDE.BW / 2 + 70, WIDE.TOP[i] + WIDE.BH / 2]

/** The post with its arm; the three boards hang from it by their cords. */
function post(tall: boolean) {
  const { SX, BW, BH, TOP } = geo(tall)
  const x = SX - BW / 2 - 16
  return [
    tone(brushD([[x, 496], [x + 1, TOP[0] - 22]], 8, 0.03, 0.06, 0.6, 0.08) + brushD([[x - 8, TOP[0] - 16], [SX + BW / 2 + 8, TOP[0] - 18]], 5, 0.04, 0.1, 0.5, 0.06), 'k', 0.82),
    ...TOP.map((y) => board(SX, y, BW, BH)),
  ]
}

/** Inside the gate: three signs read in order, so a job that is both allowed and forbidden is blocked. Guess, then watch. */
export function orderScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const gt = gate()
  const wk = worker()
  const mi = mai('is-cup')
  const dx = GATE[0] - 680
  const postG = s('g', { class: 'p3-order-post' })
  const rope = s('path', { class: 'p3-block', d: stroke([[586 + dx, 404], [680 + dx, 422], [774 + dx, 402]], 7, 0.1, 0.1, 0.7) + stroke([[672 + dx, 422], [664 + dx, 452]], 3, 0.1, 0.4, 0.4) + stroke([[688 + dx, 422], [696 + dx, 452]], 3, 0.1, 0.4, 0.4) })
  const st = stage(ctx, {
    cls: 'p3-order-scene', band: [290, 960], aria: O.aria,
    art: [backdrop({ fence: [[-400, GATE[0] - 132], [GATE[0] + 132, 1600]], path: [GATE[0], 492] }), shop(960, 400),
      s('g', { transform: `translate(${GATE[0]} ${GATE[1]}) scale(.86)` }, gt.g),
      postG, rope, mi, wk],
  })
  moveTo(wk, ...WORKER)
  moveTo(mi, ...MAI)
  const v = voice(st)
  const signs = O.boards.map((b, i) => inked(b.name, b.rule, `on-board p3-sign s${i}`))
  const notes = O.boards.map(() => inked('', O.alsoMatch, 'p3-also'))
  st.onFit((tall) => {
    postG.replaceChildren(...post(tall))
    signs.forEach((el, i) => st.put(el, ...signAt(i, tall)))
    notes.forEach((el, i) => st.put(el, ...alsoAt(i)))
  })
  notes.forEach((n) => (n.hidden = true))

  // three guesses: Blocked, Asks you, Does it (a job no sign mentions also ends in "Asks you")
  const guesses = [0, 1, 2].map((g) => act(O.outcomes[g], () => guess(g)))
  const next = act(O.next, () => show(cur + 1))
  let cur = -1, busy = false

  function reset() {
    signs.forEach((p) => p.classList.remove('is-hit', 'is-also', 'is-read'))
    notes.forEach((n) => (n.hidden = true))
    gt.g.classList.remove('is-open')
    rope.classList.remove('is-on')
    moveTo(wk, ...WORKER)
    wk.classList.remove('is-asking', 'is-in')
  }

  function show(i: number) {
    cur = i
    busy = false
    reset()
    v.kicker(fill(O.count, { n: i + 1, total: O.tasks.length }))
    v.task(O.tasks[i].t)
    if (i) v.clear()
    wk.classList.add('is-carry')
    v.acts(...guesses)
    guesses[0].focus({ preventScroll: true })
    ctx.prompt(O.prompt)
  }

  function guess(g: number) {
    if (busy) return
    busy = true
    v.acts()
    const { outcome, at } = decide(O.tasks[cur].hits)
    const last = at < 0 ? O.boards.length - 1 : at
    // the worker reads down the post, one board at a time, until one fits
    const read = (k: number) => {
      signs.forEach((el, n) => el.classList.toggle('is-read', n === k))
      if (k < last) return void (ctx.reduced ? read(k + 1) : later(() => read(k + 1), 560))
      later(() => reveal(g, outcome, at), ctx.reduced ? 0 : 440)
    }
    ctx.chime('tap')
    later(() => read(0), ctx.reduced ? 0 : 200)
  }

  function reveal(g: number, outcome: Outcome, at: number) {
    const tk = O.tasks[cur]
    signs.forEach((el) => el.classList.remove('is-read'))
    if (at >= 0) signs[at].classList.add('is-hit')
    // the boards below the one that stopped the worker: a match there was never reached
    tk.hits.forEach((hit, n) => {
      if (hit && at >= 0 && n > at) (signs[n].classList.add('is-also'), (notes[n].hidden = st.portrait()))
    })
    wk.classList.remove('is-carry')
    if (outcome === 0) rope.classList.add('is-on')
    if (outcome === 1 || outcome === 3) {
      wk.classList.add('is-asking')
      gt.bell.classList.remove('is-ring')
      void gt.bell.getBoundingClientRect()
      gt.bell.classList.add('is-ring')
    }
    if (outcome === 2) {
      gt.g.classList.add('is-open')
      later(() => (moveTo(wk, GATE[0], GATE[1] + 4), wk.classList.add('is-in')), ctx.reduced ? 0 : 450)
    }
    const right = g === (outcome === 3 ? 1 : outcome)
    v.say(right ? tk.say : `${O.miss} ${tk.say}`, 'wk', right ? 'yes' : 'no')
    ctx.chime(right ? 'ok' : 'low')
    later(() => {
      if (cur < O.tasks.length - 1) {
        v.acts(next)
        return next.focus({ preventScroll: true })
      }
      ctx.prompt(O.prompt, 'ok')
      ctx.insight(asFact(O.insight), asDetail(O.detail))
    }, ctx.reduced ? 0 : 900)
  }

  v.say(O.open, 'wk')
  show(0)
}
