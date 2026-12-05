import { fill, h, nextId, s } from '../../core/dom'
import { blob, curve, onDigit, rng, stroke, type Pt } from '../../ui/part2/ink'
import { hills, mist, moon, pine, toro } from '../../ui/part2/paint'
import type { SceneCtx } from '../types'
import C from '../../content/tram-26.json'
import { F, f1, grad, place, stage } from '../t25/kit'

/** how human the statue's shadow looks under each lamp (gwt, hot, iit, bio): an illustration of each theory's verdict */
const PERSON = [1, 0.6, 0, 0]

const stone = (d: string) => [
  s('path', { class: 't26l-stone', d, fill: 'url(#p2-rock)' }),
  s('path', { d, fill: 'url(#p2-shade)' }),
]
const halo = (x: number, y: number, r: number) => s('circle', { class: 't26l-halo', cx: f1(x), cy: f1(y), r: f1(r), fill: 'url(#p2-lamp)' })
const pool = (x: number, y: number, rx: number) => s('ellipse', { class: 't26l-pool', cx: f1(x), cy: f1(y), rx: f1(rx), ry: f1(rx * 0.34), fill: 'url(#p2-lamp)' })
const flame = (x: number, y: number, r: number) => s('path', {
  class: 't26l-flame',
  d: `M${f1(x)} ${f1(y - r * 1.35)}Q${f1(x + r * 0.85)} ${f1(y + r * 0.1)} ${f1(x)} ${f1(y + r * 0.9)}Q${f1(x - r * 0.85)} ${f1(y + r * 0.1)} ${f1(x)} ${f1(y - r * 1.35)}Z`,
})
const contact = (x: number, y: number, rx: number) => s('ellipse', { class: 't26l-contact', cx: f1(x + rx * 0.15), cy: f1(y), rx: f1(rx), ry: f1(rx * 0.2) })

/** Yukimi: the snow-viewing lantern — a wide umbrella roof on a squat firebox and three bowed legs. */
function yukimi(x: number, y: number, H: number) {
  const u = H / 8.2
  const P = (a: number, b: number) => `${f1(x + a * u)} ${f1(y - b * u)}`
  const legs = stroke(curve([x - 2.5 * u, y], [x - 2.1 * u, y - 2.2 * u], [x - 1 * u, y - 3.1 * u], 8), u * 0.75, 0.05, 0.05, 0.7) +
    stroke(curve([x + 2.5 * u, y], [x + 2.1 * u, y - 2.2 * u], [x + 1 * u, y - 3.1 * u], 8), u * 0.75, 0.05, 0.05, 0.7) +
    stroke(curve([x + 0.3 * u, y + 0.35 * u], [x + 0.3 * u, y - 1.6 * u], [x + 0.1 * u, y - 3 * u], 8), u * 0.7, 0.05, 0.05, 0.7)
  const deck = `M${P(-1.7, 3)}L${P(1.7, 3)}L${P(1.4, 3.7)}L${P(-1.4, 3.7)}Z`
  const box = `M${P(-1.15, 3.7)}L${P(1.15, 3.7)}L${P(1.05, 5.5)}L${P(-1.05, 5.5)}Z`
  const roof = `M${P(-3.5, 5.55)}Q${P(-1.7, 5.75)} ${P(-0.45, 7.15)}L${P(0.45, 7.15)}Q${P(1.7, 5.75)} ${P(3.5, 5.55)}L${P(3.6, 5.85)}L${P(3.35, 5.3)}L${P(-3.35, 5.3)}L${P(-3.6, 5.85)}Z`
  return [
    pool(x, y + 0.1 * u, 4.4 * u),
    contact(x, y, 2.8 * u), halo(x, y - 4.6 * u, 4.4 * u),
    ...stone(legs + deck + box),
    s('rect', { class: 't26l-fire', x: f1(x - 0.62 * u), y: f1(y - 5.25 * u), width: f1(1.24 * u), height: f1(1.25 * u), rx: f1(0.18 * u) }),
    flame(x, y - 4.62 * u, 0.36 * u),
    ...stone(roof + blob(x, y - 7.55 * u, 0.42 * u, 0.42 * u, 5, 0.1, 10)),
    s('path', { class: 't26l-rim', d: stroke([[x - 3.2 * u, y - 5.6 * u], [x - 0.5 * u, y - 7.15 * u]], u * 0.16, 0.2, 0.3, 0.2) }),
    s('path', { class: 'zk-ink t26l-ink', d: stroke([[x - 3.5 * u, y - 5.55 * u], [x, y - 5.32 * u], [x + 3.5 * u, y - 5.55 * u]], u * 0.22, 0.1, 0.1, 0.3) + stroke([[x - 1.7 * u, y - 3 * u], [x + 1.7 * u, y - 3 * u]], u * 0.16, 0.1, 0.2, 0.3) }),
  ]
}

/** Oribe: a square shaft planted straight in the ground (a figure carved on it), a flared seat, a box, a low cap. */
function oribe(x: number, y: number, H: number) {
  const u = H / 9.3
  const P = (a: number, b: number) => `${f1(x + a * u)} ${f1(y - b * u)}`
  const shaft = `M${P(-0.55, 0)}L${P(0.55, 0)}L${P(0.62, 4.7)}L${P(-0.62, 4.7)}Z`
  const seat = `M${P(-0.62, 4.6)}Q${P(-1.3, 4.9)} ${P(-1.35, 5.4)}L${P(1.35, 5.4)}Q${P(1.3, 4.9)} ${P(0.62, 4.6)}Z`
  const box = `M${P(-0.95, 5.4)}L${P(0.95, 5.4)}L${P(0.95, 7.3)}L${P(-0.95, 7.3)}Z`
  const cap = `M${P(-1.55, 7.3)}L${P(1.55, 7.3)}L${P(0.5, 8.2)}L${P(-0.5, 8.2)}Z`
  return [
    pool(x, y + 0.1 * u, 3.6 * u),
    contact(x, y, 1.3 * u), halo(x, y - 6.3 * u, 4.2 * u),
    ...stone(shaft + seat + box),
    s('rect', { class: 't26l-fire', x: f1(x - 0.52 * u), y: f1(y - 7.05 * u), width: f1(1.04 * u), height: f1(1.35 * u), rx: f1(0.16 * u) }),
    flame(x, y - 6.36 * u, 0.34 * u),
    ...stone(cap + blob(x, y - 8.65 * u, 0.4 * u, 0.45 * u, 7, 0.1, 10)),
    s('path', { class: 't26l-rim', d: stroke([[x - 1.45 * u, y - 7.35 * u], [x - 0.45 * u, y - 8.2 * u]], u * 0.16, 0.2, 0.3, 0.2) }),
    s('path', { class: 'zk-ink t26l-ink', d: stroke([[x, y - 3.9 * u], [x + 0.05 * u, y - 2.1 * u]], u * 0.16, 0.2, 0.3, 0.3) + blob(x, y - 4.15 * u, 0.17 * u, 0.2 * u, 3, 0.1, 8) + stroke([[x - 0.3 * u, y - 3.3 * u], [x + 0.32 * u, y - 3.25 * u]], u * 0.1, 0.3, 0.3, 0.3) + stroke([[x - 1.55 * u, y - 7.3 * u], [x + 1.55 * u, y - 7.32 * u]], u * 0.2, 0.1, 0.1, 0.3) }),
  ]
}

/** Yama-dōrō: a mountain lantern of rough stones stacked as found — a rock, a post, a holed stone, a slab. */
function yama(x: number, y: number, H: number) {
  const u = H / 7.6
  return [
    pool(x, y + 0.1 * u, 4.0 * u),
    contact(x, y, 1.9 * u), halo(x + 0.1 * u, y - 5.3 * u, 4.0 * u),
    ...stone(blob(x, y - 0.55 * u, 1.65 * u, 0.75 * u, 11, 0.18, 12) + blob(x - 0.1 * u, y - 2.8 * u, 0.62 * u, 1.75 * u, 12, 0.16, 12) + blob(x + 0.1 * u, y - 5.3 * u, 1.25 * u, 1.05 * u, 13, 0.14, 12)),
    s('path', { class: 't26l-fire', d: blob(x + 0.15 * u, y - 5.3 * u, 0.5 * u, 0.52 * u, 14, 0.15, 10) }),
    flame(x + 0.15 * u, y - 5.3 * u, 0.32 * u),
    ...stone(blob(x - 0.05 * u, y - 6.75 * u, 1.95 * u, 0.45 * u, 15, 0.12, 12)),
    s('path', { class: 't26l-moss', d: blob(x - 0.6 * u, y - 7.05 * u, 0.9 * u, 0.2 * u, 16, 0.3, 10) + blob(x + 0.9 * u, y - 0.95 * u, 0.6 * u, 0.2 * u, 17, 0.3, 10), filter: 'url(#ink-wash)' }),
  ]
}

/** A woodblock print: a faceless statue on raked sand atop a mossy hill, four different stone lanterns: each light casts another shadow. */
export function lampsScene(ctx: SceneCtx) {
  const K = C.scenes.lamps
  const n = K.lamps.length
  const lit = new Set<number>()
  let active = -1
  let done = false
  const lampG = K.lamps.map(() => s('g', { class: 't26l-lampg' }))
  const nums = K.lamps.map((_, i) => h('span', { class: 'zk-lab t26l-num', 'aria-hidden': 'true' }, String(i + 1)))
  const setHover = (i: number, on: boolean) => lampG[i].classList.toggle('hover', on)
  const btns = K.lamps.map((l, i) => {
    const b = h('button', { class: 'zk-hit t26l-lamp', type: 'button', 'aria-pressed': 'false', 'aria-label': fill(K.lampAria, { name: l.name }), onClick: () => light(i) })
    b.addEventListener('pointerenter', () => setHover(i, true))
    b.addEventListener('pointerleave', () => setHover(i, false))
    b.addEventListener('focus', () => setHover(i, true))
    b.addEventListener('blur', () => setHover(i, false))
    return b
  })
  const statue = h('p', { class: 'zk-lab t26l-statue' }, K.statue)
  const count = h('p', { class: 'p2-eyebrow' }, fill(K.count, { n: 0, total: n }))
  const labels = K.lamps.map((l, i) => {
    const b = h('button', { type: 'button', onClick: () => {
      btns[i].focus({ preventScroll: true })
      light(i)
    } }, h('span', { 'aria-hidden': 'true' }, String(i + 1)), l.name)
    b.addEventListener('pointerenter', () => setHover(i, true))
    b.addEventListener('pointerleave', () => setHover(i, false))
    return b
  })
  const card = h('div', { class: 'zk-note t26l-card' }, count, h('div', { class: 't26l-key' }, ...labels))
  const rot = s('g', { class: 't26l-rot' })
  const person = s('g', { class: 't26l-sh t26l-sh-person' })
  const rock = s('g', { class: 't26l-sh t26l-sh-rock' })
  rot.append(person, rock)
  const shadow = s('g', { class: 't26l-shadow-plane' }, rot)
  const beamOuter = s('path', { class: 't26l-beam t26l-beam-outer' })
  const beamCore = s('path', { class: 't26l-beam t26l-beam-core' })
  const statuePool = s('ellipse', { class: 't26l-beam t26l-statue-pool' })
  const beam = s('g', { class: 't26l-beam-wrap' }, beamOuter, beamCore, statuePool)
  const statueLight = s('path', { class: 't26l-statue-light' })
  const warmRimL = s('path', { class: 't26l-warmrim' })
  const warmRimR = s('path', { class: 't26l-warmrim' })
  const clip = nextId('t26l')
  const sandClip = nextId('t26s')
  const beamOuterId = nextId('t26bo')
  const beamCoreId = nextId('t26bc')
  const beamBlurId = nextId('t26bb')
  const shadowBlurId = nextId('t26sb')
  const shadowFadeId = nextId('t26sf')
  const statueLightId = nextId('t26sl')
  let beamOuterG: SVGLinearGradientElement | null = null
  let beamCoreG: SVGLinearGradientElement | null = null
  let statueLightG: SVGLinearGradientElement | null = null
  let lampXY: Pt[] = []
  let flameXY: Pt[] = []
  let foot: Pt = [0, 0]
  let curSt = 80
  let curFlat = 0.38

  const { root, svg } = stage(ctx, 't26l', K.art, [K.insight], (W, H, Hraw) => {
    // Align the statue, paired lamps and reading strip to the same viewport axis.
    const gx = W / 2
    const gap = Math.min(20, H * 0.035)
    const reading = Math.min(H * 0.38, W < 640 ? 174 : 146)
    const artHeight = H - reading - gap
    const st = Math.min(artHeight * 0.235, W * 0.14, 150)
    curSt = st
    const rx = Math.min(W * 0.423, st * 3.7), ry = rx * 0.34
    const above = st * 1.43 + ry * 0.91, below = st * 0.2 + ry * 1.07
    const top = Math.max(0, (artHeight - above - below) / 2)
    const gy = top + above
    const sy = gy + st * 0.2 // the sand's centre, a little in front of the statue
    const r = rng(2601)
    const t = st * 1.6
    const ang = [-163, -122, -58, -17].map((d) => (d * Math.PI) / 180)
    lampXY = ang.map((a) => [gx + Math.cos(a) * rx * 0.94, sy + Math.sin(a) * ry * 1.02])
    // Exact firebox flame coordinates for each of the 4 lantern architectures (toro, yukimi, oribe, yama)
    flameXY = [
      [lampXY[0][0], lampXY[0][1] - t * 0.67],
      [lampXY[1][0], lampXY[1][1] - ((t * 0.68) / 8.2) * 4.62],
      [lampXY[2][0], lampXY[2][1] - ((t * 0.95) / 9.3) * 6.36],
      [lampXY[3][0] + ((t * 0.78) / 7.6) * 0.15, lampXY[3][1] - ((t * 0.78) / 7.6) * 5.3],
    ]
    foot = [gx, gy]
    curFlat = Math.max(0.32, Math.min(0.46, (ry / rx) * 1.15))
    // Cast shadows in un-foreshortened ground coordinates along local +y (foreshortened onto sand via scale(1, curFlat)).
    // Graceful seated/meditating human silhouette (draped shoulders, serene neck & head) vs rough stone boulder.
    const L = st * 2.55
    const personD =
      `M${f1(-st * 0.34)} ${f1(st * 0.04)}` +
      `C${f1(-st * 0.42)} ${f1(L * 0.16)} ${f1(-st * 0.38)} ${f1(L * 0.34)} ${f1(-st * 0.31)} ${f1(L * 0.5)}` +
      `C${f1(-st * 0.27)} ${f1(L * 0.6)} ${f1(-st * 0.18)} ${f1(L * 0.66)} ${f1(-st * 0.08)} ${f1(L * 0.69)}` +
      `C${f1(-st * 0.12)} ${f1(L * 0.74)} ${f1(-st * 0.145)} ${f1(L * 0.83)} ${f1(-st * 0.125)} ${f1(L * 0.91)}` +
      `C${f1(-st * 0.095)} ${f1(L * 0.985)} ${f1(-st * 0.04)} ${f1(L * 1.02)} 0 ${f1(L * 1.02)}` +
      `C${f1(st * 0.04)} ${f1(L * 1.02)} ${f1(st * 0.095)} ${f1(L * 0.985)} ${f1(st * 0.125)} ${f1(L * 0.91)}` +
      `C${f1(st * 0.145)} ${f1(L * 0.83)} ${f1(st * 0.12)} ${f1(L * 0.74)} ${f1(st * 0.08)} ${f1(L * 0.69)}` +
      `C${f1(st * 0.18)} ${f1(L * 0.66)} ${f1(st * 0.27)} ${f1(L * 0.6)} ${f1(st * 0.31)} ${f1(L * 0.5)}` +
      `C${f1(st * 0.38)} ${f1(L * 0.34)} ${f1(st * 0.42)} ${f1(L * 0.16)} ${f1(st * 0.34)} ${f1(st * 0.04)}` +
      `Q0 ${f1(-st * 0.08)} ${f1(-st * 0.34)} ${f1(st * 0.04)}Z`
    const rockD =
      `M${f1(-st * 0.34)} ${f1(st * 0.03)}` +
      `C${f1(-st * 0.44)} ${f1(L * 0.18)} ${f1(-st * 0.38)} ${f1(L * 0.42)} ${f1(-st * 0.2)} ${f1(L * 0.56)}` +
      `Q${f1(st * 0.04)} ${f1(L * 0.66)} ${f1(st * 0.26)} ${f1(L * 0.5)}` +
      `C${f1(st * 0.42)} ${f1(L * 0.34)} ${f1(st * 0.42)} ${f1(L * 0.16)} ${f1(st * 0.34)} ${f1(st * 0.03)}` +
      `Q0 ${f1(-st * 0.07)} ${f1(-st * 0.34)} ${f1(st * 0.03)}Z`
    person.replaceChildren(s('path', { d: personD, fill: `url(#${shadowFadeId})`, filter: `url(#${shadowBlurId})` }))
    rock.replaceChildren(s('path', { d: rockD, fill: `url(#${shadowFadeId})`, filter: `url(#${shadowBlurId})` }))
    shadow.setAttribute('transform', `translate(${f1(gx)} ${f1(gy + st * 0.02)}) scale(1 ${curFlat.toFixed(3)})`)
    // Sculpted Kyoto stone Jizō/Kannon meditating figure on a carved lotus-petal stone plinth
    const bodyD =
      // Draped zazen knees + sweeping monastic shoulders + kesa sleeve silhouette
      `M${f1(gx - st * 0.34)} ${f1(gy - st * 0.02)}` +
      `C${f1(gx - st * 0.38)} ${f1(gy - st * 0.16)} ${f1(gx - st * 0.28)} ${f1(gy - st * 0.28)} ${f1(gx - st * 0.24)} ${f1(gy - st * 0.44)}` +
      `C${f1(gx - st * 0.24)} ${f1(gy - st * 0.62)} ${f1(gx - st * 0.16)} ${f1(gy - st * 0.72)} ${f1(gx - st * 0.06)} ${f1(gy - st * 0.74)}` +
      `L${f1(gx + st * 0.06)} ${f1(gy - st * 0.74)}` +
      `C${f1(gx + st * 0.16)} ${f1(gy - st * 0.72)} ${f1(gx + st * 0.24)} ${f1(gy - st * 0.62)} ${f1(gx + st * 0.24)} ${f1(gy - st * 0.44)}` +
      `C${f1(gx + st * 0.28)} ${f1(gy - st * 0.28)} ${f1(gx + st * 0.38)} ${f1(gy - st * 0.16)} ${f1(gx + st * 0.34)} ${f1(gy - st * 0.02)}` +
      `Q${f1(gx)} ${f1(gy + st * 0.04)} ${f1(gx - st * 0.34)} ${f1(gy - st * 0.02)}Z`
    // Serene carved oval head + neck + subtle monastic ushnisha crown
    const headD =
      `M${f1(gx - st * 0.065)} ${f1(gy - st * 0.72)}L${f1(gx - st * 0.055)} ${f1(gy - st * 0.78)}L${f1(gx + st * 0.055)} ${f1(gy - st * 0.78)}L${f1(gx + st * 0.065)} ${f1(gy - st * 0.72)}Z ` +
      `M${f1(gx)} ${f1(gy - st * 1.04)}` +
      `C${f1(gx + st * 0.08)} ${f1(gy - st * 1.04)} ${f1(gx + st * 0.135)} ${f1(gy - st * 0.96)} ${f1(gx + st * 0.125)} ${f1(gy - st * 0.86)}` +
      `C${f1(gx + st * 0.115)} ${f1(gy - st * 0.78)} ${f1(gx + st * 0.06)} ${f1(gy - st * 0.74)} ${f1(gx)} ${f1(gy - st * 0.74)}` +
      `C${f1(gx - st * 0.06)} ${f1(gy - st * 0.74)} ${f1(gx - st * 0.115)} ${f1(gy - st * 0.78)} ${f1(gx - st * 0.125)} ${f1(gy - st * 0.86)}` +
      `C${f1(gx - st * 0.135)} ${f1(gy - st * 0.96)} ${f1(gx - st * 0.08)} ${f1(gy - st * 1.04)} ${f1(gx)} ${f1(gy - st * 1.04)}Z`
    const plinthD =
      `M${f1(gx - st * 0.42)} ${f1(gy + st * 0.05)}Q${f1(gx)} ${f1(gy + st * 0.12)} ${f1(gx + st * 0.42)} ${f1(gy + st * 0.05)}` +
      `L${f1(gx + st * 0.36)} ${f1(gy - st * 0.04)}Q${f1(gx)} ${f1(gy + st * 0.01)} ${f1(gx - st * 0.36)} ${f1(gy - st * 0.04)}Z`
    warmRimL.setAttribute('d', stroke(curve([gx - st * 0.26, gy - st * 0.06], [gx - st * 0.31, gy - st * 0.48], [gx - st * 0.08, gy - st * 0.71], 10), Math.max(1.8, st * 0.036), 0.15, 0.3, 0.12) + stroke(curve([gx - st * 0.14, gy - st * 0.8], [gx - st * 0.15, gy - st * 0.96], [gx - st * 0.02, gy - st * 1.04], 6), Math.max(1.4, st * 0.028), 0.2, 0.3, 0.1))
    warmRimR.setAttribute('d', stroke(curve([gx + st * 0.26, gy - st * 0.06], [gx + st * 0.31, gy - st * 0.48], [gx + st * 0.08, gy - st * 0.71], 10), Math.max(1.8, st * 0.036), 0.15, 0.3, 0.12) + stroke(curve([gx + st * 0.14, gy - st * 0.8], [gx + st * 0.15, gy - st * 0.96], [gx + st * 0.02, gy - st * 1.04], 6), Math.max(1.4, st * 0.028), 0.2, 0.3, 0.1))
    // raked sand: parallel combing, rings round the statue, moss along the edge
    const sandPoint = (x: number, y: number) => `${f1(gx + x * rx)} ${f1(sy + y * ry)}`
    const sand = `M${sandPoint(-1, 0)}C${sandPoint(-1, -.55)} ${sandPoint(-.48, -1)} ${sandPoint(0, -1)}S${sandPoint(1, -.56)} ${sandPoint(1, 0)}S${sandPoint(.59, 1)} ${sandPoint(0, 1)}S${sandPoint(-1, .53)} ${sandPoint(-1, 0)}Z`
    const curbPoint = (x: number, y: number) => `${f1(gx + x * rx * 1.028)} ${f1(sy + y * ry * 1.045)}`
    const curb = `M${curbPoint(-1, 0)}C${curbPoint(-1, -.55)} ${curbPoint(-.48, -1)} ${curbPoint(0, -1)}S${curbPoint(1, -.56)} ${curbPoint(1, 0)}S${curbPoint(.59, 1)} ${curbPoint(0, 1)}S${curbPoint(-1, .53)} ${curbPoint(-1, 0)}Z`
    let comb = ''
    let combHi = ''
    for (let y = sy - ry * 1.1; y < sy + ry * 1.1; y += 6 + r()) {
      const pts: Pt[] = []
      const hiPts: Pt[] = []
      for (let x = gx - rx * 1.05; x <= gx + rx * 1.05; x += 14) {
        const wy = y + Math.sin(x / 70 + y) * 1.1
        pts.push([x, wy])
        hiPts.push([x, wy - 1.35])
      }
      comb += stroke(pts, 1.1 + r() * 0.5, 0.05, 0.05, 0.4)
      combHi += stroke(hiPts, 0.7, 0.08, 0.08, 0.35)
    }
    let rings = ''
    let ringsHi = ''
    for (let k = 1; k <= 4; k++) {
      const pts: Pt[] = Array.from({ length: 41 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2
        return [gx + Math.cos(a) * st * (0.42 + k * 0.17), gy + Math.sin(a) * st * (0.14 + k * 0.06)]
      })
      rings += stroke(pts, 1.35, 0.02, 0.02, 0.6)
      ringsHi += stroke(pts.map(([px, py]) => [px, py - 1.1] as Pt), 0.7, 0.05, 0.05, 0.5)
    }
    let dots = ''
    for (let i = 0; i < 110; i++) {
      const a = r() * Math.PI * 2, k = 1.01 + r() * 0.14
      const x = gx + Math.cos(a) * rx * k, y = sy + Math.sin(a) * ry * k
      dots += stroke([[x, y], [x + 2.5 + r() * 2.2, y + 1.2]], 2.4 + r() * 2.6, 0.35, 0.35, 0.45)
    }
    // subtle moonlit night stars in the open sky band above the distant ridges
    const starRng = rng(2690)
    const stars = s('g', { class: 't26l-stars' })
    const starLimitY = Math.max(40, sy - ry * 2.05)
    for (let i = 0; i < 38; i++) {
      const sx = starRng() * W
      const sy0 = 10 + starRng() * starLimitY
      const sr = 0.65 + starRng() * 1.1
      stars.append(s('circle', { cx: f1(sx), cy: f1(sy0), r: f1(sr), opacity: (0.25 + starRng() * 0.65).toFixed(2) }))
    }
    const kinds = [
      (x: number, y: number) => s('g', null, pool(x, y + 2, t * 0.46), toro(x, y, t, true)),
      (x: number, y: number) => s('g', null, ...yukimi(x, y, t * 0.68)),
      (x: number, y: number) => s('g', null, ...oribe(x, y, t * 0.95)),
      (x: number, y: number) => s('g', null, ...yama(x, y, t * 0.78)),
    ]
    const mx = W * (W >= 640 ? 0.18 : 0.84), my = top + above * 0.13
    const pineX = Math.min(W * .965, gx + rx * 1.23)
    const leftPineX = Math.max(W * .035, gx - rx * 1.22)
    // Place the roots on the curved bank, including when the viewport narrows.
    const bankSpan = W * .55
    const bankEdge = sy + ry * .85, bankControl = sy - ry * 3.25
    const bankPeak = (bankEdge + bankControl) / 2
    const bankY = (px: number) => bankPeak + (bankEdge - bankPeak) * ((px - gx) / bankSpan) ** 2
    const pineY = bankY(pineX)
    const leftPineY = bankY(leftPineX)
    // low garden stones resting in the moss outside the raked sand
    const rockL = blob(gx - rx * 0.92, sy + ry * 0.66, st * 0.28, st * 0.14, 2631, 0.22, 12) + blob(gx - rx * 0.74, sy + ry * 0.79, st * 0.15, st * 0.08, 2632, 0.2, 10)
    const rockR = blob(gx + rx * 0.88, sy + ry * 0.68, st * 0.24, st * 0.12, 2633, 0.22, 12)
    const sandGlowId = nextId('t26sg')
    const skyGlowId = nextId('t26sk')
    const stop = (o: number, c: string, a: number) => s('stop', { offset: o, style: `stop-color:var(${c});stop-opacity:${a}` })
    beamOuterG = s('linearGradient', { id: beamOuterId, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 1, y2: 1 },
      stop(0, '--lantern', 0.42), stop(0.45, '--lantern', 0.17), stop(0.85, '--lantern', 0.05), stop(1, '--lantern', 0)) as SVGLinearGradientElement
    beamCoreG = s('linearGradient', { id: beamCoreId, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 1, y2: 1 },
      stop(0, '--lantern', 0.52), stop(0.35, '--lantern', 0.24), stop(0.82, '--lantern', 0.06), stop(1, '--lantern', 0)) as SVGLinearGradientElement
    statueLightG = s('linearGradient', { id: statueLightId, gradientUnits: 'userSpaceOnUse', x1: f1(gx - st * 0.4), y1: f1(gy - st * 0.5), x2: f1(gx + st * 0.4), y2: f1(gy - st * 0.5) },
      stop(0, '--lantern', 0.48), stop(0.38, '--lantern', 0.14), stop(0.6, '--umbra', 0), stop(1, '--umbra', 0.32)) as SVGLinearGradientElement
    statueLight.setAttribute('d', bodyD + headD)
    statueLight.setAttribute('fill', `url(#${statueLightId})`)
    svg.replaceChildren(
      s('defs', null,
        s('clipPath', { id: clip }, s('path', { d: sand + blob(gx, gy + st * 0.02, st * 1.12, st * 0.4, 2604, 0.02, 16), 'clip-rule': 'evenodd' })),
        s('clipPath', { id: sandClip }, s('path', { d: sand })),
        s('filter', { id: beamBlurId, x: '-35%', y: '-35%', width: '170%', height: '170%' },
          s('feGaussianBlur', { stdDeviation: '9' })),
        s('filter', { id: shadowBlurId, x: '-35%', y: '-35%', width: '170%', height: '170%' },
          s('feGaussianBlur', { stdDeviation: '4.5' })),
        s('linearGradient', { id: shadowFadeId, gradientUnits: 'userSpaceOnUse', x1: 0, y1: f1(-st * 0.05), x2: 0, y2: f1(L * 1.04) },
          stop(0, '--umbra', 0.85), stop(0.35, '--umbra', 0.62), stop(0.75, '--umbra', 0.28), stop(1, '--umbra', 0.06)),
        s('radialGradient', { id: sandGlowId, gradientUnits: 'userSpaceOnUse', cx: f1(gx), cy: f1(sy - ry * 0.25), r: f1(rx * 1.05) },
          stop(0, '--moon', 0.14), stop(0.65, '--moon', 0.03), stop(1, '--umbra', 0.18)),
        s('radialGradient', { id: skyGlowId, gradientUnits: 'userSpaceOnUse', cx: f1(mx), cy: f1(my), r: f1(Math.max(W, H) * 0.42) },
          stop(0, '--moon', 0.15), stop(0.5, '--mist', 0.06), stop(1, '--moon', 0)),
        beamOuterG,
        beamCoreG,
        statueLightG),
      s('rect', { class: 't26l-skywash', x: 0, y: 0, width: f1(W), height: f1(Hraw), fill: `url(#${skyGlowId})` }),
      stars,
      mist(mx, my, W * 0.28, artHeight * 0.2),
      moon(mx, my, Math.min(W, H) * 0.028, 2605, true),
      hills(-W * 0.1, W * 1.12, sy - ry * 1.75, artHeight * 0.24, 2606, 0.52, 4),
      hills(-W * 0.12, W * 1.1, sy - ry * 1.22, artHeight * 0.17, 2610, 0.78, 5),
      ...(W >= 540 ? [pine(leftPineX, leftPineY + 4, st * .82, 2615, 1)] : []),
      pine(pineX, pineY + 2, st * .96, 2612, -1),
      mist(gx, sy - ry * 1.5, rx * 1.65, artHeight * 0.095),
      // the mossy hilltop the garden sits on
      s('path', { class: 't26l-hill', d: `M${gx - bankSpan} ${bankEdge}Q${gx} ${bankControl} ${gx + bankSpan} ${bankEdge}V${Hraw}H${gx - bankSpan}Z`, fill: grad(svg, [[0, '--moss-b', 1], [0.42, '--moss-b', 0.82], [1, '--moss-b', 0]], 'v', [0, sy - ry * 1.6, 0, sy + ry * 2.2]) }),
      s('path', { class: 'zk-ink t26l-ridge', d: stroke(curve([gx - rx * 1.5, sy + ry * 0.2], [gx, sy - ry * 2.45], [gx + rx * 1.5, sy + ry * 0.1], 24), 2.2, 0.15, 0.15, 0.2) }),
      s('path', { class: 't26l-curb', d: curb }),
      s('path', { class: 't26l-sand', d: sand, filter: 'url(#ink-wash)' }),
      s('path', { class: 't26l-sandwash', d: sand, fill: `url(#${sandGlowId})` }),
      s('path', { class: 't26l-comb-hi', d: combHi, 'clip-path': `url(#${clip})` }),
      s('path', { class: 't26l-comb', d: comb, 'clip-path': `url(#${clip})` }),
      s('path', { class: 't26l-comb-hi', d: ringsHi }),
      s('path', { class: 't26l-comb', d: rings }),
      s('path', { class: 't26l-dots', d: dots }),
      s('g', { 'clip-path': `url(#${sandClip})` }, shadow, statuePool),
      ...stone(rockL + rockR),
      // the lamps behind the statue first, so the statue stands in front
      ...lampXY.map(([x, y], i) => (lampG[i].replaceChildren(kinds[i](x, y)), lampG[i])),
      // volumetric firebox light descends over the lamps and illuminates the statue's facing side
      beamOuter,
      beamCore,
      s('ellipse', { class: 't26l-contact', cx: f1(gx + st * 0.05), cy: f1(gy + st * 0.04), rx: f1(st * 0.4), ry: f1(st * 0.085) }),
      ...stone(plinthD),
      ...stone(bodyD + headD),
      statueLight,
      s('g', { transform: `translate(${gx} ${gy}) scale(${st / 100})`, class: 't26l-folds' },
        // Carved monastic collar, kesa diagonal shawl folds, meditative lap hands (hokkai-jōin), and lotus-petal plinth reliefs
        s('path', { d: 'M-11 -72Q0 -61 11 -72Q2 -57 -11 -72ZM-16 -64Q-4 -49 18 -46Q4 -48 -17 -60ZM-21 -47Q-6 -31 20 -25Q5 -34 -20 -43ZM-12 -22Q0 -15 12 -22Q0 -19 -12 -22ZM-28 -10Q-14 -2 0 -4Q14 -2 28 -10Q14 2 0 0Q-14 2 -28 -10ZM-34 2Q-24 6 -14 2Q-4 7 6 2Q16 7 26 2Q32 4 36 2Q18 9 0 8Q-18 9 -34 2Z' })),
      s('path', { class: 'zk-ink t26l-ink', d: stroke(curve([gx + st * 0.32, gy - st * 0.02], [gx + st * 0.28, gy - st * 0.44], [gx + st * 0.11, gy - st * 0.72], 10), Math.max(1.5, st * 0.026), 0.1, 0.4, 0.2) + stroke(curve([gx + st * 0.12, gy - st * 0.82], [gx + st * 0.13, gy - st * 0.96], [gx + st * 0.03, gy - st * 1.04], 6), Math.max(1.3, st * 0.022), 0.2, 0.4, 0.2) }),
      s('path', { class: 't26l-rim', d: stroke(curve([gx - st * 0.26, gy - st * 0.12], [gx - st * 0.3, gy - st * 0.5], [gx - st * 0.1, gy - st * 0.7], 10), Math.max(1.4, st * 0.025), 0.2, 0.3, 0.1) + stroke(curve([gx - st * 0.13, gy - st * 0.82], [gx - st * 0.14, gy - st * 0.97], [gx - st * 0.02, gy - st * 1.04], 6), Math.max(1.2, st * 0.02), 0.3, 0.3, 0.1) }),
      warmRimL,
      warmRimR,
      s('path', { class: 't26l-moss', d: blob(gx - st * 0.14, gy + st * 0.01, st * 0.22, st * 0.055, 2608, 0.3, 10) + blob(gx + st * 0.2, gy + st * 0.02, st * 0.14, st * 0.04, 2609, 0.3, 8), filter: 'url(#ink-wash)' }))
    beamOuter.setAttribute('fill', `url(#${beamOuterId})`)
    beamOuter.setAttribute('filter', `url(#${beamBlurId})`)
    beamCore.setAttribute('fill', `url(#${beamCoreId})`)
    beamCore.setAttribute('filter', `url(#${beamBlurId})`)
    statuePool.setAttribute('fill', 'url(#p2-lamp)')
    void beam
    lampXY.forEach(([x, y], i) => {
      const hitWidth = Math.max(44, Math.min(t * 0.8, rx * 0.36))
      place(btns[i], x - hitWidth / 2, y - t * 0.95, hitWidth)
      btns[i].style.height = `${f1(t)}px`
      place(nums[i], x - 10, y + 5, 20)
    })
    place(statue, gx - 60, gy - st * 1.08 - 26, 120)
    const cardTop = gy + below + gap
    card.style.setProperty('--reading-top', `${f1(cardTop)}px`)
    aim()
  })
  root.append(statue, ...btns, ...nums, card)
  ctx.prompt(K.prompt)
  ctx.onCleanup(onDigit((d) => d <= n && light(d - 1)))

  function aim() {
    if (active < 0 || !lampXY[active] || !flameXY[active]) {
      rot.style.opacity = '0'
      beamOuter.style.opacity = '0'
      beamCore.style.opacity = '0'
      statuePool.style.opacity = '0'
      statueLight.style.opacity = '0'
      warmRimL.style.opacity = '0'
      warmRimR.style.opacity = '0'
      return
    }
    const [lx, ly] = lampXY[active]
    const [fx, fy] = flameXY[active]
    // Aim volumetric cone from exact firebox flame center (fx, fy) onto statue torso & lit flank
    const targetX = foot[0] + (fx < foot[0] ? -curSt * 0.12 : curSt * 0.12)
    const targetY = foot[1] - curSt * 0.36
    const bdx = targetX - fx, bdy = targetY - fy
    const bdist = Math.hypot(bdx, bdy) || 1
    const bux = bdx / bdist, buy = bdy / bdist
    const bnx = -buy, bny = bux
    const w0Outer = curSt * 0.14, w1Outer = curSt * 0.96
    const endOX = foot[0] + bux * curSt * 0.22, endOY = foot[1] - curSt * 0.14
    beamOuter.setAttribute('d',
      `M${f1(fx + bnx * w0Outer)} ${f1(fy + bny * w0Outer)}` +
      `L${f1(endOX + bnx * w1Outer)} ${f1(endOY + bny * w1Outer * 0.62)}` +
      `Q${f1(endOX + bux * curSt * 0.25)} ${f1(endOY + buy * curSt * 0.22)} ${f1(endOX - bnx * w1Outer)} ${f1(endOY - bny * w1Outer * 0.62)}` +
      `L${f1(fx - bnx * w0Outer)} ${f1(fy - bny * w0Outer)}Z`)
    const w0Core = curSt * 0.08, w1Core = curSt * 0.44
    beamCore.setAttribute('d',
      `M${f1(fx + bnx * w0Core)} ${f1(fy + bny * w0Core)}` +
      `L${f1(targetX + bnx * w1Core)} ${f1(targetY + bny * w1Core * 0.58)}` +
      `Q${f1(targetX + bux * curSt * 0.16)} ${f1(targetY + buy * curSt * 0.16)} ${f1(targetX - bnx * w1Core)} ${f1(targetY - bny * w1Core * 0.58)}` +
      `L${f1(fx - bnx * w0Core)} ${f1(fy - bny * w0Core)}Z`)
    if (beamOuterG) {
      beamOuterG.setAttribute('x1', f1(fx))
      beamOuterG.setAttribute('y1', f1(fy))
      beamOuterG.setAttribute('x2', f1(endOX + bux * curSt * 0.28))
      beamOuterG.setAttribute('y2', f1(endOY + buy * curSt * 0.28))
    }
    if (beamCoreG) {
      beamCoreG.setAttribute('x1', f1(fx))
      beamCoreG.setAttribute('y1', f1(fy))
      beamCoreG.setAttribute('x2', f1(targetX + bux * curSt * 0.22))
      beamCoreG.setAttribute('y2', f1(targetY + buy * curSt * 0.22))
    }
    // Warm sand light pool right on the statue's illuminated side (never behind the shadow)
    const gdx = foot[0] - lx, gdy = foot[1] - ly
    const gdist = Math.hypot(gdx, gdy) || 1
    const gux = gdx / gdist, guy = gdy / gdist
    statuePool.setAttribute('cx', f1(foot[0] - gux * curSt * 0.55))
    statuePool.setAttribute('cy', f1(foot[1] - guy * curSt * 0.24))
    statuePool.setAttribute('rx', f1(curSt * 1.15))
    statuePool.setAttribute('ry', f1(curSt * 0.42))
    beamOuter.style.opacity = ''
    beamCore.style.opacity = ''
    statuePool.style.opacity = ''
    root.classList.add('has-light')
    // Directional warm highlight + cool umbra across the statue body
    if (statueLightG) {
      const fromLeft = lx < foot[0]
      statueLightG.setAttribute('x1', f1(fromLeft ? foot[0] - curSt * 0.38 : foot[0] + curSt * 0.38))
      statueLightG.setAttribute('y1', f1(foot[1] - curSt * 0.62))
      statueLightG.setAttribute('x2', f1(fromLeft ? foot[0] + curSt * 0.38 : foot[0] - curSt * 0.38))
      statueLightG.setAttribute('y2', f1(foot[1] - curSt * 0.34))
    }
    statueLight.style.opacity = '1'
    warmRimL.style.opacity = lx < foot[0] ? '0.92' : '0.08'
    warmRimR.style.opacity = lx > foot[0] ? '0.92' : '0.08'
    // Physically collinear cast shadow in un-foreshortened ground space (scale(1, curFlat) on parent projects it flat on the sand)
    const deg = (Math.atan2(gdy / curFlat, gdx) * 180) / Math.PI - 90
    rot.style.opacity = '1'
    rot.style.transform = `rotate(${deg.toFixed(1)}deg)`
    person.style.opacity = String(PERSON[active] * 0.72)
    rock.style.opacity = String((1 - PERSON[active]) * 0.72)
  }
  function light(i: number) {
    const l = K.lamps[i]
    active = i
    lit.add(i)
    lampG.forEach((g, k) => g.classList.toggle('lit', lit.has(k)))
    lampG.forEach((g, k) => g.classList.toggle('on', k === i))
    nums.forEach((num, k) => {
      num.classList.toggle('lit', lit.has(k))
      num.classList.toggle('on', k === i)
    })
    btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)))
    aim()
    card.replaceChildren(
      h('p', { class: 'p2-eyebrow' }, fill(K.eyebrow, { i: i + 1, n, name: l.name, en: l.en })),
      h('p', { class: 'p2-question t26l-asks' }, l.asks),
      ctx.fact(F(l.view)),
      h('p', { class: 't26l-decode' }, K.decode))
    card.scrollTop = 0
    if (!card.hasAttribute('aria-live')) card.setAttribute('aria-live', 'polite')
    ctx.chime('soft')
    if (lit.size < n) ctx.prompt(fill(K.promptNext, { n: n - lit.size }))
    if (lit.size === n && !done) {
      done = true
      ctx.insight(F(K.insight), F(K.detail))
    }
  }
}
