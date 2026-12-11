import { fill, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, f1, gate, tone } from '../../ui/part3/art'
import { act, asDetail, asFact, inked, spot, stage, timers, voice } from '../../ui/part3/kit'
import { hat, riceBowl } from './art'
import { CREW, T } from './content'

const BR = T.bridge
type Geo = { planks: Pt[]; water: [number, number]; from: Pt; to: Pt; bowls: Pt[] }
/** wide: four planks zigzag up to the right over a broad stream; tall: steeper, so each plank's name has its own height */
const WIDE: Geo = { planks: [[400, 632], [530, 600], [660, 568], [790, 536]], water: [522, 660], from: [300, 676], to: [930, 500], bowls: [[440, 498], [600, 498], [760, 498]] }
const TALL: Geo = { planks: [[430, 700], [540, 618], [650, 536], [760, 454]], water: [430, 730], from: [400, 760], to: [790, 400], bowls: [[450, 380], [600, 380], [750, 380]] }
/** the best hands per stage (find · plan · make · check), how much each stage weighs, and each worker's price per unit */
const BEST = [0, 2, 1, 2], WEIGHT = [40, 10, 30, 10], PRICE = [0.05, 1, 2]
const cost = (hats: number[]) => hats.reduce((sum, i, k) => sum + WEIGHT[k] * PRICE[i], 0)

/** The stream, its ripples and the four planks: a yatsuhashi bridge in a few strokes. */
function bridgeArt(g: Geo) {
  const [top, foot] = g.water
  let ripples = ''
  for (let y = top + 18, n = 0; y < foot - 6; y += 22, n++) ripples += brushD([[120 + (n % 3) * 60, y], [420 + (n % 2) * 90, y + 3]], 0.9, 0.2, 0.3, 0.3, 0) + brushD([[720 - (n % 3) * 40, y + 6], [1080, y + 2]], 0.9, 0.2, 0.3, 0.3, 0)
  const planks = g.planks.map(([x, y], k) => {
    const a = k % 2 ? -9 : 9, l = x - 70, r = x + 70
    return s('g', { transform: `rotate(${a} ${x} ${y})` },
      s('ellipse', { class: 'p3-shadow', cx: x + 6, cy: y + 14, rx: 72, ry: 5 }),
      s('rect', { class: 'p3-plank', x: l, y: y - 9, width: 140, height: 18, rx: 2 }),
      tone(brushD([[l, y - 9], [r, y - 9]], 1.4, 0.05, 0.1, 0.5, 0.05) + brushD([[l, y + 9], [r, y + 9]], 2.4, 0.05, 0.1, 0.5, 0.05) + brushD([[x - 40, y + 9], [x - 42, y + 30]], 3.4, 0.05, 0.1, 0.5, 0.05) + brushD([[x + 44, y + 9], [x + 42, y + 30]], 3.4, 0.05, 0.1, 0.5, 0.05), 'k', 0.78))
  })
  return s('g', { class: 'p3-yatsuhashi' },
    s('rect', { class: 'p3-stream', x: -400, y: top, width: 2000, height: foot - top }),
    tone(brushD([[-400, top], [1600, top + 4]], 2.4, 0.05, 0.2, 0.4, 0.1) + brushD([[-400, foot], [1600, foot - 3]], 1.8, 0.05, 0.2, 0.4, 0.1), 'k', 0.55),
    tone(ripples, 'k2', 0.4),
    ...planks)
}

/** Hand it on, stage by stage: a hat on each plank says who does that stage; the Tết page crosses, or doesn't. */
export function bridgeScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wideArt = bridgeArt(WIDE), tallArt = bridgeArt(TALL)
  const hats = [0, 1, 2, 3].map(() => s('g', { class: 'p3-plank-hat' }))
  const page = s('g', { class: 'p3-page' },
    s('rect', { x: -15, y: -20, width: 30, height: 38, rx: 1.5 }),
    s('path', { d: 'M-9 -11h18M-9 -5h18M-9 1h12M-9 7h16' }))
  const gateG = s('g', null, gate().g)
  const bowls = [0, 1, 2].map((k) => ({ wide: riceBowl(...WIDE.bowls[k], ctx.reduced), tall: riceBowl(...TALL.bowls[k], ctx.reduced) }))
  const bowlG = s('g', { class: 'p3-compare' }, ...bowls.flatMap((b) => [b.wide.g, b.tall.g]))
  const st = stage(ctx, {
    cls: 'p3-bridge-scene', band: [330, 940], aria: BR.aria,
    art: [backdrop({ fence: [[-400, 250], [1060, 1600]] }), gateG, wideArt, tallArt, ...hats, bowlG, page],
  })
  const v = voice(st)

  const crew = [-1, -1, -1, -1]
  const planks = BR.stages.map((name, k) => {
    const b = spot(name, BR.empty, 'p3-plankname')
    b.addEventListener('click', () => set(k, (crew[k] + 1) % 3))
    b.addEventListener('keydown', (e) => {
      const n = '123'.indexOf(e.key)
      if (n >= 0) (e.preventDefault(), set(k, n))
    })
    return b
  })
  const tags = BR.compare.map((c) => inked(c, '', 'p3-comparename'))
  tags.forEach((t) => (t.hidden = true))

  let geo = WIDE, walking = false, done = false
  // the page moves by its style, so each hop along the planks slides
  const slide = ([x, y]: Pt, turn = 0) => void (page.style.transform = `translate(${f1(x)}px, ${f1(y)}px)${turn ? ` rotate(${turn}deg)` : ''}`)
  const place = (g: SVGGElement, [x, y]: Pt, extra = '') => g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})${extra}`)
  st.onFit((t) => {
    geo = t ? TALL : WIDE
    wideArt.style.display = t ? 'none' : ''
    tallArt.style.display = t ? '' : 'none'
    bowls.forEach((b) => ((b.wide.g.style.display = t ? 'none' : ''), (b.tall.g.style.display = t ? '' : 'none')))
    place(gateG, [geo.to[0] + 40, geo.to[1] + 10], ' scale(.5)')
    geo.planks.forEach(([x, y], k) => {
      place(hats[k], [x, y - 8])
      st.put(planks[k], x, y - 50)
    })
    geo.bowls.forEach(([x, y], k) => st.put(tags[k], x, y - 112))
    if (!walking) slide(geo.from)
  })

  function set(k: number, i: number) {
    if (walking) return
    crew[k] = i
    hats[k].replaceChildren(hat(i))
    planks[k].querySelector('span')!.textContent = CREW[i].name
    planks[k].setAttribute('aria-label', fill(BR.plank, { stage: BR.stages[k], who: CREW[i].name }))
    ctx.chime('tap')
  }
  planks.forEach((b, k) => b.setAttribute('aria-label', fill(BR.plank, { stage: BR.stages[k], who: BR.empty })))

  /** the first reason the plan falls short, checked in the order it would hurt: direction, checking, making, finding */
  function verdict(): { why: string; stop: number; drift?: boolean } | null {
    if (crew[1] === 0) return { why: BR.why.plan, stop: 1, drift: true }
    if (crew[1] === 1) return { why: BR.why.planMid, stop: 4 }
    if (crew[3] !== 2) return { why: BR.why.check, stop: 4 }
    if (crew[2] !== 1) return { why: crew[2] === 0 ? BR.why.doLow : BR.why.doHigh, stop: 4 }
    if (crew[0] !== 0) return { why: BR.why.find, stop: 4 }
    return null
  }

  function cross() {
    if (walking || done) return
    if (crew.includes(-1)) {
      ctx.chime('low')
      return void v.say(BR.needAll, 'mai', 'no')
    }
    walking = true
    v.clear()
    const end = verdict(), stops = [...geo.planks, geo.to]
    const last = end ? end.stop : 4
    page.classList.remove('is-drift', 'is-miss')
    slide(geo.from)
    const step = ctx.reduced ? 0 : 520
    for (let k = 0; k <= last; k++) later(() => slide([stops[k][0], stops[k][1] - 24]), step * (k + 1))
    later(() => {
      walking = false
      if (end?.drift) {
        // the page leaves the bridge and goes down the stream
        page.classList.add('is-drift')
        slide([stops[1][0] + 130, geo.water[1] - 30], 38)
      }
      if (end) {
        if (!end.drift) page.classList.add('is-miss')
        ctx.chime('low')
        v.say(end.why, 'mai', 'no')
        return ctx.prompt(BR.promptGo, 'wrong')
      }
      done = true
      ctx.chime('ok')
      v.say(BR.ok, 'mai', 'yes')
      compare()
    }, step * (last + 2))
  }

  /** three bowls on the far bank: this plan, the master alone, the apprentice alone */
  function compare() {
    planks.forEach((b) => (b.hidden = true))
    const plans = [BEST, [2, 2, 2, 2], [0, 0, 0, 0]]
    st.root.classList.add('is-compared')
    plans.forEach((p, k) => {
      const grains = (cost(p) / cost([2, 2, 2, 2])) * 40
      later(() => {
        tags[k].hidden = false
        tags[k].replaceChildren(...inked(BR.compare[k], BR.results[k]).childNodes)
        bowls[k].wide.pour(grains, true)
        bowls[k].tall.pour(grains, true)
      }, ctx.reduced ? 0 : 400 + k * 500)
    })
    later(() => {
      v.acts()
      v.task(BR.compareSay)
      ctx.insight(asFact(BR.insight), asDetail(BR.detail))
    }, ctx.reduced ? 0 : 1900)
  }

  v.task(BR.open)
  const go = act(BR.go, cross)
  v.acts(go)
  ctx.prompt(BR.prompt)
}
