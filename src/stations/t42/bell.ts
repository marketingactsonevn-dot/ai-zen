import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, dry, f1, gate, mai, shop, tone, wash, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, bubble, moveTo, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const B = T.bell
/** The four jobs that are hard to undo (an email to everyone, a deletion, a post, a payment); 22 is the payment. */
const HARD = [17, 20, 21, 22]
const MONEY = 22
const READS = new Set([0, 1, 4, 7, 10, 12, 14, 16, 19, 23])
/** Mai reads the first five questions carefully; after that she says yes without reading. */
const CAREFUL = 5
const GOOD = 2
const N = B.tasks.length

type State = 'quiet' | 'read' | 'skim' | 'slip' | 'caught'

/** Which jobs the worker asks about at each tag (ask), and how each one ends (st). */
export function morning(level: number): { st: State; ask: boolean }[] {
  let asked = 0
  return B.tasks.map((_, i) => {
    const hard = HARD.includes(i)
    const ask = [true, !READS.has(i), hard, i === MONEY, false][level]
    if (!ask) return { ask, st: hard ? 'slip' : 'quiet' }
    asked++
    if (asked <= CAREFUL) return { ask, st: hard ? 'caught' : 'read' }
    return { ask, st: hard ? 'slip' : 'skim' }
  })
}

// the morning hangs on the votive rack: one slip per job, 6:00 at the left, noon at the right; a bead marks the hour
const LX = 340, LW = 420, LY = 604
const lineAt = (i: number): Pt => [LX + (i / (N - 1)) * LW, LY]
const sunAt = (t: number): Pt => [LX - 9 + (t / N) * (LW + 18), LY]
const clock = (i: number) => `${6 + Math.floor(i / 4)}:${String((i % 4) * 15).padStart(2, '0')}`
const GATE: Pt = [480, 470], WORKER: Pt = [566, 528], MAI: Pt = [700, 516]
const RING: Pt = [480, 366]
const overMai: Pt = [MAI[0] - 10, MAI[1] - 96], overWk: Pt = [WORKER[0] + 20, WORKER[1] - 96]

/** What flies off when a hard job slips through: paper cranes (the email), photos (the deletion), a notice (the post), coins. */
const FLY = ['M-9 2L0 -4L9 2L0 0Z', 'M-7 -5H7V5H-7Z', 'M-6 -8H6V8H-6Z', 'M0 -6A6 6 0 1 1 -0.01 -6Z']

/** Opening story: one morning of 24 jobs; ask about everything and Mai stops reading, ask about nothing and the hard ones slip. */
export function bellScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const gt = gate()
  const wk = worker()
  const mi = mai()
  const slips = B.tasks.map((_, i) => {
    const [x, y] = lineAt(i)
    return s('g', { class: `p3-line-slip${HARD.includes(i) ? ' is-hard' : ''}`, transform: `translate(${f1(x)} ${f1(y)})` },
      s('path', { class: 'p3-peg', d: 'M0 -4V3' }),
      s('rect', { x: -7, y: 2, width: 14, height: 20, rx: 1.5 }))
  })
  const flyLayer = s('g', { class: 'p3-fly' })
  // the votive rack the tags hang on: two posts, a beam, a small tiled roof with round tile-ends
  let ends = ''
  for (let x = 300; x <= 800; x += 12) ends += `M${x - 2.6} 591a2.6 2.3 0 1 0 5.2 0a2.6 2.3 0 1 0 -5.2 0Z`
  const rack = s('g', { class: 'p3-rack' },
    tone(brushD([[324, 684], [325, 584]], 9, 0.03, 0.06, 0.6, 0.08) + brushD([[776, 684], [775, 584]], 9, 0.03, 0.06, 0.6, 0.08), 'k', 0.78),
    dry(tone(brushD([[323, 682], [324, 590]], 5, 0.05, 0.1, 0.4, 0.3) + brushD([[775, 682], [774, 590]], 5, 0.05, 0.1, 0.4, 0.3), 'k2', 0.5)),
    tone(brushD([[300, 604], [800, 603]], 7, 0.05, 0.08, 0.5, 0.06), 'k', 0.8),
    wash(tone('M296 590L320 578H780L804 590Z', 'k', 0.22)),
    tone(brushD([[286, 590], [814, 589]], 2.4, 0.05, 0.05, 0.5, 0.06) + brushD([[320, 578], [780, 577]], 1.6, 0.05, 0.05, 0.5, 0.06), 'k', 0.7),
    tone(ends, 'k', 0.5))
  const st = stage(ctx, {
    // the voice carries five tags: on a phone the gate stands a little lower, under them
    cls: 'p3-bell-scene', band: [300, 790], aria: B.aria, sky: 0.85,
    art: [backdrop({ fence: [[-400, 342], [618, 1600]], sun: null }), shop(780, 420),
      s('g', { transform: `translate(${GATE[0]} ${GATE[1]})` }, gt.g),
      rack, ...slips, mi, wk, flyLayer],
  })
  moveTo(wk, ...WORKER)
  moveTo(mi, ...MAI)

  // the five rules are said in the voice; the one chosen hangs under the bell as a small wooden plaque
  const v = voice(st)
  v.task(B.ask)
  const tags = B.stops.map((t, i) => {
    const b = act(t, () => hang(i), 'p3-stop')
    b.setAttribute('aria-pressed', 'false')
    return b
  })
  v.acts(...tags)
  const ema = h('p', { class: 'p3-ema', 'aria-hidden': 'true' })
  // the sun waits out of the tab order until a tag hangs on the bell: there is no morning to look back on yet
  const sun = h('button', { type: 'button', class: 'p3-sunbtn p3-bead', role: 'slider', tabindex: -1, 'aria-label': B.sun, 'aria-valuemin': 0, 'aria-valuemax': N, 'aria-valuenow': 0 })
  const tick = h('p', { class: 'p3-clock p3-keep', 'aria-hidden': 'true' })
  const talkMai = bubble(st), talkWk = bubble(st, 'is-worker')
  st.put(sun, ...sunAt(0))

  let level = -1, shown = 0, run = 0, done = false
  const jobs = () => morning(level)

  /** Show the morning up to job n (exclusive): the line's colours, the tally, Mai's mood, the sun. No speech, no flights. */
  function upTo(n: number) {
    const js = jobs()
    let rung = 0, slipped = 0
    slips.forEach((g, i) => {
      g.setAttribute('class', `p3-line-slip${HARD.includes(i) ? ' is-hard' : ''}${i < n ? ` s-${js[i].st}` : ''}`)
      if (i < n && js[i].ask) rung++
      if (i < n && js[i].st === 'slip') slipped++
    })
    v.kicker(level < 0 ? '' : fill(B.tally, { rings: rung, slips: slipped }))
    mi.classList.toggle('is-tired', rung > CAREFUL)
    shown = n
    const p = sunAt(n)
    st.put(sun, ...p)
    sun.setAttribute('aria-valuenow', String(n))
    sun.setAttribute('aria-valuetext', n ? `${clock(n - 1)} · ${B.tasks[n - 1]} · ${B.rings}: ${rung} · ${B.slips}: ${slipped}` : '6:00')
    tick.textContent = n ? `${clock(n - 1)} · ${B.tasks[n - 1]}` : ''
    // the hour reads under the rope on a phone; on a wide screen above it, where a short view still shows it
    if (n) st.put(tick, Math.max(LX + 40, Math.min(LX + LW - 40, p[0])), st.portrait() ? LY + 58 : LY - 30)
    else tick.remove()
  }

  /** Something flies off over the fence: the slipped job's consequence. */
  function flyOff(k: number) {
    if (ctx.reduced) return
    for (let j = 0; j < 5; j++) {
      const f = s('path', { class: `p3-flyer f${k}`, d: FLY[k] })
      flyLayer.append(f)
      const [x0, y0] = WORKER, dx = 200 + j * 46, dy = -240 - j * 30
      f.animate([
        { transform: `translate(${x0}px, ${y0 - 50}px) scale(.6)`, opacity: 0 },
        { transform: `translate(${x0 + dx * 0.3}px, ${y0 - 50 + dy * 0.4}px) scale(1.4)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${x0 + dx}px, ${y0 - 50 + dy}px) scale(1)`, opacity: 0 },
      ], { duration: 1500, delay: j * 90, easing: 'ease-out', fill: 'both' }).onfinish = () => f.remove()
    }
  }

  function ring() {
    gt.bell.classList.remove('is-ring')
    void gt.bell.getBoundingClientRect() // restart the swing
    gt.bell.classList.add('is-ring')
  }

  function finish() {
    talkWk.hide()
    wk.classList.remove('is-asking')
    talkMai.say(B.verdicts[level], overMai, level === GOOD ? 'yes' : 'no')
    if (done) return
    if (level !== GOOD) return ctx.prompt(B.promptFind)
    done = true
    ctx.chime('ok')
    ctx.insight(asFact(B.insight), asDetail(B.detail))
  }

  /** Play the morning from the start, one job every 190 ms; a caught or slipped hard job holds the scene a moment. */
  function play() {
    const my = ++run
    const js = jobs()
    talkWk.hide()
    if (ctx.reduced) return (upTo(N), finish())
    talkMai.say(B.open, overMai)
    const step = (i: number) => {
      if (my !== run) return
      upTo(i + 1)
      const j = js[i]
      wk.classList.toggle('is-asking', j.ask)
      let wait = 190
      if (j.ask) {
        ring()
        ctx.chime('tap')
      }
      if (j.st === 'caught') {
        talkMai.say(fill(B.mai.caught, { flaw: B.flaws[HARD.indexOf(i)] }), overMai, 'yes')
        wait = 1200
      } else if (j.st === 'slip') {
        const k = HARD.indexOf(i)
        talkMai.say(j.ask ? B.mai.skim : '', overMai)
        talkWk.say(fill(B.slipped, { flaw: B.flaws[k] }), overWk, 'no')
        flyOff(k)
        ctx.chime('low')
        wait = 1300
      } else if (j.st === 'read') talkMai.say(B.mai.read, overMai)
      else if (j.st === 'skim') talkMai.say(B.mai.skim, overMai, 'no')
      later(() => {
        if (my !== run) return
        talkWk.hide()
        if (i === N - 1) return finish()
        step(i + 1)
      }, wait)
    }
    upTo(0)
    later(() => step(0), 600)
  }

  // on a short screen the voice reaches down over the bell: the plaque hangs lower on the gate, under the words,
  // and follows when the words grow or the summary opening under the scene makes it shorter
  function hangEma() {
    const vb = v.el.getBoundingClientRect()
    // the board hangs from its centre: clear the voice by half its own height and a breath
    const under = vb.height ? st.toWorld({ clientX: vb.left, clientY: vb.bottom + ema.offsetHeight / 2 + 10 })[1] : 0
    st.put(ema, RING[0], Math.min(GATE[1] - 16, Math.max(RING[1], under)))
  }
  const ro = new ResizeObserver(() => level >= 0 && hangEma())
  ro.observe(st.root)
  ro.observe(v.el)
  ctx.onCleanup(() => ro.disconnect())

  function hang(i: number) {
    if (level === i) return play()
    tags.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)))
    level = i
    ema.textContent = B.stops[i]
    sun.removeAttribute('tabindex')
    hangEma()
    ctx.chime('soft')
    ctx.clearInsight()
    play()
  }

  // the sun: drag it (or arrow keys) to look at any moment of the morning again
  const toT = (x: number) => Math.round(Math.max(0, Math.min(N, ((x - LX) / LW) * N)))
  let dragId = -1
  sun.addEventListener('pointerdown', (e) => {
    if (level < 0) return ctx.prompt(B.prompt, 'wrong')
    dragId = e.pointerId
    sun.setPointerCapture(dragId)
    run++
    talkWk.hide()
  })
  sun.addEventListener('pointermove', (e) => e.pointerId === dragId && upTo(toT(st.toWorld(e)[0])))
  const letGo = (e: PointerEvent) => {
    if (e.pointerId !== dragId) return
    dragId = -1
    if (shown === N) finish()
  }
  sun.addEventListener('pointerup', letGo)
  sun.addEventListener('pointercancel', letGo)
  sun.addEventListener('keydown', (e) => {
    const to = ({ ArrowRight: shown + 1, ArrowUp: shown + 1, ArrowLeft: shown - 1, ArrowDown: shown - 1, Home: 0, End: N } as Record<string, number>)[e.key]
    if (to === undefined) return
    e.preventDefault()
    if (level < 0) return ctx.prompt(B.prompt, 'wrong')
    run++
    upTo(Math.max(0, Math.min(N, to)))
    if (shown === N) finish()
  })

  upTo(0)
  talkMai.say(B.open, overMai)
  ctx.prompt(B.prompt)
}
