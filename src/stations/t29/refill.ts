import { fill, h, s } from '../../core/dom'
import { L, type Fact } from '../../core/content'
import { sliced } from '../../core/chunk'
import type { SceneDef } from '../types'
import type { Perspectives } from '../../ui/part2/types'
import { blob, clamp, curve, onDigit, onSize, rng, stableHeight, stroke, type Pt } from '../../ui/part2/ink'
import { grass, hills, mist, moon, ridge } from '../../ui/part2/paint'
import { C } from './data'
import { guide } from '../../ui/part2/guide'
import { findTakeaway, foldedTakeaway } from '../../ui/part2/takeaway'
import { t29Defs } from './figures'
import { afterReading, f1, P } from './rig'

const S = C.scenes.refill
const DATA = S.perspectives as Perspectives
// data order = near → far along the arc from the well: J.P. Morgan (years of drought), SK hynix (a fab rising), IDC (rain by 2027–28)
const KIND = ['slab', 'block', 'pebble'] as const

interface Stone { x: number; y: number; w: number; h: number }
interface Geo {
  W: number
  H: number
  wide: boolean
  hz: number
  moon: [number, number, number]
  /** the well: mouth centre, outer radii, the curb's visible height */
  well: { cx: number; cy: number; rx: number; ry: number; hc: number }
  /** the three stones, their feet on the ground: near (beside the well) → far (by the horizon) */
  stones: Stone[]
  /** where each voice is written, over its stone: left, top, width */
  text: { x: number; y: number; w: number }[]
  /** each weather's stretch of sky: x0, x1 */
  zones: [number, number][]
}

/** The near field under the picture on a phone (px W × band, from the picture's foot): trodden earth, grass tufts, a few
 *  pebbles; nothing on a wide frame (the insight sits in the art there). */
function foreStrip(el: SVGElement, W: number, top: number, band: number, tall: boolean) {
  el.style.top = `${f1(top)}px`
  if (!tall || band < 8) return void el.replaceChildren()
  const r = rng(2999)
  const hb = band + 30
  el.setAttribute('viewBox', `0 0 ${f1(W)} ${f1(hb)}`)
  let peb = ''
  for (let i = 0; i < 9; i++) peb += blob(W * (0.08 + r() * 0.84), hb * (0.2 + r() * 0.6), 3 + r() * 5, 2 + r() * 2.5, 2999 + i, 0.25, 8)
  el.replaceChildren(
    s('rect', { class: 't29r-field', x: 0, y: 0, width: f1(W), height: f1(hb) }),
    s('rect', { class: 't29r-fore-shade', x: 0, y: 0, width: f1(W), height: f1(hb) }), // the dusk's tone at the picture's foot
    s('path', { class: 't29r-pebble', d: peb }),
    grass(W * 0.12, hb * 0.55, hb * 0.5, 3031), grass(W * 0.47, hb * 0.4, hb * 0.38, 3032), grass(W * 0.86, hb * 0.6, hb * 0.55, 3033))
}

function geo(W: number, H: number): Geo {
  const wide = W / H > 1.15
  if (wide) {
    const rx = W * 0.09, cx = W * 0.13, cy = H * 0.84
    // spread the three organizational pavilions evenly across the valley floor with subtle depth progression
    const stones: Stone[] = [
      { x: W * 0.23, y: H * 0.85, w: clamp(W * 0.2, 180, 255), h: clamp(H * 0.24, 128, 184) },
      { x: W * 0.51, y: H * 0.81, w: clamp(W * 0.21, 186, 265), h: clamp(H * 0.24, 128, 184) },
      { x: W * 0.79, y: H * 0.77, w: clamp(W * 0.18, 162, 232), h: clamp(H * 0.24, 128, 184) },
    ]
    const tw = clamp(W * 0.3, 310, 430)
    return {
      W, H, wide, hz: H * 0.57,
      moon: [W * 0.09, H * 0.14, clamp(H * 0.052, 20, 38)],
      well: { cx, cy, rx, ry: rx * 0.28, hc: H * 0.04 },
      stones,
      text: stones.map((st) => ({ x: clamp(st.x - tw / 2, W * 0.14, W * 0.97 - tw), y: H * 0.05, w: tw })),
      zones: [[W * 0.05, W * 0.42], [W * 0.34, W * 0.68], [W * 0.62, W * 1.02]],
    }
  }
  const rx = W * 0.16, cx = W * 0.18, cy = H * 0.86
  const stones: Stone[] = [
    { x: W * 0.24, y: H * 0.86, w: W * 0.36, h: H * 0.16 },
    { x: W * 0.54, y: H * 0.74, w: W * 0.38, h: H * 0.16 },
    { x: W * 0.78, y: H * 0.64, w: W * 0.34, h: H * 0.15 },
  ]
  return {
    W, H, wide, hz: H * 0.52,
    moon: [W * 0.13, H * 0.34, W * 0.042],
    well: { cx, cy, rx, ry: rx * 0.28, hc: H * 0.035 },
    stones,
    text: stones.map(() => ({ x: W * 0.05, y: H * 0.025, w: W * 0.9 })),
    zones: [[0, W * 0.4], [W * 0.3, W * 0.7], [W * 0.6, W]],
  }
}

/**
 * Giếng bao giờ đầy lại? (comp/2.5D, LOW, a great sky; audit v3 29-4): a dry stone well in the near left, seen a little
 * from above so its mouth is an ellipse (dry mud down the shaft); three stones of three shapes stand on along the curve of
 * its rim, farther and smaller toward the right horizon: a cracked slab (J.P. Morgan), a mason's dressed block (SK hynix),
 * a rain-worn pebble (IDC). The sky over each holds its weather, faint from the start; touch a stone and its weather comes
 * in and its words are written over it. Slab: heat makes the far hills waver, the curb cracks. Block: masons raise a fab on
 * the far hill, a cloud forms over it. Pebble: rain slants in from the right, spray on the field, and water with the moon in
 * it comes back down the well, trembling. All three heard: the sky holds them all at once.
 */
export function refillScene(): SceneDef {
  return {
    label: S.label,
    mount(ctx) {
      t29Defs()
      const n = DATA.stones.length
      const back = s('svg', { class: 't29r-svg', 'aria-hidden': 'true' })
      const far = s('svg', { class: 't29r-svg', 'aria-hidden': 'true' })
      const near = s('svg', { class: 't29r-svg', 'aria-hidden': 'true' })
      const voice = h('div', { class: 't29r-voice' })
      const stones = DATA.stones.map((st, k) =>
        h('button', { class: `t29r-stone t29r-k-${KIND[k]}`, type: 'button', 'aria-pressed': 'false', 'aria-label': fill(L.stoneN, { n: k + 1 }) + ': ' + st.who, onClick: () => pick(k) },
          s('svg', { class: 't29r-stone-art', 'aria-hidden': 'true' }),
          h('span', { class: 't29r-carve', 'aria-hidden': 'true' }, S.stoneNames[k])))
      const ring = h('div', { class: 't29r-stones', role: 'group', 'aria-label': L.perspectives }, ...stones)
      const layers = [back, far, near].map((svg, i) => h('div', { class: `t29r-layer t29r-l${i}` }, svg))
      layers[2].append(ring)
      const root = h('div', { class: 't29r', role: 'group', 'aria-label': S.art }, ...layers, voice)
      // phone: the field runs on below the picture into the strip kept for the insight (it is covered once that rises)
      const fore = s('svg', { class: 't29r-fore', 'aria-hidden': 'true', preserveAspectRatio: 'none' })
      ctx.art.append(root, fore)
      ctx.prompt(S.prompt)
      const stableH = stableHeight(ctx, [DATA.common])
      const heard = new Set<number>()
      let g: Geo | null = null
      // guide: a dot on each stone not yet heard; "Đã nghe 0/3" carved on the curb from the start (audit v3 29-4)
      const gd = guide(ctx)
      // one vermilion dot at a time: on the nearest stone not heard yet
      const dots: ({ done(): void } | null)[] = stones.map((b, k) => (k === 0 ? gd.dot(b, { dir: [0, -1] }) : null))
      const nextDot = () => {
        const j = stones.findIndex((_, i) => !heard.has(i))
        if (j >= 0 && !dots.some((d) => d)) dots[j] = gd.dot(stones[j], { dir: [0, -1] })
      }
      const count = gd.count(S.countTpl, n, () => (g ? [g.W * 0.5, g.H * (g.wide ? 0.93 : 0.94)] : [0, 0]))
      count.el.classList.add('t29r-count')
      // H7: the next stone not yet heard breathes
      const invite = () => {
        const k = [0, 1, 2].find((i) => !heard.has(i))
        if (k == null || ctx.reduced) return
        stones[k].classList.remove('is-invite')
        void stones[k].offsetWidth
        stones[k].classList.add('is-invite')
      }
      ctx.el.addEventListener('p2:idle', invite)
      ctx.onCleanup(() => ctx.el.removeEventListener('p2:idle', invite))
      let sel = -1

      function pick(k: number) {
        if (k < 0 || k >= n) return
        if (sel >= 0) stones[sel].setAttribute('aria-pressed', 'false')
        sel = k
        const st = DATA.stones[k]
        stones[k].setAttribute('aria-pressed', 'true')
        stones[k].classList.remove('is-invite')
        heard.add(k)
        dots[k]?.done()
        dots[k] = null
        nextDot()
        count.set(heard.size)
        root.classList.add(`sky-${k}`)
        root.dataset.now = String(k)
        placeVoice()
        voice.replaceChildren(ctx.fact(st.view, 'p', 't29r-view'), h('p', { class: 't29r-who' }, `— ${st.who}`))
        voice.classList.remove('gone')
        if (!voice.hasAttribute('aria-live')) voice.setAttribute('aria-live', 'polite')
        if (heard.size === n && !root.classList.contains('is-all')) {
          root.classList.add('is-all')
          count.done()
          // time to read the last voice, then it lifts and the insight is the one text block
          afterReading(ctx, () => {
            voice.classList.add('gone')
            ctx.insight(DATA.common, S.insight as Fact)
            ctx.chime('ok')
            // the station's take-away card, folded on the field at the foot right, at the end of the station
            const cards = C.takeaways.map((id) => findTakeaway(id)).filter((c) => !!c)
            if (cards.length) root.append(h('div', { class: 't29r-take' }, foldedTakeaway(cards, ctx.onCleanup)))
          })
        } else ctx.chime('soft')
      }
      function placeVoice() {
        if (!g || sel < 0) return
        const t = g.text[sel]
        Object.assign(voice.style, { left: `${f1(t.x)}px`, top: `${f1(t.y)}px`, width: `${f1(t.w)}px` })
      }

      // hover parallax: the sky, the far field, the near ground slide apart a little (not on touch, low or reduced)
      if (!ctx.reduced && ctx.quality !== 'low') {
        let rect: DOMRect | null = null
        root.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return
          rect ??= root.getBoundingClientRect()
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1, ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
          layers.forEach((l, i) => (l.style.transform = `translate3d(${f1(-nx * [2, 4, 7][i])}px,${f1(-ny * [1, 2, 3][i])}px,0)`))
        })
        root.addEventListener('pointerleave', () => {
          rect = null
          layers.forEach((l) => (l.style.transform = ''))
        })
      }

      let job: { cancel(): void } | null = null
      let built = false
      ctx.onCleanup(() => job?.cancel())
      function layout() {
        const W = ctx.art.clientWidth
        const H = stableH(ctx.art.clientHeight)
        if (W < 60 || H < 60) return
        root.style.height = `${f1(H)}px`
        g = geo(W, H)
        foreStrip(fore, W, H, ctx.art.clientHeight - H, !(W / H > 1.15))
        root.classList.toggle('tall', !g.wide)
        for (const svg of [back, far, near]) svg.setAttribute('viewBox', `0 0 ${f1(W)} ${f1(H)}`)
        g.stones.forEach((p, k) => {
          const b = stones[k]
          Object.assign(b.style, { left: `${f1(p.x - p.w / 2)}px`, top: `${f1(p.y - p.h)}px`, width: `${f1(p.w)}px`, height: `${f1(p.h)}px` })
          const art = b.firstChild as SVGSVGElement
          art.setAttribute('viewBox', `${f1(-p.w / 2)} ${f1(-p.h)} ${f1(p.w)} ${f1(p.h)}`)
          art.replaceChildren(...stoneShape(KIND[k], p.w, p.h, 2990 + k * 7))
          ;(b.querySelector('.t29r-carve') as HTMLElement).style.fontSize = `${f1(clamp(p.w * 0.082, 12, 16.5))}px`
        })
        placeVoice()
        job?.cancel()
        job = sliced(paint(g), { sync: ctx.reduced || built })
        built = true
        gd.refresh()
      }
      function* paint(gg: Geo) {
        back.replaceChildren(...skyArt(gg))
        yield
        far.replaceChildren(...fieldArt(gg))
        yield
        near.replaceChildren(...wellArt(gg))
      }

      ctx.onCleanup(onSize(ctx.art, layout))
      ctx.onCleanup(onDigit((d) => pick(d - 1)))
    },
  }
}

/** The sky: the moon low on the left behind a cloud bank, long streaks of cloud, and each voice's weather waiting, faint,
 *  over its stone: a dry warm glow, a small cloud gathering over the far hill, rain clouds rolling in from the right. */
function skyArt(g: Geo): SVGElement[] {
  const { W, H, hz, zones, wide } = g
  const [mx, my, mr] = g.moon
  const q = rng(2990)
  // long thin clouds across the upper sky (a pale wash in the light theme, moonlit grey at night)
  let streaks = ''
  for (let i = 0; i < 6; i++) {
    const y = H * (0.1 + i * 0.07) + (q() - 0.5) * H * 0.03, x = W * (q() * 0.7 - 0.05), len = W * (0.18 + q() * 0.22)
    streaks += `M${f1(x)} ${f1(y)}Q${f1(x + len * 0.5)} ${f1(y - H * 0.012)} ${f1(x + len)} ${f1(y + H * 0.004)}Q${f1(x + len * 0.55)} ${f1(y + H * 0.008)} ${f1(x)} ${f1(y)}Z`
  }
  // ── J.P. Morgan: a dry warm glow, the sky clear
  const [a0, a1] = zones[0]
  const dry = s('g', { class: 't29r-w t29r-w0' },
    s('ellipse', { cx: f1((a0 + a1) / 2), cy: f1(hz - H * 0.18), rx: f1((a1 - a0) * 0.7), ry: f1(H * 0.34), fill: 'url(#t29-dry)' }))
  // ── SK hynix: a small cloud gathering over the fab, puff by puff
  const [b0, b1] = zones[1]
  const bc = (b0 + b1) / 2 - (b1 - b0) * 0.05, by = hz - H * (wide ? 0.2 : 0.17)
  let puffs = '', puffSh = ''
  for (let i = 0; i < 6; i++) {
    const x = bc + (i - 2.5) * (b1 - b0) * 0.075 + (q() - 0.5) * 6, y = by - (i % 2) * H * 0.022 - (i === 2 || i === 3 ? H * 0.02 : 0)
    const rx = (b1 - b0) * (0.075 + q() * 0.04), ry = H * (0.028 + q() * 0.014)
    puffs += blob(x, y, rx, ry, 2991 + i, 0.15, 14)
    puffSh += blob(x + rx * 0.15, y + ry * 0.45, rx * 0.8, ry * 0.45, 3091 + i, 0.2, 12)
  }
  const forming = s('g', { class: 't29r-w t29r-w1' }, s('g', { class: 't29r-grow', style: `transform-origin:${f1(bc)}px ${f1(by)}px` },
    s('path', { class: 't29r-puff', d: puffs, filter: 'url(#ink-wash)' }),
    s('path', { class: 't29r-puff-sh', d: puffSh })))
  // ── IDC: rain clouds in ink wash rolling in from the right, dark bellies, slanting rain to the field
  const [c0, c1] = zones[2]
  let cloud = '', belly = '', rain = '', spray = ''
  const cy0 = H * (wide ? 0.4 : 0.37)
  for (let i = 0; i < 7; i++) {
    const x = c0 + (c1 - c0) * (0.06 + i * 0.15) + (q() - 0.5) * 20, y = cy0 + (q() - 0.5) * H * 0.05
    cloud += blob(x, y, (c1 - c0) * (0.14 + q() * 0.08), H * (0.05 + q() * 0.03), 2993 + i, 0.18, 16)
    belly += blob(x + 6, y + H * 0.035, (c1 - c0) * (0.11 + q() * 0.05), H * 0.02, 3001 + i, 0.25, 12)
  }
  const slant = 0.32 // the wind drives it leftward as it falls
  for (let i = 0; i < (wide ? 120 : 70); i++) {
    const x = c0 + (c1 - c0) * (0.04 + q() * 1.0), y = cy0 + H * 0.04 + q() * (hz - cy0 - H * 0.02), l = H * (0.03 + q() * 0.035)
    rain += stroke([[x, y], [x - l * slant, y + l]], 0.8 + q() * 0.8, 0.3, 0.3, 0.2)
  }
  for (let i = 0; i < (wide ? 26 : 16); i++) {
    const x = c0 + (c1 - c0) * (0.08 + q() * 0.9), y = hz + H * (0.01 + q() * 0.05), r = 2 + q() * 4
    spray += `M${f1(x - r)} ${f1(y)}q${f1(r * 0.5)} ${f1(-r * 1.1)} ${f1(r)} ${f1(-r * 0.2)}M${f1(x + r * 0.2)} ${f1(y - r * 0.1)}q${f1(r * 0.5)} ${f1(-r * 0.9)} ${f1(r)} 0`
  }
  const wet = s('g', { class: 't29r-w t29r-w2' },
    s('linearGradient', { id: 't29r-cloud', x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: 0, style: 'stop-color:var(--t29-cloud);stop-opacity:0.1' }),
      s('stop', { offset: 0.55, style: 'stop-color:var(--t29-cloud);stop-opacity:0.6' }),
      s('stop', { offset: 1, style: 'stop-color:var(--t29-cloud);stop-opacity:0.9' })),
    s('g', { class: 't29r-roll' },
      s('path', { class: 't29r-cloud', d: cloud, fill: 'url(#t29r-cloud)', filter: 'url(#ink-wash)' }),
      s('path', { class: 't29r-belly', d: belly, filter: 'url(#ink-wash)' })),
    s('g', { class: 't29r-rain' }, s('path', { d: rain })),
    s('path', { class: 't29r-spray', d: spray }))
  return [
    // night thinning toward the horizon
    mist(W * 0.5, hz - H * 0.02, W * 0.9, H * 0.3),
    moon(mx, my, mr, 2989, true),
    s('path', { class: 't29r-streak', d: streaks }),
    ...(wide ? [phases(g)] : []),
    // the cloud bank the moon sinks behind (garden 10: the moon half hidden)
    s('path', { class: 't29r-bank', d: blob(mx + mr * 2.2, my + mr * 0.95, mr * 4.4, mr * 0.5, 2988, 0.18, 18) + blob(mx - mr * 0.6, my + mr * 1.45, mr * 3, mr * 0.34, 2987, 0.2, 14) }),
    dry,
    forming,
    wet,
  ]
}

/** "Bao giờ đầy lại?" written in the sky (a wide frame; a phone's sky holds the voices): the month's moons on a long arc
 *  from tonight's, waning to a dark new moon over the drought (J.P. Morgan), a crescent growing over the fab (SK hynix),
 *  a full moon not yet risen, only its rim, over the rain (IDC). Each heard voice lights its own moon. */
function phases(g: Geo): SVGElement {
  const { W, H, zones } = g
  const [mx, my, mr] = g.moon
  // lit fraction (−: waning, lit on the left; +: waxing, lit on the right) and where each moon sits along the arc
  const F = [-0.7, -0.35, -0.08, 0, 0.18, 0.5, 1]
  const X = [mx + mr * 3.4, mx + mr * 6.4, (zones[0][0] + zones[0][1]) * 0.5 - W * 0.06, (zones[0][0] + zones[0][1]) * 0.5 + W * 0.02,
    (zones[1][0] + zones[1][1]) * 0.5 - W * 0.04, (zones[1][0] + zones[1][1]) * 0.5 + W * 0.04, (zones[2][0] + zones[2][1]) * 0.5]
  const kids = F.map((f, k) => {
    const x = X[k], t = (x - mx) / (W - mx)
    // the moon's road across a month: down into the dark over the drought, climbing again toward the rain
    // (kept under the voices, which are written at the top of the sky)
    const y = k === F.length - 1 ? my + H * 0.17 : my + Math.sin(Math.PI * Math.min(1, t * 1.15)) * H * 0.17 + (k % 2 ? H * 0.012 : 0)
    const r = k === F.length - 1 ? mr * 1.3 : mr * (0.36 + 0.3 * t)
    const a = Math.abs(f), side = f < 0 ? 0 : 1 // waxing: the right limb lit
    const tx = r * Math.abs(1 - 2 * a)
    // the lit limb (half circle), back along the terminator (an ellipse: bulging out for a crescent, in for gibbous)
    const lit = a === 0 ? '' : a === 1 ? `M${f1(x)} ${f1(y - r)}A${f1(r)} ${f1(r)} 0 1 1 ${f1(x)} ${f1(y + r)}A${f1(r)} ${f1(r)} 0 1 1 ${f1(x)} ${f1(y - r)}Z`
      : `M${f1(x)} ${f1(y - r)}A${f1(r)} ${f1(r)} 0 0 ${side} ${f1(x)} ${f1(y + r)}A${f1(tx)} ${f1(r)} 0 0 ${a < 0.5 ? 1 - side : side} ${f1(x)} ${f1(y - r)}Z`
    const who = k === 3 ? 0 : k === 5 ? 1 : k === F.length - 1 ? 2 : -1
    return s('g', { class: `t29r-ph${who >= 0 ? ` t29r-ph-${who}` : ''}${k === F.length - 1 ? ' t29r-ph-full' : ''}` },
      s('circle', { class: 't29r-ph-disc', cx: f1(x), cy: f1(y), r: f1(r) }),
      lit ? s('path', { class: 't29r-ph-lit', d: lit }) : null)
  })
  return s('g', { class: 't29r-phases' }, ...kids)
}

/** The far field: ink hills on the horizon (the middle one carries the fab, the left ones waver in the heat), the dry plain
 *  coming forward (cracking where the heat is), a worn path from the well out past the stones, tufts and pebbles. */
function fieldArt(g: Geo): SVGElement[] {
  const { W, H, hz, zones, well, stones, wide } = g
  const q = rng(3010)
  // ── the fab on the far hill over the block: a long hall with a saw-tooth roof, a stack, bamboo scaffolding, a crane
  const [b0, b1] = zones[1]
  const fx = stones[1].x + (wide ? -W * 0.01 : W * 0.02), fy = hz - H * 0.012
  const fw = (b1 - b0) * (wide ? 0.42 : 0.5), fh = fw * 0.26
  let saw = ''
  for (let i = 0; i < 5; i++) saw += `l${f1(fw / 10)} ${f1(-fh * 0.35)}l${f1(fw / 10)} ${f1(fh * 0.35)}`
  const hall = `M${f1(fx - fw / 2)} ${f1(fy)}V${f1(fy - fh * 0.6)}${saw}V${f1(fy)}Z`
  const stack = `M${f1(fx - fw * 0.32)} ${f1(fy - fh * 0.6)}v${f1(-fh * 1.2)}h${f1(fw * 0.05)}v${f1(fh * 1.2)}Z`
  let scaf = ''
  const sx0 = fx + fw * 0.1, sx1 = fx + fw * 0.55
  for (let i = 0; i <= 6; i++) scaf += stroke([[sx0 + ((sx1 - sx0) * i) / 6, fy], [sx0 + ((sx1 - sx0) * i) / 6 + 0.4, fy - fh * 1.3]], 1, 0.05, 0.05, 0.6)
  for (let j = 1; j <= 4; j++) scaf += stroke([[sx0 - 2, fy - (fh * 1.25 * j) / 4], [sx1 + 2, fy - (fh * 1.25 * j) / 4 + 0.6]], 0.9, 0.05, 0.05, 0.6)
  scaf += stroke([[sx0, fy], [sx1, fy - fh * 1.25]], 0.8, 0.05, 0.05, 0.6)
  const mast = fx + fw * 0.78
  const crane = stroke([[mast, fy], [mast, fy - fh * 2.8]], 1.6, 0.02, 0.02, 0.7) + stroke([[mast - fw * 0.42, fy - fh * 2.7], [mast + fw * 0.18, fy - fh * 2.75]], 1.3, 0.02, 0.02, 0.7) +
    stroke([[mast - fw * 0.35, fy - fh * 2.7], [mast - fw * 0.35, fy - fh * 1.6]], 0.7, 0.02, 0.02, 0.8) + stroke([[mast, fy - fh * 2.8], [mast - fw * 0.42, fy - fh * 2.7]], 0.6, 0.02, 0.02, 0.8)
  let masons = ''
  const fig = (x: number, y: number, s1: number, lean = 0) => {
    masons += `M${f1(x - s1 * 0.5)} ${f1(y - s1 * 2.1)}L${f1(x + lean)} ${f1(y - s1 * 2.7)}L${f1(x + s1 * 0.5)} ${f1(y - s1 * 2.1)}Z`
    masons += stroke([[x + lean * 0.6, y - s1 * 2], [x, y - s1 * 0.9]], s1 * 0.55, 0.1, 0.1, 0.6)
    masons += stroke([[x, y - s1 * 0.9], [x - s1 * 0.35, y]], s1 * 0.3, 0.1, 0.1, 0.6) + stroke([[x, y - s1 * 0.9], [x + s1 * 0.35, y]], s1 * 0.3, 0.1, 0.1, 0.6)
  }
  const ms = Math.max(2.6, fh * 0.13)
  fig(fx - fw * 0.62, fy, ms, 1)
  fig(fx - fw * 0.76, fy, ms * 0.95, -1)
  fig(sx0 + (sx1 - sx0) * 0.3, fy - (fh * 1.25) / 2, ms * 0.9)
  fig(mast + fw * 0.1, fy, ms)
  masons += stroke([[fx - fw * 0.8, fy - ms * 1.6], [fx - fw * 0.56, fy - ms * 1.7]], ms * 0.35, 0.05, 0.05, 0.6)
  const fab = s('g', { class: 't29r-w t29r-w1 t29r-fab' },
    s('path', { class: 't29r-fab-hall', d: hall + stack }),
    s('path', { class: 't29r-fab-win', d: Array.from({ length: 6 }, (_, i) => `M${f1(fx - fw * 0.42 + i * fw * 0.14)} ${f1(fy - fh * 0.38)}h${f1(fw * 0.05)}v${f1(fh * 0.16)}h${f1(-fw * 0.05)}Z`).join('') }),
    s('path', { class: 't29r-fab-line', d: scaf + crane }),
    s('path', { class: 't29r-masons', d: masons }))
  // ── the heat over the left stretch of the horizon: the far ridge again in thin slices that slide apart (a mirage)
  const [a0, a1] = zones[0]
  const hr = ridge(a0 - W * 0.04, a1 + W * 0.02, hz + 2, H * (wide ? 0.13 : 0.1), 2994, 3)
  const hd = `M${f1(a0 - W * 0.04)} ${f1(hz + 2)}L${hr.map(P).join('L')}L${f1(a1 + W * 0.02)} ${f1(hz + 2)}Z`
  const band = H * (wide ? 0.13 : 0.1)
  const slices: SVGElement[] = []
  for (let i = 0; i < 7; i++) {
    const y0 = hz - band + (band * i) / 7, id = `t29r-hs${i}`
    slices.push(s('g', { class: 't29r-slice', style: `--i:${i}` },
      s('clipPath', { id }, s('rect', { x: f1(a0 - W * 0.05), y: f1(y0), width: f1(a1 - a0 + W * 0.08), height: f1(band / 7 + 1.5) })),
      s('path', { class: 't29r-mirage', d: hd, 'clip-path': `url(#${id})` })))
  }
  // warm ripples of air: short broken dashes over the ridge, denser low down, fading up
  let shimmer = ''
  for (let i = 0; i < 6; i++) {
    const y = hz - H * (0.008 + i * 0.022)
    let x = a0 + q() * 30
    while (x < a1 - 20) {
      const len = (a1 - a0) * (0.04 + q() * 0.08)
      if (q() > 0.3 + i * 0.08) {
        const pts: Pt[] = []
        for (let k = 0; k <= 6; k++) pts.push([x + (len * k) / 6, y + Math.sin((x + (len * k) / 6) * 0.06 + i * 1.9) * (1.2 + i * 0.3)])
        shimmer += stroke(pts, 1.1 + (5 - i) * 0.18, 0.4, 0.4, 0.1)
      }
      x += len + (a1 - a0) * (0.02 + q() * 0.05)
    }
  }
  // cracks in the plain where the heat lies, finer far, heavier near
  let cracks = ''
  for (let i = 0; i < 54; i++) {
    const x = a0 + q() * (a1 - a0 + W * 0.04), y = hz + Math.pow(q(), 0.8) * (H * 0.98 - hz)
    const k = (y - hz) / (H - hz)
    let p: Pt = [x, y]
    const pts: Pt[] = [p]
    for (let j = 0; j < 3; j++) {
      p = [p[0] + (q() - 0.5) * 46 * (0.3 + k), p[1] + (q() - 0.3) * 5 * (0.3 + k)]
      pts.push(p)
    }
    cracks += stroke(pts, 0.5 + k * 1.6, 0.2, 0.3, 0.2)
  }
  const drought = s('g', { class: 't29r-w t29r-w0' },
    s('path', { class: 't29r-crack', d: cracks }),
    s('g', { class: 't29r-heat' }, ...slices),
    s('g', { class: 't29r-shimmer' }, s('path', { d: shimmer })))
  // the plain: darker toward us; a worn path from the well out along the stones toward the horizon
  const field = `M0 ${f1(hz - H * 0.012)}H${f1(W)}V${f1(H)}H0Z`
  const way: Pt[] = [[well.cx + well.rx * 0.6, well.cy + well.ry + well.hc * 1.1], [stones[0].x, stones[0].y + H * 0.01], [stones[1].x - stones[1].w * 0.2, stones[1].y + H * 0.008], [stones[2].x - stones[2].w * 0.4, stones[2].y + H * 0.004], [W * (wide ? 0.95 : 0.98), hz + H * 0.012]]
  const wayPts = way.slice(1).reduce<Pt[]>((acc, p, i) => acc.concat(curve(way[i], [(way[i][0] + p[0]) / 2, (way[i][1] + p[1]) / 2 + H * 0.012], p, 8).slice(i ? 1 : 0)), [])
  const wayW = (y: number) => clamp(((y - hz) / (H - hz)) * H * 0.06, 2, 44)
  // the worn way: a pale band of trodden earth, wide near, a thread by the horizon, broken by tufts
  const rev = [...wayPts].reverse()
  let path = ''
  for (let i = 0; i < rev.length - 4; i += 4) path += stroke(rev.slice(i, i + 5), wayW(rev[Math.min(i + 4, rev.length - 1)][1]) * 0.9, 0.3, 0.3, 0.3)
  let edge = ''
  for (let i = 2; i < wayPts.length - 1; i += 2) {
    const [x, y] = wayPts[i]
    edge += stroke([[x - wayW(y) * 0.9, y + wayW(y) * 0.12], [x - wayW(y) * 0.3, y + wayW(y) * 0.2]], 0.5 + wayW(y) * 0.035, 0.3, 0.3, 0.2)
  }
  let tufts = '', pebbles = ''
  for (let i = 0; i < (wide ? 140 : 80); i++) {
    const x = q() * W, y = hz + Math.pow(q(), 0.75) * (H - hz)
    const k = (y - hz) / (H - hz)
    tufts += stroke([[x, y], [x + (q() - 0.5) * 3, y - 2 - k * 9]], 0.6 + k * 1.1, 0.1, 0.6, 0.2)
  }
  for (let i = 0; i < (wide ? 40 : 22); i++) {
    const x = q() * W, y = hz + H * 0.02 + Math.pow(q(), 0.7) * (H - hz), k = (y - hz) / (H - hz)
    pebbles += blob(x, y, 1.5 + k * 5, 1 + k * 2.4, 3040 + i, 0.25, 8)
  }
  return [
    mist(W * 0.5, hz - H * 0.04, W * 0.8, H * 0.08),
    hills(-W * 0.05, W * 0.46, hz + 2, H * (wide ? 0.11 : 0.09), 2994, 0.82, 3),
    hills(W * 0.42, W * 0.82, hz + 2, H * (wide ? 0.085 : 0.075), 2995, 0.6, 2),
    hills(W * 0.7, W * 1.05, hz + 2, H * 0.1, 2996, 0.82, 3),
    fab,
    mist(W * 0.5, hz + H * 0.004, W * 0.85, H * 0.025),
    s('linearGradient', { id: 't29r-fieldfade', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, style: 'stop-color:var(--t29-field);stop-opacity:0' }), s('stop', { offset: 0.07, style: 'stop-color:var(--t29-field);stop-opacity:1' })),
    s('path', { class: 't29r-field', d: field, fill: 'url(#t29r-fieldfade)' }),
    s('rect', { class: 't29r-field-shade', x: 0, y: f1(hz), width: f1(W), height: f1(H - hz), fill: 'url(#t29-dusk)' }),
    // the moon low on the left lights the plain under it a little
    s('ellipse', { class: 't29r-moonpool', cx: f1(g.moon[0] + W * 0.08), cy: f1(hz + H * 0.08), rx: f1(W * (wide ? 0.32 : 0.5)), ry: f1(H * 0.12), fill: 'url(#t29-glint)' }),
    s('path', { class: 't29r-path', d: path }),
    s('path', { class: 't29r-path-edge', d: edge }),
    s('path', { class: 't29r-pebble', d: pebbles }),
    s('path', { class: 't29r-tuft', d: tufts }),
    mist(W * 0.5, hz + H * 0.006, W * 0.75, H * 0.03),
    drought,
  ]
}

/** Foreground ground accents: building cast shadows, a quiet shallow stream pool that fills with moonlight when rain arrives,
 *  and foreground meadow grasses (replacing the oversized redundant stone well so the three organizations take centre stage). */
function wellArt(g: Geo): SVGElement[] {
  const { W, H, stones, wide } = g
  const shadows = stones.map((st) => blob(st.x + st.w * 0.18, st.y + st.h * 0.01, st.w * 0.54, Math.max(5, st.h * 0.085), 3100 + Math.round(st.x), 0.12, 16)).join('')
  const contact = stones.map((st) => blob(st.x, st.y + 1, st.w * 0.48, Math.max(3, st.h * 0.045), 3110 + Math.round(st.x), 0.08, 14)).join('')
  // subtle shallow rain-fed garden stream across the far-right foreground that catches the moon once IDC's rain rolls in
  const sx = W * (wide ? 0.78 : 0.72), sy = H * (wide ? 0.87 : 0.86), srx = W * (wide ? 0.16 : 0.24), sry = H * 0.032
  const reflect = s('g', { class: 't29r-w t29r-w2 t29r-reflect', style: `transform-origin:${f1(sx)}px ${f1(sy)}px` },
    s('ellipse', { class: 't29r-water', cx: f1(sx), cy: f1(sy), rx: f1(srx), ry: f1(sry), opacity: 0.78 }),
    s('ellipse', { class: 't29r-moon-halo', cx: f1(sx), cy: f1(sy), rx: f1(srx * 0.55), ry: f1(sry * 0.9), fill: 'url(#t29-glint)' }),
    s('path', { class: 't29r-ripple', d: stroke([[sx - srx * 0.42, sy - sry * 0.15], [sx + srx * 0.36, sy - sry * 0.15]], 1.4, 0.3, 0.3, 0.2) + stroke([[sx - srx * 0.28, sy + sry * 0.28], [sx + srx * 0.45, sy + sry * 0.26]], 1.1, 0.3, 0.3, 0.2) }))
  return [
    s('path', { class: 't29r-shadow', d: shadows }),
    s('path', { class: 't29r-contact', d: contact }),
    reflect,
    grass(W * (wide ? 0.04 : 0.05), H * 1.0, H * 0.075, 3021),
    grass(W * (wide ? 0.96 : 0.95), H * 1.0, H * 0.075, 3023),
    grass(stones[0].x - stones[0].w * 0.52, stones[0].y + 2, stones[0].w * 0.16, 3029),
    grass(stones[1].x + stones[1].w * 0.5, stones[1].y + 2, stones[1].w * 0.15, 3031),
    grass(stones[2].x + stones[2].w * 0.48, stones[2].y + 2, stones[2].w * 0.16, 3022),
  ]
}

/** Three bespoke ink-wash architectural buildings tailored to each organization's real-world role:
 *  - 'slab'   → J.P. Morgan: dignified colonnade financial pavilion on a stepped stone plinth
 *  - 'block'  → SK hynix: cleanroom semiconductor fab hall with saw-tooth roof, vent stack & crane
 *  - 'pebble' → IDC: tiered market-research archive hall & moonlit observatory dome */
function stoneShape(kind: (typeof KIND)[number], w: number, h: number, seed: number): SVGElement[] {
  const poly = (pts: Pt[]) => `M${pts.map(([x, y]) => `${f1(x * w)} ${f1(y * h)}`).join('L')}Z`
  const ink = (pts: Pt[], wd: number) => stroke(pts.map(([x, y]) => [x * w, y * h] as Pt), wd, 0.12, 0.16, 0.3)
  if (kind === 'slab') {
    // J.P. Morgan — classical financial hall with stepped plinth, four pillars & stately curved pavilion roof
    const plinth: Pt[] = [[-0.48, 0], [-0.46, -0.22], [0.46, -0.22], [0.48, 0]]
    const hall: Pt[] = [[-0.4, -0.22], [-0.4, -0.68], [0.4, -0.68], [0.4, -0.22]]
    const shade: Pt[] = [[0.14, -0.22], [0.14, -0.68], [0.4, -0.68], [0.4, -0.22]]
    const roof: Pt[] = [[-0.5, -0.66], [-0.32, -0.95], [0.32, -0.95], [0.5, -0.66]]
    const roofShade: Pt[] = [[0.06, -0.95], [0.32, -0.95], [0.5, -0.66], [0.18, -0.66]]
    const cols = [-0.31, -0.11, 0.11, 0.31].map((cx) => poly([[cx - 0.032, -0.22], [cx - 0.028, -0.66], [cx + 0.028, -0.66], [cx + 0.032, -0.22]])).join('')
    const wins = [-0.21, 0, 0.21].map((cx) => poly([[cx - 0.045, -0.34], [cx - 0.045, -0.56], [cx + 0.045, -0.56], [cx + 0.045, -0.34]])).join('')
    return [
      s('path', { class: 't29r-st-body', d: poly(hall), filter: 'url(#ink-rough)' }),
      s('path', { class: 't29r-st-shade', d: poly(shade) }),
      s('path', { class: 't29r-bldg-win', d: wins }),
      s('path', { class: 't29r-st-lit', d: cols }),
      s('path', { class: 't29r-bldg-roof', d: poly(roof), filter: 'url(#ink-rough)' }),
      s('path', { class: 't29r-st-shade', d: poly(roofShade) }),
      s('path', { class: 't29r-st-front', d: poly(plinth), filter: 'url(#ink-rough)' }),
      s('path', { class: 't29r-st-ink', d: ink([[-0.5, -0.66], [0.5, -0.66]], 1.8) + ink([[-0.48, 0], [0.48, 0]], 1.8) }),
      s('path', { class: 't29r-st-rim', d: ink([[-0.49, -0.67], [-0.32, -0.95], [0.31, -0.95]], 1.5) }),
    ]
  }
  if (kind === 'block') {
    // SK hynix — modern semiconductor fab workshop with saw-tooth roofline, cleanroom window bays & slim vent stack
    const plinth: Pt[] = [[-0.48, 0], [-0.47, -0.22], [0.47, -0.22], [0.48, 0]]
    const stack: Pt[] = [[-0.41, -0.64], [-0.4, -0.98], [-0.32, -0.98], [-0.31, -0.64]]
    const body: Pt[] = [[-0.46, -0.22], [-0.46, -0.68], [-0.3, -0.84], [-0.26, -0.68], [-0.08, -0.84], [-0.04, -0.68], [0.14, -0.84], [0.18, -0.68], [0.36, -0.84], [0.46, -0.68], [0.46, -0.22]]
    const shade: Pt[] = [[0.2, -0.22], [0.2, -0.7], [0.36, -0.84], [0.46, -0.68], [0.46, -0.22]]
    const wins = [-0.34, -0.17, 0, 0.17, 0.34].map((cx) => poly([[cx - 0.055, -0.36], [cx - 0.055, -0.54], [cx + 0.055, -0.54], [cx + 0.055, -0.36]])).join('')
    const roofBand = ink([[-0.46, -0.68], [-0.3, -0.84], [-0.26, -0.68], [-0.08, -0.84], [-0.04, -0.68], [0.14, -0.84], [0.18, -0.68], [0.36, -0.84], [0.46, -0.68]], 2.2)
    return [
      s('path', { class: 't29r-bldg-roof', d: poly(stack) }),
      s('path', { class: 't29r-st-body', d: poly(body), filter: 'url(#ink-rough)' }),
      s('path', { class: 't29r-st-shade', d: poly(shade) }),
      s('path', { class: 't29r-bldg-win', d: wins }),
      s('path', { class: 't29r-st-front', d: poly(plinth), filter: 'url(#ink-rough)' }),
      s('path', { class: 't29r-st-ink', d: roofBand + ink([[-0.48, 0], [0.48, 0]], 1.8) }),
      s('path', { class: 't29r-st-rim', d: ink([[-0.45, -0.69], [-0.3, -0.84]], 1.4) + ink([[-0.25, -0.69], [-0.08, -0.84]], 1.4) + ink([[-0.03, -0.69], [0.14, -0.84]], 1.4) }),
    ]
  }
  // IDC — market-research archive hall & moonlit observatory dome watching the horizon
  const plinth: Pt[] = [[-0.46, 0], [-0.45, -0.22], [0.45, -0.22], [0.46, 0]]
  const lower: Pt[] = [[-0.41, -0.22], [-0.4, -0.56], [0.4, -0.56], [0.41, -0.22]]
  const eave: Pt[] = [[-0.47, -0.54], [-0.36, -0.64], [0.36, -0.64], [0.47, -0.54]]
  const tower: Pt[] = [[-0.24, -0.64], [-0.22, -0.82], [0.22, -0.82], [0.24, -0.64]]
  const dome = `M${f1(-0.22 * w)} ${f1(-0.81 * h)}A${f1(0.22 * w)} ${f1(0.16 * h)} 0 0 1 ${f1(0.22 * w)} ${f1(-0.81 * h)}Z`
  const wins = [-0.24, 0, 0.24].map((cx) => poly([[cx - 0.05, -0.32], [cx - 0.05, -0.47], [cx + 0.05, -0.47], [cx + 0.05, -0.32]])).join('') +
    poly([[-0.07, -0.68], [-0.07, -0.78], [0.07, -0.78], [0.07, -0.68]])
  return [
    s('path', { class: 't29r-st-body', d: poly(lower), filter: 'url(#ink-rough)' }),
    s('path', { class: 't29r-st-shade', d: poly([[0.12, -0.22], [0.12, -0.56], [0.4, -0.56], [0.41, -0.22]]) }),
    s('path', { class: 't29r-bldg-roof', d: poly(eave), filter: 'url(#ink-rough)' }),
    s('path', { class: 't29r-st-body', d: poly(tower) }),
    s('path', { class: 't29r-bldg-roof', d: dome }),
    s('path', { class: 't29r-bldg-win', d: wins }),
    s('path', { class: 't29r-st-front', d: poly(plinth), filter: 'url(#ink-rough)' }),
    s('path', { class: 't29r-st-ink', d: ink([[0, -0.97], [0, -1.04]], 1.6) + ink([[-0.46, 0], [0.46, 0]], 1.8) }),
    s('path', { class: 't29r-st-rim', d: stroke(curve([-0.2 * w, -0.82 * h], [-0.08 * w, -0.97 * h], [0.08 * w, -0.95 * h], 10), 1.4, 0.2, 0.2, 0.2) }),
    s('circle', { class: 't29r-bldg-finial', cx: 0, cy: f1(-1.04 * h), r: f1(Math.max(2, w * 0.015)), 'data-seed': seed }),
  ]
}
