import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, shop, tone, wash } from '../../ui/part3/art'
import { act, asDetail, asFact, stage, timers, voice } from '../../ui/part3/kit'
import { CREW, T } from './content'

const BL = T.blind
/** wide: the tray's two sheets side by side, the blind on the porch to the right; tall: sheets stacked, the blind below */
type Geo = { sheet: Pt[]; blind: [number, number, number]; tray: [number, number, number] }
const WIDE: Geo = { sheet: [[470, 494], [730, 494]], blind: [968, 250, 492], tray: [330, 860, 500] }
const TALL: Geo = { sheet: [[600, 352], [600, 550]], blind: [600, 596, 790], tray: [380, 820, 540] }

/** A bamboo blind on a standing frame (two posts with feet, a rod across), slats down to its foot; the pinned slips show through as shadows. */
function blindArt(x: number, top: number, foot: number) {
  const w = 190, l = x - w / 2
  let slats = ''
  for (let y = top + 12; y < foot; y += 7) slats += brushD([[l + 4, y], [l + w - 4, y + 0.6]], 0.9, 0.1, 0.1, 0.5, 0)
  const shadows = s('g', { class: 'p3-blind-shadows' })
  const roll = s('g', { class: 'p3-blind-roll' },
    wash(tone(`M${l} ${top + 8}H${l + w}V${foot}H${l}Z`, 'k', 0.24)),
    shadows,
    tone(slats, 'k2', 0.55),
    tone(brushD([[l + 30, top + 8], [l + 30, foot + 6]], 1.2, 0.1, 0.1, 0.5, 0) + brushD([[l + w - 30, top + 8], [l + w - 30, foot + 6]], 1.2, 0.1, 0.1, 0.5, 0), 'k', 0.7),
    tone(brushD([[l - 4, foot], [l + w + 4, foot]], 3, 0.05, 0.05, 0.5, 0.05), 'k', 0.75))
  roll.style.transformOrigin = `${x}px ${top}px`
  const g = s('g', { class: 'p3-blind' },
    s('ellipse', { class: 'p3-shadow', cx: x + 8, cy: foot + 40, rx: w / 2 + 24, ry: 6 }),
    tone(brushD([[l - 12, top - 8], [l - 11, foot + 38]], 4, 0.03, 0.05, 0.7, 0.08) + brushD([[l + w + 12, top - 8], [l + w + 11, foot + 38]], 4, 0.03, 0.05, 0.7, 0.08) + brushD([[l - 30, foot + 38], [l + 8, foot + 38]], 3.4, 0.05, 0.1, 0.5, 0.05) + brushD([[l + w - 8, foot + 38], [l + w + 30, foot + 38]], 3.4, 0.05, 0.1, 0.5, 0.05), 'k', 0.8),
    roll,
    tone(brushD([[l - 14, top], [l + w + 14, top]], 6, 0.04, 0.05, 0.6, 0.05), 'k', 0.85),
  )
  return {
    g,
    /** the shadow of slip n through the slats */
    shadow(n: number) {
      shadows.append(s('rect', { class: 'p3-blind-shadow', x: x - 52, y: top + 30 + n * ((foot - top - 50) / 3), width: 104, height: (foot - top - 50) / 3 - 14, rx: 2 }))
    },
  }
}

/** A low lacquer tray: a dark rim and a pale board, l to r at height y. */
function trayArt(l: number, r: number, y: number) {
  return s('g', { class: 'p3-tray' },
    s('ellipse', { class: 'p3-shadow', cx: (l + r) / 2 + 8, cy: y + 16, rx: (r - l) / 2 + 10, ry: 7 }),
    wash(tone(`M${l} ${y}H${r}L${r - 14} ${y + 14}H${l + 14}Z`, 'k', 0.3)),
    tone(brushD([[l - 2, y], [r + 2, y]], 3, 0.04, 0.05, 0.6, 0.05) + brushD([[l + 14, y + 14], [r - 14, y + 14]], 2, 0.04, 0.05, 0.6, 0.05), 'k', 0.8))
}

/** Taste before reading the label: three rounds of two covered sheets; the picks go behind a blind, then the blind comes up. */
export function blindScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wide = { blind: blindArt(...WIDE.blind), tray: trayArt(...WIDE.tray) }
  const tall = { blind: blindArt(...TALL.blind), tray: trayArt(...TALL.tray) }
  const st = stage(ctx, {
    cls: 'p3-blind-scene', band: [340, 900], aria: BL.aria,
    art: [backdrop({ fence: [[-400, 340], [1100, 1600]] }), shop(-300, 560), wide.tray, tall.tray, wide.blind.g, tall.blind.g],
  })
  const v = voice(st)

  const cards = [0, 1].map((side) => {
    const text = h('p', null)
    const b = h('button', { type: 'button', class: 'p3-taste' }, text, h('small', null, BL.hidden))
    b.addEventListener('click', () => pick(side))
    return { b, text }
  })
  // the picks, pinned behind the blind: hidden until it comes up
  const slips = BL.rounds.map(() => h('p', { class: 'p3-pinned', hidden: true }))
  let geo = WIDE
  const where = (n: number): Pt => [geo.blind[0], geo.blind[1] + 30 + (n + 0.5) * ((geo.blind[2] - geo.blind[1] - 50) / 3)]
  st.onFit((t) => {
    geo = t ? TALL : WIDE
    for (const [set, on] of [[wide, !t], [tall, t]] as const) set.blind.g.style.display = set.tray.style.display = on ? '' : 'none'
    cards.forEach((c, k) => !c.b.classList.contains('is-gone') && st.put(c.b, ...geo.sheet[k]))
    slips.forEach((p, n) => st.put(p, ...where(n)))
  })

  let round = 0, busy = false
  const picks: number[] = []
  function deal() {
    const r = BL.rounds[round]
    v.task(r.task, fill(BL.count, { n: round + 1 }))
    cards.forEach((c, k) => {
      c.text.textContent = r.sheets[k].t
      c.b.setAttribute('aria-label', `${fill(BL.pick, { side: BL.sides[k] })}. ${r.sheets[k].t}`)
      c.b.classList.remove('is-picked', 'is-left', 'is-gone')
      c.b.disabled = false
      st.put(c.b, ...geo.sheet[k])
    })
    cards[0].b.focus({ preventScroll: true })
    ctx.prompt(BL.prompt)
  }
  function pick(side: number) {
    if (busy) return
    busy = true
    const r = BL.rounds[round], n = round
    picks.push(r.sheets[side].by)
    cards.forEach((c, k) => {
      c.b.disabled = true
      c.b.classList.add(k === side ? 'is-picked' : 'is-left')
    })
    ctx.chime('tap')
    later(() => {
      // the picked sheet goes behind the blind; the other is taken away
      st.put(cards[side].b, ...where(n))
      cards.forEach((c) => c.b.classList.add('is-gone'))
      wide.blind.shadow(n)
      tall.blind.shadow(n)
    }, ctx.reduced ? 0 : 700)
    later(() => {
      busy = false
      round++
      if (round < BL.rounds.length) return deal()
      cards.forEach((c) => (c.b.hidden = true))
      v.task(BL.picks, fill(BL.count, { n: BL.rounds.length }))
      const pull = act(BL.pull, raise)
      v.acts(pull)
      pull.focus({ preventScroll: true })
      ctx.prompt(BL.promptPull)
    }, ctx.reduced ? 150 : 1300)
  }
  function raise() {
    v.acts()
    st.root.classList.add('is-raised')
    ctx.chime('soft')
    picks.forEach((by, n) => {
      slips[n].textContent = `${CREW[by].name} · ${BL.rice[by]}`
      slips[n].classList.toggle('is-best', by === 2)
      later(() => (slips[n].hidden = false), ctx.reduced ? 0 : 500 + n * 220)
    })
    const a = picks.filter((p) => p === 1).length, b = picks.filter((p) => p === 2).length
    later(() => {
      v.task(fill(BL.taste, { a, b }), BL.picks)
      v.say(BL.reveal, 'mai', 'yes')
      ctx.chime('ok')
      ctx.insight(asFact(BL.insight), asDetail(BL.detail))
    }, ctx.reduced ? 0 : 1300)
  }

  v.say(BL.open, 'mai')
  deal()
}
