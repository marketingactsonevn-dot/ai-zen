import { fill, h, s } from '../../core/dom'
import { seedOf, shuffledIdx, type Pt } from '../part2/ink'
import type { SceneCtx } from '../../stations/types'
import { backdrop, brushD, dry, shop, tone, worker } from './art'
import { act, asDetail, asFact, bubble, inked, moveTo, stage, voice } from './kit'

/** three lanterns hang from the eave to the right of the worker; the three ways are pinned along the counter's front */
const LAMPS = [704, 784, 864], LY = 326
// where each way is pinned (its top); on a phone a little lower, under the lanterns' names
const tagAt = (k: number, tall = false): Pt => [440 + k * 160, tall ? 548 : 516]

export interface CasesCopy {
  aria: string
  prompt: string
  axes: string[]
  count: string
  next: string
  done: string
  open: string
  cases: { q: string; options: { t: string; s: number[]; say: string }[] }[]
  insight: unknown
  detail: unknown
}

/**
 * Three days at the shop: one job a day, three ways to hand it over, three lanterns (right job · less fuss · safe)
 * that show how it went. A station gives its words and, if it likes, what lies on the counter each day.
 */
/** the shop sits a little low, so the voice's longest lines in the sky clear its eave; the lanterns hang from that eave */
const DROP = 30, EAVE = 218 + DROP

export function casesScene(ctx: SceneCtx, C: CasesCopy, props: (day: number) => SVGElement | null = () => null) {
  const wk = worker()
  const lamps = LAMPS.map((x) => s('g', { class: 'p3-lamp', transform: `translate(${x} ${LY})` },
    tone(brushD([[0, EAVE - LY], [0.5, -31]], 1.4, 0.05, 0.1, 0.5, 0), 'k', 0.7),
    s('circle', { class: 'p3-lamp-glow', r: 58 }),
    s('path', { class: 'p3-lamp-paper', d: 'M-20 -28Q-30 0 -20 28H20Q30 0 20 -28Z' }),
    s('path', { class: 'p3-lamp-ribs', d: 'M-23 -21Q0 -18 23 -21M-26.5 -10.5Q0 -7.5 26.5 -10.5M-27.5 0Q0 3 27.5 0M-26.5 10.5Q0 13.5 26.5 10.5M-23 21Q0 24 23 21' }),
    tone(brushD([[-19, -27], [-28.5, -10], [-28.5, 8], [-19, 27]], 2.4, 0.1, 0.1, 0.3, 0.1), 'k', 0.6),
    s('rect', { class: 'p3-lamp-cap', x: -12, y: -32, width: 24, height: 6, rx: 2 }),
    s('rect', { class: 'p3-lamp-cap', x: -12, y: 27, width: 24, height: 6, rx: 2 }),
    tone(brushD([[0, 33], [0.5, 46]], 2.6, 0.05, 0.6, 0.3, 0) + brushD([[-2, 46], [-3, 54]], 1, 0.1, 0.5, 0.3, 0) + brushD([[2, 46], [3, 55]], 1, 0.1, 0.5, 0.3, 0), 'k', 0.65)))
  const counter = s('g', { class: 'p3-counter' },
    s('path', { class: 'p3-counter-top', d: 'M310 512H890L902 528H298Z' }),
    s('rect', { class: 'p3-counter-front', x: 306, y: 528, width: 588, height: 80 }),
    tone([404, 502, 600, 698, 796].map((x) => brushD([[x, 530], [x, 606]], 1.2, 0.05, 0.05, 0.6, 0)).join(''), 'k', 0.22),
    dry(tone([540, 556, 574, 590].map((y, i) => brushD([[312 + i * 30, y], [600, y + 1.5], [888 - i * 24, y]], 2.4, 0.1, 0.2, 0.3, 0.3)).join(''), 'k', 0.3)),
    tone(brushD([[298, 528], [902, 528]], 2.6, 0.05, 0.05, 0.5, 0.08) + brushD([[306, 529], [305, 608]], 2.4, 0.05, 0.3, 0.3, 0.1) + brushD([[894, 529], [895, 608]], 1.4, 0.05, 0.3, 0.3, 0.1) + brushD([[300, 609], [900, 608]], 4, 0.05, 0.05, 0.5, 0.08), 'k', 0.8),
    ...[0, 1, 2].map((i) => s('rect', { class: 'p3-soap', x: 690 + i * 40, y: 494, width: 32, height: 18, rx: 5 })),
    ...[0, 1, 2].map((i) => s('rect', { class: 'p3-soap-band', x: 702 + i * 40, y: 494, width: 8, height: 18 })),
    // an inkstone and a brush at the end of the counter: Mai keeps her own accounts by hand
    tone('M330 500h44a4 4 0 0 1 4 4v6h-52v-6a4 4 0 0 1 4-4Z', 'k', 0.7),
    tone('M336 503h22a3 3 0 0 1 0 5h-22a3 3 0 0 1 0-5Z', 'pp', 0.25),
    tone(brushD([[384, 508], [420, 496]], 2.6, 0.05, 0.2, 0.4, 0) + brushD([[420, 496], [428, 493]], 4, 0.1, 0.9, 0.1, 0), 'k', 0.8))
  const propBox = s('g')
  const st = stage(ctx, {
    cls: 'p3-cases-scene', band: [330, 910], aria: C.aria,
    art: [backdrop({ fence: [[-400, 1600]] }), s('g', { transform: `translate(0 ${DROP})` }, shop(260, 680)), ...lamps, wk, counter, propBox],
  })
  moveTo(wk, 600, 540, 1.2)
  const axes = LAMPS.map((_, a) => inked('', C.axes[a], 'p3-axis'))
  // the lanterns hang close: the middle name sits a little lower so the three never touch, in any language
  st.onFit((tall) => axes.forEach((b, a) => st.put(b, LAMPS[a], LY + 66 + (a === 1 ? (tall ? 50 : 34) : 0))))
  const v = voice(st)
  const next = act(C.next, () => show(cur + 1))
  const say = bubble(st, 'is-worker')
  const overWk: Pt = [600, 418]
  let tags: HTMLButtonElement[] = []

  const solved = new Set<number>()
  let cur = 0
  function light(sc: number[] | null) {
    lamps.forEach((l, a) => l.setAttribute('data-s', sc ? String(sc[a]) : ''))
  }
  function show(i: number) {
    cur = i
    const c = C.cases[i]
    v.task(c.q, fill(C.count, { n: i + 1 }))
    v.acts()
    light(null)
    say.say(i ? '' : C.open, overWk)
    propBox.replaceChildren(...[props(i)].filter((p): p is SVGElement => !!p))
    tags.forEach((t) => t.remove())
    // the best setup is first in the content; shuffle (seeded, like the quiz) so its place gives nothing away
    tags = shuffledIdx(c.options.length, seedOf(c.q)).map((k, n) => {
      const b = h('button', { type: 'button', class: 'p3-paper p3-way', 'aria-pressed': 'false', 'data-k': k, onClick: () => pick(k) }, h('span', null, c.options[k].t))
      st.put(b, ...tagAt(n, st.portrait()))
      return b
    })
    if (i) tags[0].focus({ preventScroll: true })
    ctx.prompt(C.prompt)
  }
  function pick(k: number) {
    const o = C.cases[cur].options[k]
    const best = o.s.every((v) => v === 3)
    tags.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === String(k))))
    light(o.s)
    say.say(best ? `${o.say} ${C.done}` : o.say, overWk, best ? 'yes' : 'no')
    ctx.chime(best ? 'ok' : 'low')
    if (!best) return ctx.prompt(o.say, 'wrong')
    solved.add(cur)
    if (solved.size === C.cases.length) return ctx.insight(asFact(C.insight), asDetail(C.detail))
    v.acts(next)
    next.focus({ preventScroll: true })
    ctx.prompt(C.next, 'ok')
  }
  show(0)
}
