import { s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, board, brushD, fenceRun, gatePosts, house, incense, tone, wash, worker } from '../../ui/part3/art'
import { asDetail, asFact, inked, moveTo, spot, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const D = T.doors
const X0 = 392, W = 124
const room = (i: number) => X0 + W * (i + 0.5)
const GATE: [number, number] = [244, 344]
const PLOT: [number, number] = [814, 994]
const SIGN: Pt = [862, 392]
const START: Pt = [574, 590]
const GARDEN: Pt = [968, 486]
const INCENSE: Pt = [722, 604]
/** where each door's name is written: the gate's board, the three curtains, the plot's sign */
const NAMES: Pt[] = [[(GATE[0] + GATE[1]) / 2, 357], [room(0), 336], [room(1), 336], [room(2), 336], SIGN]
/** on a phone the curtains keep their names (smaller, on two lines); the gate's and the plot's go on the sand under them */
const NAMES_TALL: Pt[] = [[334, 512], NAMES[1], NAMES[2], NAMES[3], [820, 512]]

/** A noren: a split cloth hung in a doorway from a rod; it lifts when someone walks through. */
function noren(cx: number, w: number) {
  const l = cx - w / 2, r = cx + w / 2, top = 302, bot = 382
  const panel = (a: number, b: number) => s('path', { class: 'p3-noren-cloth p3-noren-panel', d: `M${a} ${top}H${b}V${bot - 4}Q${(a + b) / 2} ${bot + 3} ${a} ${bot}Z` })
  return s('g', { class: 'p3-noren' },
    panel(l, cx - 2), panel(cx + 2, r),
    tone(brushD([[l - 8, top], [r + 8, top - 1]], 3.4, 0.04, 0.06, 0.5, 0.05), 'k', 0.85))
}

/** What is inside each room: family photos on the wall, a desk of papers, a heap of downloads. */
function insides() {
  const x0 = room(0), x1 = room(1), x2 = room(2)
  const frame = s('g', { class: 'p3-frame' },
    s('rect', { class: 'p3-frame-face', x: x0 - 22, y: 396, width: 44, height: 34 }),
    tone(brushD([[x0 - 9, 426], [x0 - 9, 414]], 6, 0.1, 0.1, 0.6, 0) + brushD([[x0 + 7, 426], [x0 + 7, 410]], 7, 0.1, 0.1, 0.6, 0), 'k', 0.6),
    tone(`M${x0 - 12} 408a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM${x0 + 4} 404a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z`, 'k', 0.7))
  const loose = s('rect', { class: 'p3-loose', x: x1 + 6, y: 422, width: 26, height: 18, rx: 1 })
  const papers = s('g', null,
    tone(`M${x1 - 36} 446h72v16h-72Z`, 'k', 0.3),
    ...[0, 1, 2, 3].map((k) => s('rect', { class: 'p3-prop-paper', x: x1 - 30 + k * 4, y: 438 - k * 5, width: 34, height: 8, rx: 1 })),
    loose)
  const heap = s('g', null,
    s('rect', { class: 'p3-prop-box', x: x2 - 34, y: 430, width: 40, height: 30, rx: 2 }),
    s('rect', { class: 'p3-prop-box', x: x2 + 2, y: 440, width: 32, height: 20, rx: 2 }),
    s('rect', { class: 'p3-prop-box', x: x2 - 22, y: 410, width: 30, height: 22, rx: 2 }),
    ...[0, 1, 2].map((k) => s('rect', { class: 'p3-prop-photo', x: x2 - 6 + k * 9, y: 422 - k * 3, width: 16, height: 20, rx: 1.5, transform: `rotate(${k * 9 - 9} ${x2 + k * 9} 432)` })))
  return { frame, loose, papers, heap }
}

/** The garden plot to the right: a low fence, a sign on a post, the month's product photos drying on a low bench. */
function plot() {
  const [a, b] = PLOT, mid = (a + b) / 2, bx = b - 62
  const photos = s('g', { class: 'p3-photos' },
    tone(brushD([[bx - 40, 452], [bx + 40, 451]], 4, 0.03, 0.05, 0.6, 0.05) + brushD([[bx - 32, 453], [bx - 33, 472]], 3, 0.05, 0.1, 0.5, 0) + brushD([[bx + 32, 453], [bx + 33, 472]], 3, 0.05, 0.1, 0.5, 0), 'k', 0.8),
    ...[0, 1, 2, 3].map((k) => s('rect', { class: 'p3-prop-photo', x: bx - 36 + k * 18, y: 424 - (k % 2) * 4, width: 17, height: 24, rx: 1.5 })))
  return s('g', { class: 'p3-plot' },
    wash(tone(`M${a - 20} 474Q${mid} 466 ${b + 20} 474L${b + 30} 500Q${mid} 508 ${a - 30} 500Z`, 'k', 0.06)),
    fenceRun(a, b, 13),
    tone(brushD([[SIGN[0], 476], [SIGN[0] + 1, 412]], 5, 0.03, 0.1, 0.6, 0.05), 'k', 0.8),
    board(SIGN[0], SIGN[1] - 23, 128, 46),
    photos)
}

/**
 * Opening: Mai's house has a gate for the whole house, a curtain on every room, and the garden plot where this
 * morning's photos are. Lift one curtain for the worker; the incense burns down while he looks.
 */
export function doorsScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker()
  const hs = house(X0, W, 3)
  // the rooms stand open behind their curtains (no sliding doors here)
  hs.doors.forEach((d) => d.remove())
  const curtains = [0, 1, 2].map((i) => noren(room(i), W - 24))
  const inn = insides()
  hs.insides[0].append(inn.frame)
  hs.insides[1].append(inn.papers)
  hs.insides[2].append(inn.heap)
  const burn = incense(...INCENSE, 84)
  const st = stage(ctx, {
    cls: 'p3-doors-scene', band: [210, 1010], aria: D.aria,
    art: [backdrop({ fence: [[-400, GATE[0] - 10], [GATE[1] + 10, X0 - 14], [PLOT[1] + 10, 1600]], maple: true }),
      gatePosts(...GATE), board((GATE[0] + GATE[1]) / 2, 336, 104, 42), hs.g, ...curtains, plot(), burn.g, wk],
  })
  moveTo(wk, ...START, 1.25)
  const v = voice(st)
  v.task(D.job)
  const incenseName = inked('', D.incense, 'p3-under')

  let run = 0, solved = false
  const doors = D.doors.map((d, i) => {
    const onCloth = i >= 1 && i <= 3
    const b = spot(onCloth ? D.rooms[i - 1] : d.name, '', onCloth ? 'on-cloth' : '', `${d.name}: ${d.hint}`)
    b.setAttribute('aria-pressed', 'false')
    b.addEventListener('click', () => go(i))
    return b
  })
  // the gate and the plot say what they hold under them; a curtain's name says it already
  const hints = [inked('', D.doors[0].hint, 'p3-under'), inked('', D.doors[4].hint, 'p3-under')]
  st.onFit((tall) => {
    doors.forEach((b, i) => {
      b.classList.toggle('on-board', !tall && (i === 0 || i === 4))
      st.put(b, ...(tall ? NAMES_TALL : NAMES)[i])
    })
    st.put(hints[0], tall ? 334 : NAMES[0][0], tall ? 536 : 488)
    // wide: the incense's words beside it, so the summary under a short screen never cuts them
    st.put(incenseName, ...((tall ? [INCENSE[0], INCENSE[1] + 22] : [INCENSE[0] + 104, INCENSE[1] - 16]) as Pt))
    st.put(hints[1], tall ? 820 : SIGN[0] + 52, tall ? 536 : 488)
  })

  function reset() {
    curtains.forEach((c) => c.classList.remove('is-up'))
    doors.forEach((b) => b.classList.remove('is-up'))
    inn.frame.classList.remove('is-tilt')
    inn.loose.classList.remove('is-moved')
    st.root.classList.remove('is-done')
    burn.burn(1, 0)
    wk.classList.remove('is-carry', 'is-bump', 'is-walk', 'is-asking', 'is-in')
    moveTo(wk, ...START, 1.25)
  }
  // a walk is a list of stops; each stop may lift a curtain or disturb something
  function walk(stops: [Pt, (() => void)?][], left: number, end: () => void) {
    const id = ++run, step = ctx.reduced ? 0 : 720
    burn.burn(left, step * stops.length)
    wk.classList.add('is-walk')
    stops.forEach(([p, f], k) => later(() => id === run && (moveTo(wk, ...p, 1.25), f?.()), step * k + (ctx.reduced ? 0 : 60)))
    later(() => {
      if (id !== run) return
      wk.classList.remove('is-walk', 'is-in')
      end()
    }, step * stops.length + (ctx.reduced ? 0 : 300))
  }
  // into a room: the curtain lifts and he goes behind it; on the way out it falls back
  const lift = (i: number, up: boolean) => {
    curtains[i].classList.toggle('is-up', up)
    doors[i + 1].classList.toggle('is-up', up)
    wk.classList.toggle('is-in', up)
  }
  const at = (i: number): Pt => [room(i), 494]
  const through = (r: number, f?: () => void): [Pt, (() => void)?][] => [[at(r), () => lift(r, true)], [at(r), () => (f?.(), lift(r, false))]]

  function go(i: number) {
    const d = D.doors[i]
    doors.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)))
    reset()
    v.clear()
    ctx.chime('tap')
    const end = () => {
      v.say(d.say, 'wk', d.mark === 2 ? 'yes' : d.mark === 1 ? 'ask' : 'no')
      ctx.chime(d.mark === 2 ? 'ok' : 'low')
      if (d.mark < 2) return ctx.prompt(D.again, 'wrong')
      st.root.classList.add('is-done')
      if (solved) return
      solved = true
      ctx.insight(asFact(D.insight), asDetail(D.detail))
    }
    if (i === 0) walk([[[GATE[1] - 30, 520]], ...through(0, () => inn.frame.classList.add('is-tilt')), ...through(1, () => inn.loose.classList.add('is-moved')), ...through(2), [GARDEN], [START]], 0.14, end)
    else if (i === 4) walk([[[770, 540]], [GARDEN]], 0.9, end)
    else {
      const r = i - 1
      const f = r === 0 ? () => inn.frame.classList.add('is-tilt') : r === 1 ? () => (inn.loose.classList.add('is-moved'), wk.classList.add('is-bump')) : () => wk.classList.add('is-carry')
      walk([...through(r, f), [START]], [0.52, 0.5, 0.56][r], end)
    }
  }

  v.say(D.open, 'wk')
  ctx.prompt(D.prompt)
}
