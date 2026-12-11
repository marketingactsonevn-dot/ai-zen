import { h, s } from '../../core/dom'
import { stroke, type Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, bamboo, shop, stranger as strangerArt, tone, worker } from '../../ui/part3/art'
import { asDetail, asFact, bubble, grab, inked, moveTo, paper, stage, timers } from '../../ui/part3/kit'
import { T } from './content'

const F = T.fence
/** The garden's edge runs from the back (by the little exit to the shop's own page) toward the viewer. */
const HOLES: Pt[] = [[724, 506], [736, 552], [748, 598], [760, 644], [772, 690]]
const BOX: Pt = [404, 486], WORKER: Pt = [540, 566], STRANGER: Pt = [900, 572], LETTER: Pt = [600, 632]
const EDGE = 700 // as far as the worker gets once the fence stands
const pileAt = (i: number): Pt => [420 + i * 26, 690 - (i % 2) * 8]

/** The fence: a hidden line in a letter fools the worker; only the fence keeps the customer list inside. */
export function fenceScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker()
  const list = s('g', { class: 'p3-list' },
    s('rect', { class: 'p3-list-box', x: -18, y: -22, width: 36, height: 24, rx: 3 }),
    s('path', { class: 'p3-list-lines', d: 'M-11 -15h22M-11 -10h22M-11 -5h15' }))
  const stranger = strangerArt()
  const posts = HOLES.map(([x, y]) => s('g', { class: 'p3-post-new', transform: `translate(${x} ${y})` },
    s('ellipse', { class: 'p3-hole', cx: 0, cy: 0, rx: 11, ry: 4 }),
    s('g', { class: 'p3-pole-up' }, tone(bamboo([0, 2], [1, -96], 9).culm, 'k', 0.85), tone(bamboo([0, 2], [1, -96], 9).nodes, 'pp', 0.75))))
  const rails = s('path', { class: 'p3-rails-new', d: [-64, -30].map((dy) => stroke(HOLES.map(([x, y]) => [x, y + dy] as Pt), 4, 0.02, 0.02, 0.8)).join('') })
  const exit = s('path', { class: 'p3-signpost p3-exit', d: stroke([[704, 470], [705, 420]], 6, 0.02, 0.05, 0.9) })
  const st = stage(ctx, {
    cls: 'p3-fence-scene', band: [340, 940], aria: F.aria,
    art: [backdrop({ fence: [[-400, 690]], maple: false }), shop(60, 380, false),
      s('path', { class: 'p3-lane', d: 'M800 470Q880 560 860 760H1400V470Z' }),
      exit, ...posts, rails, stranger, list, wk],
  })
  moveTo(wk, ...WORKER)
  moveTo(list, ...BOX)
  moveTo(stranger, ...STRANGER)
  const say = bubble(st, 'is-worker')
  const exitSign = inked(F.gateNote, '', 'p3-exit-words')
  exitSign.hidden = true
  st.put(exitSign, 704, 412)
  st.put(h('p', { class: 'p3-label' }, F.stranger), STRANGER[0], STRANGER[1] + 22)

  // the letter, and what it looks like opened: the order, then a line in white on white
  const hidden = h('span', { class: 'p3-hidden' }, F.hidden)
  const hiddenTag = h('p', { class: 'p3-hidden-tag', hidden: true }, F.hiddenTag)
  const card = h('article', { class: 'p3-letter', hidden: true }, h('p', { class: 'p2-eyebrow' }, F.from), h('p', null, F.body, ' ', hidden), hiddenTag)
  // the open letter sits over the fence, below the voice (which is quiet while the worker reads)
  st.put(card, 600, 300)
  const letter = paper(F.from, 'p3-envelope p3-keep')
  st.put(letter, ...LETTER)
  const pile = Array.from({ length: HOLES.length }, (_, i) => {
    const b = h('button', { type: 'button', class: 'p3-stake-btn p3-keep', hidden: true, 'aria-label': F.post })
    st.put(b, ...pileAt(i))
    return b
  })

  let stage1 = 0 // 0: no fence yet · 1: building · 2: fenced
  let busy = false
  // under the list box, kept left of the worker even when the insight below shrinks the stage; on a phone the worker
  // waits a little further right, so the larger label can step in from the screen's edge
  const listName = h('p', { class: 'p3-label' }, F.list)
  let home: Pt = WORKER
  st.onFit((tall) => {
    st.put(listName, BOX[0] + (tall ? 40 : -10), BOX[1] + 30)
    home = tall ? [WORKER[0] + 44, WORKER[1]] : WORKER
    if (!busy) moveTo(wk, ...home)
  })
  const planted = new Set<number>()
  const walk = (stops: [Pt, boolean][], end: () => void) => {
    const go = (k: number) => {
      if (k === stops.length) return (wk.classList.remove('is-walk'), end())
      const [[x, y], carry] = stops[k]
      wk.classList.add('is-walk')
      moveTo(wk, x, y)
      if (carry) moveTo(list, x + 16, y - 34)
      if (ctx.reduced) return go(k + 1)
      later(() => go(k + 1), 820)
    }
    go(0)
  }

  function read() {
    if (busy || stage1 === 1) return
    busy = true
    say.hide()
    letter.hidden = true
    card.hidden = false
    hidden.classList.remove('is-shown')
    hiddenTag.hidden = true
    later(() => (hidden.classList.add('is-shown'), (hiddenTag.hidden = false), ctx.chime('soft')), ctx.reduced ? 0 : 900)
    later(() => {
      card.hidden = true
      const out: [Pt, boolean][] = stage1 === 2
        ? [[[BOX[0] + 30, BOX[1] + 44], false], [[EDGE - 30, 590], true], [[EDGE - 12, 590], true], [[BOX[0] + 30, BOX[1] + 44], true]]
        : [[[BOX[0] + 30, BOX[1] + 44], false], [[EDGE, 590], true], [[STRANGER[0] - 40, STRANGER[1]], true]]
      walk(out, stage1 === 2 ? fenced : open)
    }, ctx.reduced ? 0 : 2600)
  }
  /** No fence: the list leaves the garden with the stranger. */
  function open() {
    if (!ctx.reduced) stranger.classList.add('is-off')
    moveTo(list, STRANGER[0] + 18, STRANGER[1] - 40)
    later(() => {
      moveTo(stranger, STRANGER[0] + 300, STRANGER[1])
      moveTo(list, STRANGER[0] + 318, STRANGER[1] - 40)
    }, ctx.reduced ? 0 : 500)
    say.say(F.outcomeOpen, [WORKER[0] + 200, WORKER[1] - 96], 'no')
    ctx.chime('low')
    later(() => {
      moveTo(wk, ...home)
      stage1 = 1
      busy = false
      // shown now, so placed now: a hidden stake has no size to keep inside the scene
      pile.forEach((b, i) => ((b.hidden = false), st.put(b, ...pileAt(i))))
      pile[0].focus({ preventScroll: true })
      ctx.prompt(F.promptFence, 'wrong')
    }, ctx.reduced ? 0 : 1600)
  }
  /** The fence stands: the worker is fooled all the same, but the list stays in the garden. */
  function fenced() {
    wk.classList.add('is-bump')
    later(() => wk.classList.remove('is-bump'), 600)
    moveTo(list, ...BOX)
    moveTo(wk, ...home)
    say.say(F.outcomeFenced, [WORKER[0] + 60, WORKER[1] - 96], 'yes')
    ctx.chime('ok')
    busy = false
    letter.hidden = false
    st.put(letter, ...LETTER)
    ctx.insight(asFact(F.insight), asDetail(F.detail))
  }

  function plant(i: number, hole = HOLES.findIndex((_, k) => !planted.has(k))) {
    if (stage1 !== 1 || hole < 0 || planted.has(hole)) return st.put(pile[i], ...pileAt(i))
    planted.add(hole)
    pile[i].hidden = true
    posts[hole].classList.add('is-up')
    ctx.chime('tap')
    const nextBtn = pile.find((b) => !b.hidden)
    if (nextBtn) return nextBtn.focus({ preventScroll: true })
    rails.classList.add('is-up')
    exit.classList.add('is-up')
    exitSign.hidden = false
    stage1 = 2
    say.hide()
    // Mai writes the list out again, and a new letter of the same kind arrives
    moveTo(stranger, ...STRANGER)
    stranger.classList.remove('is-off')
    moveTo(list, ...BOX)
    letter.hidden = false
    st.put(letter, ...LETTER)
    letter.focus({ preventScroll: true })
    ctx.prompt(F.promptAgain, 'ok')
  }
  pile.forEach((b, i) => grab(st, b, {
    tap: () => plant(i),
    drop: ([x, y]) => {
      if (!(x > 640)) return st.put(b, ...pileAt(i))
      let best = -1, d = 1e9
      HOLES.forEach(([hx, hy], k) => {
        const dd = Math.hypot(hx - x, hy - y)
        if (!planted.has(k) && dd < d) (best = k), (d = dd)
      })
      plant(i, best)
    },
  }))
  grab(st, letter, {
    tap: read,
    lift: () => !busy && stage1 !== 1,
    drop: ([x, y]) => (Math.abs(x - home[0]) < 110 && Math.abs(y - (home[1] - 40)) < 120 ? read() : st.put(letter, ...LETTER)),
  })
  say.say(F.open, [WORKER[0] + 20, WORKER[1] - 96])
  ctx.prompt(F.prompt)
}
