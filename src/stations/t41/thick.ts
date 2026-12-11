import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, tone, worker } from '../../ui/part3/art'
import { asDetail, asFact, moveTo, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const K = T.thick
const WK: Pt = [900, 604]
/** the open notebook stands on a reading stand: two pages, x from L to R, the spine at the middle */
const L = 290, R = 830, MID = (L + R) / 2, BOT = 470
const COL = [L + 18, MID + 18], LINE_W = MID - L - 34
/** room between lines and around the text on a page, in world units */
const GAP = 14, PAD = 22
/** room kept under the voice (in px) so a longer reply still clears the page */
const UNDER_VOICE = 36

/** The notebook open on its stand, with a fat stack of page edges under it (the scene thins them). */
function stand() {
  const leaves = [s('rect', { class: 'p3-leaf', x: L, width: MID - L - 4 }), s('rect', { class: 'p3-leaf', x: MID + 4, width: R - MID - 4 })]
  const edges = s('g', { class: 'p3-edges' },
    ...[0, 1, 2, 3, 4, 5].map((k) => s('path', { class: `p3-edge${k > 2 ? ' is-extra' : ''}`, d: `M${L - 2 - k * 1.5} ${BOT + 2 + k * 2.6}H${R + 2 + k * 1.5}` })))
  const legs = brushD([[MID - 92, BOT + 96], [MID + 70, BOT + 8]], 4, 0.03, 0.1, 0.6, 0.05) + brushD([[MID + 92, BOT + 96], [MID - 70, BOT + 8]], 4, 0.03, 0.1, 0.6, 0.05)
  const spine = s('path', { class: 'p3-spine' })
  return {
    leaves, spine,
    g: s('g', { class: 'p3-stand' },
      s('ellipse', { class: 'p3-shadow', cx: MID + 8, cy: BOT + 98, rx: 120, ry: 7 }),
      tone(legs, 'k', 0.82),
      ...leaves, spine, edges,
      tone(brushD([[L - 14, BOT + 18], [R + 14, BOT + 17]], 4.4, 0.03, 0.06, 0.6, 0.05), 'k', 0.85)),
  }
}

/** The notebook has grown thick: strike the three lines that confuse the worker (vague, out of date, contradicting). */
export function thickScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker('is-asking')
  const book = stand()
  const st = stage(ctx, {
    cls: 'p3-thick-scene', band: [280, 960], aria: K.aria,
    art: [backdrop({ fence: [[-400, 1600]], maple: true }), book.g, wk],
  })
  moveTo(wk, ...WK, 1.25)
  const v = voice(st)
  let cut = 0
  const tally = () => v.kicker(fill(K.count, { n: cut }))
  const lines = K.lines.map((l, i) => h('button', { type: 'button', class: 'p3-pline', onClick: () => strike(i) }, l.t))

  // lay the lines out: two pages on a wide screen, one wide page on a phone. Each line is measured, and the pages
  // grow upward to hold them, so a long line that wraps never runs into the next one.
  function lay(tall: boolean) {
    const k = parseFloat(st.root.style.getPropertyValue('--k')) || 1
    const shown = lines.filter((b) => !b.hidden)
    const cols = tall ? 1 : 2, colW = tall ? R - L - 2 * PAD : LINE_W
    shown.forEach((b) => {
      b.style.width = `calc(var(--k) * ${colW}px)`
      if (!b.isConnected) st.put(b, MID, BOT)
    })
    const hs = shown.map((b) => b.offsetHeight / k + GAP)
    const per = Math.ceil(shown.length / cols)
    const sum = (c: number) => hs.slice(c * per, (c + 1) * per).reduce((a, x) => a + x, 0)
    const high = BOT - Math.max(sum(0), cols > 1 ? sum(1) : 0) - 2 * PAD
    // the page may reach up to just under the voice; past it, the whole stand steps down the ground
    const vb = v.el.getBoundingClientRect()
    const roof = vb.height ? st.toWorld({ clientX: vb.left, clientY: vb.bottom + UNDER_VOICE })[1] : 0
    const dy = Math.max(0, roof - high), top = high + dy
    book.g.setAttribute('transform', `translate(0 ${dy})`)
    book.leaves[0].setAttribute('width', String(tall ? R - L : MID - L - 4))
    book.leaves[1].style.display = tall ? 'none' : ''
    book.spine.style.display = tall ? 'none' : ''
    book.leaves.forEach((p) => (p.setAttribute('y', String(high)), p.setAttribute('height', String(BOT - high))))
    book.spine.setAttribute('d', `M${MID} ${high - 4}V${BOT + 4}`)
    const y = [top + PAD, top + PAD]
    shown.forEach((b, n) => {
      const c = cols > 1 && n >= per ? 1 : 0
      st.put(b, tall ? MID : COL[c] + LINE_W / 2, y[c] + (hs[n] - GAP) / 2)
      y[c] += hs[n]
    })
  }
  tally()
  v.say(K.open, 'wk')
  ctx.prompt(K.prompt)
  st.onFit(lay)

  function strike(i: number) {
    const l = K.lines[i], b = lines[i]
    if (b.classList.contains('is-cut')) return
    if (!l.bad) {
      b.classList.remove('is-wrong')
      void b.offsetWidth
      b.classList.add('is-wrong')
      ctx.chime('low')
      v.say(l.why, 'wk', 'no')
      return ctx.prompt(K.prompt, 'wrong')
    }
    b.classList.add('is-cut')
    b.setAttribute('aria-disabled', 'true')
    cut++
    tally()
    ctx.chime('ok')
    if (cut < 3) {
      v.say(l.why, 'wk', 'ask')
      return ctx.prompt(K.prompt, 'ok')
    }
    // the struck lines fold away: a thinner notebook the worker can follow line by line
    later(() => {
      lines.forEach((x) => x.classList.contains('is-cut') && (x.hidden = true))
      book.g.classList.add('is-thin')
      st.root.classList.add('is-thinning')
      lay(st.portrait())
    }, ctx.reduced ? 0 : 700)
    wk.classList.remove('is-asking')
    v.say(K.done, 'wk', 'yes')
    ctx.prompt(K.prompt, 'ok')
    ctx.insight(asFact(K.insight), asDetail(K.detail))
  }

}
