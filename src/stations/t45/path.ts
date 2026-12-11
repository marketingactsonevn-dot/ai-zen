import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, tone, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, moveTo, paper, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { pole } from '../t44/art'
import { display, socket, SUN } from './art'
import { SLOTS, T } from './content'

const P = T.path
/** the six sockets, zigzagging from the worker toward the shelf */
const XS = [430, 512, 594, 676, 758, 840], YS = [584, 510, 584, 510, 584, 510]
const START: Pt = [372, 516], END: Pt = [960, 500]
/** the line the sentence pieces hang from, and where each piece hangs */
const LINE = 350, FRAG_X = [520, 740]
/** which of the two pieces is the good one, slot by slot (so it is not always on the same side) */
const FLIP = [0, 1, 1, 0, 1, 0]

/** Lay the six stones of an instruction; send the worker down the path whenever you like, and he stops at the first gap. */
export function pathScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const ms = (n: number) => (ctx.reduced ? 0 : n)
  const wk = worker()
  const socks = XS.map((x, i) => socket(x, YS[i], 11 + i * 5))
  // a phone has sky to spare: the line is strung higher there, so the hung pieces never reach the stones' names
  const hang = (y: number) => s('g', { class: 'p3-hangline' },
    pole([400, 476], [401, y - 18], 7), pole([860, 476], [859, y - 18], 7),
    tone(brushD([[400, y - 4], [630, y + 12], [860, y - 4]], 1.4, 0.05, 0.05, 0.6, 0), 'k', 0.75))
  const lines = { wide: hang(LINE), tall: hang(LINE - 96) }
  const st = stage(ctx, {
    // the band leans right so the last stone's name stays on a phone screen
    cls: 'p3-path-scene', band: [340, 910], aria: P.aria,
    art: [backdrop({ sun: SUN, fence: [[-400, 360], [900, 1600]] }), display(920, 1120), lines.wide, lines.tall, ...socks.map((k) => k.g), wk],
  })
  placeAt(wk, ...START, 1.05)
  const v = voice(st)

  /** 0 empty · 1 the good piece · 2 the vague one */
  const state = [0, 0, 0, 0, 0, 0]
  let sel = 0, busy = false, done = false, gap = -1
  const laid = () => state.filter(Boolean).length

  const slots = SLOTS.map((name, i) => {
    const b = h('button', { type: 'button', class: 'p3-inked p3-spot p3-slot', 'aria-pressed': 'false', onClick: () => choose(i) }, h('b', null, name))
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') return e.preventDefault(), frags[e.key === 'ArrowUp' ? 0 : 1].focus()
      if (!d) return
      e.preventDefault()
      const k = (i + d + 6) % 6
      choose(k)
      slots[k].focus()
    })
    st.put(b, XS[i], YS[i] + 34)
    return b
  })
  const frags = [0, 1].map((k) => {
    const b = paper('', 'p3-frag')
    b.addEventListener('click', () => lay(k))
    return b
  })
  st.onFit((tall) => {
    lines.wide.style.display = tall ? 'none' : ''
    lines.tall.style.display = tall ? '' : 'none'
    frags.forEach((b, k) => st.put(b, FRAG_X[k], LINE - (tall ? 96 : 0) + 10 + (k ? 2 : 6)))
  })
  const go = act(P.go, () => send())

  function show() {
    slots.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === sel))
      b.classList.toggle('is-laid', state[i] === 1)
      b.classList.toggle('is-cracked', state[i] === 2)
      b.classList.toggle('is-gap', i === gap)
      b.setAttribute('aria-label', `${SLOTS[i]}: ${state[i] === 1 ? P.slots[i].good : state[i] === 2 ? `${P.cracked}, ${P.slots[i].vague}` : P.empty}`)
    })
    socks.forEach((k, i) => k.set(state[i], i === gap))
    frags.forEach((b, k) => {
      const good = (k ^ FLIP[sel]) === 0
      b.querySelector('span')!.textContent = good ? P.slots[sel].good : P.slots[sel].vague
      b.setAttribute('aria-pressed', String(state[sel] === (good ? 1 : 2)))
    })
    v.task(fill(P.pick, { slot: SLOTS[sel] }), fill(P.count, { n: laid() }))
  }

  function choose(i: number) {
    if (busy || done) return
    sel = i
    show()
  }

  function lay(k: number) {
    if (busy || done) return
    state[sel] = (k ^ FLIP[sel]) === 0 ? 1 : 2
    if (gap === sel) gap = -1
    ctx.chime('tap')
    // the next place still empty, if any
    const next = state.findIndex((x, i) => !x && i > sel)
    const first = state.indexOf(0)
    if (next >= 0) sel = next
    else if (first >= 0) sel = first
    show()
    ctx.prompt(laid() === 6 ? P.promptGo : P.prompt)
  }

  /** The worker walks stone by stone and stops before the first place that is empty or cracked. */
  function send() {
    if (busy || done) return
    busy = true
    gap = -1
    show()
    st.root.classList.add('is-walking')
    wk.classList.remove('is-asking')
    placeAt(wk, ...START, 1.05)
    const stop = state.findIndex((x) => x !== 1)
    const steps = stop < 0 ? 6 : stop
    wk.style.transitionDuration = ctx.reduced ? '0s' : '.42s'
    wk.classList.add('is-walk', 'is-carry')
    for (let j = 0; j < steps; j++) later(() => moveTo(wk, XS[j], YS[j] - 4, 1.05), ms(80 + j * 440))
    if (stop < 0) later(() => moveTo(wk, ...END, 1.05), ms(80 + 6 * 440))
    later(() => {
      wk.classList.remove('is-walk')
      wk.style.transitionDuration = ''
      st.root.classList.remove('is-walking')
      busy = false
      if (stop < 0) return finish()
      gap = stop
      sel = stop
      show()
      wk.classList.add('is-asking')
      const more = state.filter((x, i) => x !== 1 && i !== stop).length
      v.say(more ? `${P.slots[stop].miss} ${fill(P.more, { n: more })}` : P.slots[stop].miss, 'wk', 'no')
      ctx.chime('low')
      ctx.prompt(P.promptAgain, 'wrong')
    }, ms(80 + (steps + (stop < 0 ? 1 : 0)) * 440 + 300))
  }

  function finish() {
    done = true
    st.root.classList.add('is-done')
    show()
    v.task(P.job, fill(P.count, { n: 6 }))
    v.say(P.full, 'wk', 'yes')
    v.acts()
    ctx.chime('ok')
    ctx.insight(asFact(P.insight), asDetail(P.detail))
  }

  v.task(P.job, P.kicker)
  show()
  v.kicker(P.kicker)
  v.say(P.job, 'mai')
  v.acts(go)
  ctx.prompt(P.prompt)
}
