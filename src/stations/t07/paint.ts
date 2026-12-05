import { s } from '../../core/dom'
import { cssVar } from '../../core/prefs'
import { blob, brush, ell, peaks, rng, type Pt } from './ink'

/**
 * The three pictures the diffusion scene "finds" in the noise. Each is a 1000×1000 sumi-e painting built as a
 * standalone SVG (its own filters, literal colours read from the tokens), rasterised once into a canvas and
 * handed to the shader as a texture.
 */
export interface Pal {
  bg: string
  ink: string
  ink2: string
  ink3: string
  stone: string
  moss: string
  moss2: string
  verm: string
  card: string
}

export function palette(el: Element): Pal {
  const v = (n: string) => cssVar(n, el)
  return { bg: v('--card'), ink: v('--ink'), ink2: v('--ink-2'), ink3: v('--ink-3'), stone: v('--stone'), moss: v('--moss'), moss2: v('--moss-2'), verm: v('--vermilion'), card: v('--paper') }
}

type A = Record<string, unknown>
const P = (d: string, fill: string, a: A = {}) => s('path', { d, fill, ...a })
const B = (pts: Pt[], w: number, fill: string, o: Parameters<typeof brush>[2] = {}, a: A = {}) => P(brush(pts, w, o).d, fill, a)

function frame(p: Pal) {
  const svg = s('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 1000 1000', width: 1024, height: 1024 })
  svg.append(s('defs', null,
    s('filter', { id: 'rough', x: '-5%', y: '-5%', width: '110%', height: '110%' },
      s('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.03', numOctaves: '2', seed: '3', result: 'n' }),
      s('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '7', xChannelSelector: 'R', yChannelSelector: 'G' })),
    s('filter', { id: 'wash', x: '-20%', y: '-20%', width: '140%', height: '140%' },
      s('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.014', numOctaves: '3', seed: '7', result: 'n' }),
      s('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '22', xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }),
      s('feGaussianBlur', { in: 'd', stdDeviation: '3' })),
    s('filter', { id: 'dry', x: '-10%', y: '-10%', width: '120%', height: '120%' },
      s('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.6 0.035', numOctaves: '2', seed: '11', result: 'n' }),
      s('feColorMatrix', { in: 'n', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.55', result: 'm' }),
      s('feComposite', { in: 'SourceGraphic', in2: 'm', operator: 'in' })),
    s('filter', { id: 'mist', x: '-30%', y: '-60%', width: '160%', height: '220%' }, s('feGaussianBlur', { stdDeviation: '26' })),
    s('linearGradient', { id: 'sky', x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: 0, 'stop-color': p.ink, 'stop-opacity': 0.1 }),
      s('stop', { offset: 0.55, 'stop-color': p.ink, 'stop-opacity': 0 })),
    s('linearGradient', { id: 'fade', x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: 0, 'stop-color': p.ink, 'stop-opacity': 1 }),
      s('stop', { offset: 1, 'stop-color': p.ink, 'stop-opacity': 0 })),
    s('linearGradient', { id: 'crag', x1: 0, y1: 0, x2: 1, y2: 0.3 },
      s('stop', { offset: 0, 'stop-color': p.ink, 'stop-opacity': 0.55 }),
      s('stop', { offset: 0.55, 'stop-color': p.ink, 'stop-opacity': 0.2 }),
      s('stop', { offset: 1, 'stop-color': p.ink, 'stop-opacity': 0.04 }))),
  s('rect', { width: 1000, height: 1000, fill: p.bg }),
  s('rect', { width: 1000, height: 1000, fill: 'url(#sky)' }))
  return svg
}

/** Red sun or moon with a soft halo. */
const orb = (p: Pal, x: number, y: number, r: number) => [
  s('circle', { cx: x, cy: y, r: r * 1.5, fill: p.verm, 'fill-opacity': 0.1, filter: 'url(#mist)' }),
  s('circle', { cx: x, cy: y, r, fill: p.verm, 'fill-opacity': 0.9, filter: 'url(#wash)' }),
]

const birds = (p: Pal, pts: Pt[]) =>
  pts.map(([x, y], i) => B([[x - 13, y - 5], [x - 2, y + 2], [x + 15, y - 7 - i]], 4.5, p.ink, { a: 0.3, b: 0.4 }))

const mistBand = (p: Pal, cx: number, cy: number, rx: number, ry: number, op = 0.95) =>
  P(ell(cx, cy, rx, ry), p.bg, { 'fill-opacity': op, filter: 'url(#mist)' })

/** Pine needle pads: a pale wash under a fan of short needle strokes radiating upwards. */
function pad(p: Pal, x: number, y: number, rx: number, ry: number, seed: number) {
  const r = rng(seed)
  const g = s('g')
  g.append(P(blob(x, y, rx * 1.05, ry * 0.95, seed, 0.2, 20), p.ink, { 'fill-opacity': 0.22, filter: 'url(#wash)' }))
  const n = Math.round(10 + rx / 3)
  const fan = s('g', { filter: 'url(#rough)' })
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    const x0 = x + (t - 0.5) * rx * 1.5
    const y0 = y + ry * 0.45 - Math.sin(t * Math.PI) * ry * 0.35
    const a = -Math.PI / 2 + (t - 0.5) * 2.3 + (r() - 0.5) * 0.25
    const len = ry * (1.3 + r() * 0.8) * (0.75 + Math.sin(t * Math.PI) * 0.4)
    fan.append(B([[x0, y0], [x0 + Math.cos(a) * len * 0.55, y0 + Math.sin(a) * len * 0.55], [x0 + Math.cos(a) * len, y0 + Math.sin(a) * len]], 3.6 + r() * 1.6, p.ink, { a: 0.05, b: 0.75, min: 0.1 }, { 'fill-opacity': (0.65 + r() * 0.3).toFixed(2) }))
  }
  // the base line that gathers the needles
  fan.append(B([[x - rx * 0.78, y + ry * 0.5], [x, y + ry * 0.62], [x + rx * 0.78, y + ry * 0.45]], 3.2, p.ink, { a: 0.1, b: 0.3 }, { 'fill-opacity': 0.8 }))
  g.append(fan)
  return g
}

/** A trunk: a pale body, a dark contour on the shadow side and a few bark marks. */
function trunk(p: Pal, pts: Pt[], w: number, seed: number) {
  const r = rng(seed)
  const g = s('g', { filter: 'url(#rough)' })
  g.append(B(pts, w, p.ink, { a: 0.03, b: 0.65, min: 0.14, wob: 0.15 }, { 'fill-opacity': 0.55 }))
  g.append(B(pts.map(([x, y]) => [x - w * 0.32, y + w * 0.08] as Pt), w * 0.3, p.ink, { a: 0.05, b: 0.6, min: 0.2, wob: 0.3 }, { 'fill-opacity': 0.9 }))
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i]
    g.append(B([[x - w * 0.2, y - 3], [x + w * 0.15 + r() * 4, y + 4]], w * 0.18, p.ink, { a: 0.2, b: 0.4 }, { 'fill-opacity': 0.7 }))
  }
  return g
}

function pagoda(p: Pal, cx: number, by: number) {
  const g = s('g', { filter: 'url(#rough)' })
  g.append(P(`M${cx - 66} ${by}L${cx + 66} ${by}L${cx + 58} ${by - 12}L${cx - 58} ${by - 12}Z`, p.ink, { 'fill-opacity': 0.9 }))
  let y = by - 12
  ;[[118, 36], [96, 30], [76, 26]].forEach(([w, hh]) => {
    // body with a lit doorway, then a roof whose eaves curl up
    g.append(P(`M${cx - w * 0.28} ${y}L${cx + w * 0.28} ${y}L${cx + w * 0.28} ${y - hh}L${cx - w * 0.28} ${y - hh}Z`, p.ink2, { 'fill-opacity': 0.92 }))
    g.append(P(`M${cx - 7} ${y}L${cx + 7} ${y}L${cx + 7} ${y - hh * 0.62}L${cx - 7} ${y - hh * 0.62}Z`, p.verm, { 'fill-opacity': 0.75 }))
    y -= hh
    const r = y + 2
    g.append(P(`M${cx - w / 2 - 6} ${r - 12}Q${cx - w / 2 + 14} ${r + 3} ${cx - w * 0.3} ${r + 1}L${cx + w * 0.3} ${r + 1}Q${cx + w / 2 - 14} ${r + 3} ${cx + w / 2 + 6} ${r - 12}L${cx + w * 0.2} ${r - 19}L${cx - w * 0.2} ${r - 19}Z`, p.ink))
    y = r - 19
  })
  g.append(B([[cx, y + 2], [cx, y - 46]], 5, p.ink, { a: 0.05, b: 0.6 }))
  for (const k of [0, 1, 2]) g.append(P(ell(cx, y - 12 - k * 9, 7 - k * 1.5, 2.2), p.ink))
  return g
}

function scenePagoda(p: Pal) {
  const svg = frame(p)
  const r = rng(7)
  svg.append(...orb(p, 700, 255, 112), ...birds(p, [[540, 200], [585, 232], [520, 248]]))
  for (const [base, h0, h1, op] of [[650, 110, 240, 0.09], [710, 70, 170, 0.15]] as const)
    for (const d of peaks(r, -60, 1060, base, h0, h1, 150)) svg.append(P(d, 'url(#fade)', { 'fill-opacity': op, filter: 'url(#wash)' }))
  svg.append(mistBand(p, 520, 700, 760, 70))
  // the crag: a pale wash (lit side left as paper), axe-cut dry strokes on the shadow side, broken contours
  const crag: Pt[] = [[-30, 1030], [18, 880], [58, 770], [96, 690], [126, 628], [150, 566], [182, 520], [206, 474], [236, 442], [266, 410], [300, 390], [338, 393], [370, 410], [392, 438], [404, 474], [428, 504], [454, 562], [474, 602], [506, 646], [546, 708], [594, 790], [650, 884], [706, 1030]]
  svg.append(P(`M${crag.map((q) => q.join(' ')).join('L')}Z`, 'url(#crag)', { filter: 'url(#wash)' }))
  const inside = (x: number, y: number) => {
    let c = false
    for (let i = 0, j = crag.length - 1; i < crag.length; j = i++) {
      const [xi, yi] = crag[i]
      const [xj, yj] = crag[j]
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
    }
    return c
  }
  const tex = s('g', { filter: 'url(#dry)' })
  for (let i = 0, n = 0; i < 400 && n < 34; i++) {
    const x = 40 + r() * 520
    const y = 420 + r() * 520
    // denser and darker towards the shadowed left flank
    if (!inside(x, y) || !inside(x + 50, y + 40) || r() > 1.15 - x / 560) continue
    n++
    // axe-cut strokes: each its own length, lean and weight, a few short and squat
    const len = r() < 0.3 ? 18 + r() * 26 : 40 + r() * 90
    const ang = 2.05 + (r() - 0.5) * 0.8
    const bend = (r() - 0.5) * 0.5
    tex.append(B([[x, y], [x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5], [x + Math.cos(ang + bend) * len, y + Math.sin(ang + bend) * len]], 8 + r() * 30, p.ink, { a: 0.04 + r() * 0.1, b: 0.4 + r() * 0.3 }, { 'fill-opacity': (0.22 + r() * 0.45).toFixed(2) }))
  }
  svg.append(tex)
  const ct = s('g', { filter: 'url(#rough)' })
  ct.append(B(crag.slice(1, 10).reverse(), 13, p.ink, { a: 0.05, b: 0.35, wob: 0.3 }))
  ct.append(B(crag.slice(10, 15), 10, p.ink, { a: 0.1, b: 0.3, wob: 0.3 }))
  ct.append(B(crag.slice(16, 21), 7, p.ink, { a: 0.3, b: 0.5, wob: 0.3 }, { 'fill-opacity': 0.75 }))
  for (const f of [[[262, 430], [236, 500], [244, 560], [214, 640]], [[340, 420], [318, 498], [330, 580], [300, 680], [312, 760]], [[150, 600], [128, 680], [140, 760]]] as Pt[][])
    ct.append(B(f, 6, p.ink, { a: 0.2, b: 0.6 }, { 'fill-opacity': 0.5 }))
  // moss dots along the ridge
  for (const [x, y] of [[214, 468], [246, 436], [372, 416], [400, 452], [134, 612], [104, 680], [432, 512]] as Pt[])
    ct.append(P(blob(x, y, 7 + r() * 5, 5 + r() * 3, Math.round(x), 0.3, 10), p.ink, { 'fill-opacity': 0.85 }))
  svg.append(ct, pagoda(p, 296, 392))
  // a pine leaning out from the cliff edge towards the moon
  svg.append(trunk(p, [[396, 440], [430, 414], [476, 398], [528, 372], [580, 364]], 17, 3),
    trunk(p, [[476, 398], [492, 352], [520, 330]], 7, 4),
    pad(p, 470, 376, 44, 14, 3), pad(p, 532, 350, 52, 15, 5), pad(p, 584, 362, 34, 11, 9), pad(p, 520, 320, 30, 10, 13), pad(p, 436, 404, 26, 9, 17))
  svg.append(mistBand(p, 360, 880, 560, 80), mistBand(p, 820, 820, 260, 40, 0.7))
  // a far mountain on the right standing out of the mist
  for (const d of peaks(rng(31), 700, 980, 820, 120, 160, 400)) svg.append(P(d, 'url(#fade)', { 'fill-opacity': 0.28, filter: 'url(#wash)' }))
  for (let i = 0; i < 6; i++) {
    const y = 900 + i * 16
    const x = 640 + r() * 200
    svg.append(B([[x, y], [x + 60 + r() * 110, y + (r() - 0.5) * 4]], 3 + r() * 2, p.ink, { a: 0.2, b: 0.4 }, { 'fill-opacity': 0.25 }))
  }
  return svg
}

function sceneLake(p: Pal) {
  const svg = frame(p)
  const r = rng(19)
  svg.append(...orb(p, 650, 430, 64), ...birds(p, [[760, 300], [800, 326]]))
  for (const [base, h0, h1, op, x1] of [[548, 50, 140, 0.13, 1060], [560, 30, 80, 0.22, 520]] as const)
    for (const d of peaks(r, -60, x1, base, h0, h1, 130)) svg.append(P(d, 'url(#fade)', { 'fill-opacity': op, filter: 'url(#wash)' }))
  svg.append(mistBand(p, 520, 552, 700, 26))
  const water = s('g', { filter: 'url(#rough)' })
  for (let i = 0; i < 26; i++) {
    const y = 585 + (i / 26) ** 1.3 * 400
    const x = r() * 900
    water.append(B([[x, y], [x + 50 + r() * 200, y + (r() - 0.5) * 3]], 2.5 + (i / 26) * 4, p.ink, { a: 0.3, b: 0.4 }, { 'fill-opacity': 0.12 + r() * 0.18 }))
  }
  for (let i = 0; i < 10; i++) {
    const y = 572 + i * 15
    const hw = 52 - i * 4 + r() * 10
    const x = 650 + (r() - 0.5) * 16
    water.append(B([[x - hw, y], [x + hw, y + (r() - 0.5) * 2]], 7 - i * 0.4, p.verm, { a: 0.3, b: 0.3 }, { 'fill-opacity': 0.75 - i * 0.06 }))
  }
  svg.append(water)
  // the boat and the fisherman, mirrored faintly
  const boat = s('g', { filter: 'url(#rough)' })
  boat.append(
    P(`M440 676Q500 640 560 676Z`, p.ink, { 'fill-opacity': 0.72 }),
    B([[392, 674], [450, 700], [550, 702], [616, 672]], 26, p.ink, { a: 0.25, b: 0.25, min: 0.3 }),
    B([[592, 676], [596, 634]], 11, p.ink, { a: 0.2, b: 0.2 }),
    P('M572 636L620 636L596 616Z', p.ink),
    B([[600, 652], [700, 560]], 3.2, p.ink, { a: 0.05, b: 0.4 }),
    B([[700, 560], [706, 640]], 1.4, p.ink2, { a: 0, b: 0 }, { 'fill-opacity': 0.6 }))
  svg.append(boat)
  for (let i = 0; i < 5; i++) svg.append(B([[420 + i * 8, 726 + i * 11], [600 - i * 12, 724 + i * 11]], 7 - i, p.ink, { a: 0.3, b: 0.3 }, { 'fill-opacity': 0.24 - i * 0.03, filter: 'url(#dry)' }))
  // a pine on a rock in the foreground, reaching over the water
  // the rock: a pale wash, a few axe-cut strokes, one dark contour along its top
  svg.append(P(blob(140, 960, 250, 90, 4, 0.12), p.ink, { 'fill-opacity': 0.32, filter: 'url(#wash)' }))
  const rock = s('g', { filter: 'url(#dry)' })
  for (let i = 0; i < 9; i++) rock.append(B([[30 + i * 34, 900 + (i % 3) * 14], [10 + i * 34, 970]], 22, p.ink, { a: 0.1, b: 0.5 }, { 'fill-opacity': 0.4 }))
  svg.append(rock, B([[-20, 900], [80, 872], [200, 878], [330, 920], [400, 1000]], 8, p.ink, { a: 0.05, b: 0.4, wob: 0.3 }, { filter: 'url(#rough)' }))
  svg.append(trunk(p, [[118, 905], [150, 790], [128, 660], [176, 526], [244, 436], [334, 394], [436, 366], [534, 356]], 30, 5),
    trunk(p, [[176, 528], [112, 478], [60, 446]], 12, 9),
    pad(p, 250, 404, 66, 20, 21), pad(p, 364, 364, 76, 22, 23), pad(p, 474, 340, 60, 18, 25), pad(p, 92, 444, 44, 15, 27), pad(p, 196, 474, 40, 13, 29), pad(p, 304, 336, 42, 13, 31), pad(p, 548, 350, 34, 11, 33))
  return svg
}

/** A lotus pad from above: one wash with its notch left as a gap of paper, veins radiating from the centre. */
function leaf(p: Pal, x: number, y: number, rad: number, notch: number, seed: number) {
  const r = rng(seed)
  const a0 = (notch * Math.PI) / 180
  const gap = 0.07 + r() * 0.05
  const pts: Pt[] = [[x, y]]
  const n = 40
  for (let i = 0; i <= n; i++) {
    const a = a0 + gap + (i / n) * (Math.PI * 2 - 2 * gap)
    const w = 1 + Math.sin(a * 3 + seed) * 0.03 + Math.sin(a * 7 + seed * 2) * 0.015
    pts.push([x + Math.cos(a) * rad * w, y + Math.sin(a) * rad * 0.94 * w])
  }
  const outline = `M${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L')}Z`
  const g = s('g')
  g.append(P(outline, p.moss, { 'fill-opacity': 0.5, filter: 'url(#wash)' }),
    // a deeper wash pooled on one side, the rim lit on the other
    P(blob(x + rad * 0.18, y + rad * 0.14, rad * 0.62, rad * 0.55, seed + 3, 0.12, 22), p.moss, { 'fill-opacity': 0.22, filter: 'url(#wash)' }))
  const veins = s('g', { filter: 'url(#rough)' })
  const nv = 13
  for (let k = 0; k < nv; k++) {
    const t = a0 + gap * 1.6 + (k / (nv - 1)) * (Math.PI * 2 - 3.2 * gap)
    const bend = (r() - 0.5) * 0.12
    veins.append(B([[x + Math.cos(t) * rad * 0.06, y + Math.sin(t) * rad * 0.06], [x + Math.cos(t + bend) * rad * 0.5, y + Math.sin(t + bend) * rad * 0.47], [x + Math.cos(t + bend * 1.6) * rad * 0.9, y + Math.sin(t + bend * 1.6) * rad * 0.85]], Math.max(2.4, rad * 0.022), p.moss2, { a: 0.05, b: 0.75 }, { 'fill-opacity': 0.55 }))
  }
  // the rim: a broken darker contour on the shadow side only
  const rim = pts.slice(Math.round(n * 0.45), Math.round(n * 0.85) + 1)
  g.append(veins, B(rim, Math.max(3, rad * 0.03), p.moss2, { a: 0.2, b: 0.3, wob: 0.3 }, { 'fill-opacity': 0.6, filter: 'url(#rough)' }), P(ell(x, y, rad * 0.045), p.moss2))
  return g
}

/**
 * A graceful sumi-e Nishikigoi (Japanese koi) painted along a smooth Catmull-Rom S-curve:
 * sculpted rounded snout with sweeping barbels (whiskers), full shoulder tapering smoothly to a
 * slender caudal peduncle, translucent multi-rayed pectoral/pelvic/dorsal/split-veil tail fins,
 * organic kohaku/sumi markings cleanly clipped inside the body contour, subtle dorsal shading,
 * and soft water-depth shadow.
 */
function koi(
  p: Pal,
  ctrl: Pt[],
  w: number,
  style: 'kohaku' | 'sumi',
  seed: number,
) {
  const r = rng(seed)
  const g = s('g')
  // Smooth Catmull-Rom spline resampling (36 pts) so the body curves organically with zero angular kinks
  const spine: Pt[] = []
  const m = ctrl.length - 1
  const segs = 9
  for (let i = 0; i < m; i++) {
    const p0 = ctrl[Math.max(0, i - 1)]
    const p1 = ctrl[i]
    const p2 = ctrl[i + 1]
    const p3 = ctrl[Math.min(m, i + 2)]
    for (let j = 0; j < segs; j++) {
      const t = j / segs, t2 = t * t, t3 = t2 * t
      const cr = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      spine.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  spine.push(ctrl[m])

  // Arc-length table for uniform t in [0..1]
  const arc: number[] = [0]
  for (let i = 1; i < spine.length; i++) {
    arc.push(arc[i - 1] + Math.hypot(spine[i][0] - spine[i - 1][0], spine[i][1] - spine[i - 1][1]))
  }
  const totalLen = arc[arc.length - 1] || 1
  const at = (t: number): Pt => {
    const target = Math.max(0, Math.min(1, t)) * totalLen
    let hi = 1
    while (hi < arc.length - 1 && arc[hi] < target) hi++
    const lo = hi - 1
    const f = (target - arc[lo]) / Math.max(1e-4, arc[hi] - arc[lo])
    return [spine[lo][0] + (spine[hi][0] - spine[lo][0]) * f, spine[lo][1] + (spine[hi][1] - spine[lo][1]) * f]
  }
  const dir = (t: number) => {
    const [ax, ay] = at(Math.max(0, t - 0.02))
    const [bx, by] = at(Math.min(1, t + 0.02))
    return Math.atan2(by - ay, bx - ax)
  }
  const off = (t: number, side: number, dist: number): Pt => {
    const [x, y] = at(t)
    const d = dir(t) + (side * Math.PI) / 2
    return [x + Math.cos(d) * dist, y + Math.sin(d) * dist]
  }

  // True koi dorsal half-width profile: rounded snout → broad gill shoulders (t≈0.24) → sleek taper → slender tail peduncle
  const halfW = (t: number) => {
    if (t <= 0) return 0
    if (t < 0.24) {
      const u = t / 0.24
      return w * 0.5 * Math.pow(Math.sin(u * Math.PI * 0.5), 0.72)
    }
    const u = (t - 0.24) / 0.76
    return w * 0.5 * Math.max(0.085, Math.pow(Math.cos(u * Math.PI * 0.48), 1.48))
  }

  // Build exact smooth closed body silhouette polygon
  const N = 40
  const leftPts: Pt[] = []
  const rightPts: Pt[] = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const hw = halfW(t)
    leftPts.push(off(t, -1, hw))
    rightPts.push(off(t, 1, hw))
  }
  const [hx, hy] = at(0)
  const hd = dir(0)
  const snoutTip: Pt = [hx - Math.cos(hd) * w * 0.09, hy - Math.sin(hd) * w * 0.09]
  const bodyPts: Pt[] = [snoutTip, ...leftPts.slice(1), ...rightPts.slice(1).reverse()]
  const bodyPath = (dx = 0, dy = 0) =>
    `M${(bodyPts[0][0] + dx).toFixed(1)} ${(bodyPts[0][1] + dy).toFixed(1)}` +
    bodyPts.slice(1).map(([x, y]) => `L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`).join('') + 'Z'

  const clipId = `koi-clip-${seed}`
  const gradId = `koi-grad-${seed}`
  const defs = s('defs', null,
    s('clipPath', { id: clipId }, s('path', { d: bodyPath() })),
    s('linearGradient', { id: gradId, x1: 0, y1: 0, x2: 1, y2: 1 },
      style === 'kohaku'
        ? s('stop', { offset: '0%', 'stop-color': p.bg, 'stop-opacity': 1 })
        : s('stop', { offset: '0%', 'stop-color': p.ink2, 'stop-opacity': 0.86 }),
      style === 'kohaku'
        ? s('stop', { offset: '100%', 'stop-color': p.stone, 'stop-opacity': 0.38 })
        : s('stop', { offset: '100%', 'stop-color': p.ink, 'stop-opacity': 0.94 }),
    ),
  )
  g.append(defs)

  // 1. Soft water-depth shadow cast onto pond floor
  g.append(P(bodyPath(20, 28), p.ink, { 'fill-opacity': style === 'kohaku' ? 0.11 : 0.09, filter: 'url(#mist)' }))

  // 2. Wide, graceful, translucent fan-shaped pectoral fins (behind gill plates, t=0.21..0.34)
  const finFill = style === 'kohaku' ? p.stone : p.ink
  const finRayCol = style === 'kohaku' ? p.ink2 : p.ink
  for (const sd of [-1, 1]) {
    const baseA = off(0.21, sd, halfW(0.21) * 0.78)
    const baseB = off(0.35, sd, halfW(0.35) * 0.72)
    const d0 = dir(0.24)
    const sweep = d0 + sd * 1.18
    const leadTip: Pt = [baseA[0] + Math.cos(sweep) * w * 0.92, baseA[1] + Math.sin(sweep) * w * 0.92]
    const midOuter: Pt = [
      baseA[0] + Math.cos(sweep + sd * 0.42) * w * 1.02,
      baseA[1] + Math.sin(sweep + sd * 0.42) * w * 1.02,
    ]
    const trailTip: Pt = [
      baseB[0] + Math.cos(d0 + sd * 2.02) * w * 0.62,
      baseB[1] + Math.sin(d0 + sd * 2.02) * w * 0.62,
    ]
    const finD = `M${baseA[0].toFixed(1)} ${baseA[1].toFixed(1)}Q${leadTip[0].toFixed(1)} ${leadTip[1].toFixed(1)} ${midOuter[0].toFixed(1)} ${midOuter[1].toFixed(1)}Q${trailTip[0].toFixed(1)} ${trailTip[1].toFixed(1)} ${baseB[0].toFixed(1)} ${baseB[1].toFixed(1)}Z`
    g.append(P(finD, finFill, { 'fill-opacity': style === 'kohaku' ? 0.24 : 0.28, filter: 'url(#wash)' }))
    // Delicate leading-edge bone & 4 translucent ink rays
    g.append(B([baseA, [(baseA[0] + leadTip[0]) * 0.52, (baseA[1] + leadTip[1]) * 0.52], midOuter], 2.6, finRayCol, { a: 0.08, b: 0.7 }, { 'fill-opacity': 0.36 }))
    for (let k = 1; k <= 4; k++) {
      const u = k / 5
      const sx = baseA[0] + (baseB[0] - baseA[0]) * u
      const sy = baseA[1] + (baseB[1] - baseA[1]) * u
      const tx = midOuter[0] + (trailTip[0] - midOuter[0]) * u
      const ty = midOuter[1] + (trailTip[1] - midOuter[1]) * u
      g.append(B([[sx, sy], [(sx + tx) * 0.5, (sy + ty) * 0.5], [tx, ty]], 1.4, finRayCol, { a: 0.1, b: 0.8 }, { 'fill-opacity': 0.2 }))
    }
  }

  // 3. Smaller swept pelvic fins (t=0.52..0.63)
  for (const sd of [-1, 1]) {
    const pA = off(0.51, sd, halfW(0.51) * 0.7)
    const pB = off(0.63, sd, halfW(0.63) * 0.65)
    const d1 = dir(0.56)
    const pOut: Pt = [pA[0] + Math.cos(d1 + sd * 1.65) * w * 0.46, pA[1] + Math.sin(d1 + sd * 1.65) * w * 0.46]
    const pD = `M${pA[0].toFixed(1)} ${pA[1].toFixed(1)}Q${pOut[0].toFixed(1)} ${pOut[1].toFixed(1)} ${pB[0].toFixed(1)} ${pB[1].toFixed(1)}Z`
    g.append(P(pD, finFill, { 'fill-opacity': style === 'kohaku' ? 0.18 : 0.24, filter: 'url(#wash)' }))
  }

  // 4. Lush flowing double-lobed veil tail (caudal fin) flicking smoothly along the tail tangent
  const [tx, ty] = at(0.98)
  const td = dir(0.96)
  // Slight curl matching the tail curve direction
  const bend = dir(0.98) - dir(0.75)
  const tailCurl = Math.max(-0.45, Math.min(0.45, bend * 1.2))
  const notch: Pt = [tx + Math.cos(td + tailCurl * 0.5) * w * 0.68, ty + Math.sin(td + tailCurl * 0.5) * w * 0.68]
  for (const sd of [-1, 1]) {
    const aLobe = td + tailCurl * 0.6 + sd * 0.42
    const c1: Pt = [tx + Math.cos(aLobe + sd * 0.25) * w * 0.92, ty + Math.sin(aLobe + sd * 0.25) * w * 0.92]
    const tip: Pt = [tx + Math.cos(aLobe + tailCurl * 0.35) * w * 1.72, ty + Math.sin(aLobe + tailCurl * 0.35) * w * 1.72]
    const c2: Pt = [tx + Math.cos(aLobe - sd * 0.14 + tailCurl * 0.4) * w * 1.18, ty + Math.sin(aLobe - sd * 0.14 + tailCurl * 0.4) * w * 1.18]
    const rootPt = off(0.96, sd, halfW(0.96) * 0.7)
    const lobeD = `M${rootPt[0].toFixed(1)} ${rootPt[1].toFixed(1)}Q${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}Q${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${notch[0].toFixed(1)} ${notch[1].toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}Z`
    g.append(P(lobeD, finFill, { 'fill-opacity': style === 'kohaku' ? 0.26 : 0.34, filter: 'url(#wash)' }))
    // Crisp veil tail outer edge & 3 flowing ink rays
    g.append(B([rootPt, c1, tip], 2.4, finRayCol, { a: 0.08, b: 0.75 }, { 'fill-opacity': 0.36 }))
    for (let k = 1; k <= 3; k++) {
      const f = k / 4
      const rx = tip[0] * (1 - f * 0.38) + notch[0] * (f * 0.38)
      const ry = tip[1] * (1 - f * 0.38) + notch[1] * (f * 0.38)
      const mx = (tx + rx) * 0.5 + Math.cos(aLobe + sd * 1.57) * w * 0.06
      const my = (ty + ry) * 0.5 + Math.sin(aLobe + sd * 1.57) * w * 0.06
      g.append(B([[tx, ty], [mx, my], [rx, ry]], 1.5, finRayCol, { a: 0.1, b: 0.85 }, { 'fill-opacity': 0.22 }))
    }
  }

  // 5. Sculpted koi body + delicate sumi contour & inner markings strictly clipped inside the body
  g.append(P(bodyPath(), `url(#${gradId})`, { 'fill-opacity': style === 'kohaku' ? 0.98 : 0.88 }))
  const inside = s('g', { 'clip-path': `url(#${clipId})` })

  // Subtle 3D cylindrical volume shading along the shadowed flank
  const shadowStrip: Pt[] = []
  for (let i = 2; i <= N - 2; i += 2) {
    const t = i / N
    shadowStrip.push(off(t, 1, halfW(t) * 0.62))
  }
  inside.append(B(shadowStrip, w * 0.34, p.ink, { a: 0.2, b: 0.3 }, { 'fill-opacity': style === 'kohaku' ? 0.11 : 0.24, filter: 'url(#wash)' }))

  if (style === 'kohaku') {
    // Classic Japanese Tancho-Sanke / Kohaku vermilion Hi markings (flowing asymmetrical patches)
    const headSpot = at(0.11)
    inside.append(P(blob(headSpot[0], headSpot[1], w * 0.22, w * 0.2, seed + 1, 0.16, 18), p.verm, { 'fill-opacity': 0.9, filter: 'url(#wash)' }))
    const shoulder = off(0.32, -1, halfW(0.32) * 0.18)
    inside.append(P(blob(shoulder[0], shoulder[1], w * 0.42, w * 0.3, seed + 2, 0.22, 20), p.verm, { 'fill-opacity': 0.88, filter: 'url(#wash)' }))
    const midBack = off(0.56, 1, halfW(0.56) * 0.15)
    inside.append(P(blob(midBack[0], midBack[1], w * 0.3, w * 0.22, seed + 3, 0.2, 18), p.verm, { 'fill-opacity': 0.84, filter: 'url(#wash)' }))
    const tailPatch = at(0.77)
    inside.append(P(blob(tailPatch[0], tailPatch[1], w * 0.18, w * 0.13, seed + 4, 0.18, 16), p.verm, { 'fill-opacity': 0.78, filter: 'url(#wash)' }))
    // Two delicate sumi (ebony) Sanke accent flecks near the shoulder & tail
    const s1 = off(0.41, 1, halfW(0.41) * 0.35)
    const s2 = off(0.67, -1, halfW(0.67) * 0.22)
    inside.append(
      P(blob(s1[0], s1[1], w * 0.11, w * 0.08, seed + 5, 0.22, 14), p.ink, { 'fill-opacity': 0.72, filter: 'url(#rough)' }),
      P(blob(s2[0], s2[1], w * 0.08, w * 0.06, seed + 6, 0.2, 12), p.ink, { 'fill-opacity': 0.62, filter: 'url(#rough)' }),
    )
  } else {
    // Graceful Kuro-koi / Showa: misty pale dorsal sheen + deep velvety sumi patches + warm vermilion head ember
    const hiPts: Pt[] = []
    for (let i = 3; i <= 30; i += 3) hiPts.push(off(i / N, -1, halfW(i / N) * 0.24))
    inside.append(B(hiPts, w * 0.24, p.bg, { a: 0.2, b: 0.3 }, { 'fill-opacity': 0.28, filter: 'url(#wash)' }))
    const k1 = at(0.14)
    inside.append(P(blob(k1[0], k1[1], w * 0.15, w * 0.14, seed + 7, 0.18, 16), p.verm, { 'fill-opacity': 0.68, filter: 'url(#wash)' }))
    const k2 = off(0.44, -1, halfW(0.44) * 0.16)
    inside.append(P(blob(k2[0], k2[1], w * 0.34, w * 0.24, seed + 8, 0.22, 18), p.ink, { 'fill-opacity': 0.5, filter: 'url(#wash)' }))
  }

  // Subtle crescent gill curves & fine dorsal scale glint
  for (const sd of [-1, 1]) {
    const g1 = off(0.18, sd, halfW(0.18) * 0.88)
    const g2 = off(0.22, sd, halfW(0.22) * 0.42)
    inside.append(B([g1, g2], 1.8, p.ink, { a: 0.2, b: 0.6 }, { 'fill-opacity': style === 'kohaku' ? 0.25 : 0.35 }))
  }
  const scales = s('g', { opacity: style === 'kohaku' ? 0.2 : 0.18 })
  for (let i = 0; i < 12; i++) {
    const t = 0.27 + i * 0.036
    const row = i % 2 ? 0.26 : -0.22
    const [sx, sy] = off(t, Math.sign(row) || 1, halfW(t) * Math.abs(row))
    const d = dir(t)
    const sc = w * 0.055 * (1 - t * 0.45)
    scales.append(B([
      [sx - Math.cos(d + 1.0) * sc, sy - Math.sin(d + 1.0) * sc],
      [sx + Math.cos(d) * sc * 0.45, sy + Math.sin(d) * sc * 0.45],
      [sx - Math.cos(d - 1.0) * sc, sy - Math.sin(d - 1.0) * sc],
    ], 1.4, style === 'kohaku' ? p.ink2 : p.bg, { a: 0.25, b: 0.25 }))
  }
  inside.append(scales)
  g.append(inside)

  // Clean delicate sumi-e outline along the flanks (stronger on shaded edge, airy on lit edge)
  g.append(
    B(leftPts.slice(1, N - 1), 2.4, p.ink, { a: 0.12, b: 0.35 }, { 'fill-opacity': style === 'kohaku' ? 0.34 : 0.42, filter: 'url(#rough)' }),
    B(rightPts.slice(1, N - 1), 3.6, p.ink, { a: 0.1, b: 0.3 }, { 'fill-opacity': style === 'kohaku' ? 0.56 : 0.62, filter: 'url(#rough)' }),
  )

  // 6. Flowing ribbon-like dorsal fin curving gently off the spine
  const dorsalBase: Pt[] = []
  const dorsalEdge: Pt[] = []
  for (let i = 0; i <= 10; i++) {
    const t = 0.32 + (i / 10) * 0.42
    dorsalBase.push(at(t))
    const sway = Math.sin((i / 10) * Math.PI) * w * 0.18
    dorsalEdge.push(off(t, style === 'kohaku' ? 1 : -1, sway))
  }
  const dorsalD = `M${dorsalBase[0][0].toFixed(1)} ${dorsalBase[0][1].toFixed(1)}` +
    dorsalEdge.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join('') +
    dorsalBase.slice().reverse().map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z'
  g.append(
    P(dorsalD, style === 'kohaku' ? p.ink2 : p.bg, { 'fill-opacity': style === 'kohaku' ? 0.18 : 0.22, filter: 'url(#wash)' }),
    B(dorsalEdge, 2.1, p.ink, { a: 0.15, b: 0.55 }, { 'fill-opacity': style === 'kohaku' ? 0.42 : 0.5 }),
  )

  // 7. Delicate curved koi barbels (whiskers) + glossy dark eyes set cleanly at the cheek rim
  for (const sd of [-1, 1]) {
    const [bx, by] = off(0.035, sd, halfW(0.04) * 0.92)
    const wb = hd + sd * 1.15
    const bMid: Pt = [bx + Math.cos(wb) * w * 0.18, by + Math.sin(wb) * w * 0.18]
    const bTip: Pt = [bMid[0] + Math.cos(wb + sd * 0.55) * w * 0.16, bMid[1] + Math.sin(wb + sd * 0.55) * w * 0.16]
    g.append(B([[bx, by], bMid, bTip], 1.7, p.ink, { a: 0.05, b: 0.85, min: 0.1 }, { 'fill-opacity': 0.52 }))

    const [ex, ey] = off(0.085, sd, halfW(0.09) * 0.82)
    g.append(
      P(ell(ex, ey, w * 0.052, w * 0.044), p.bg, { 'fill-opacity': 0.8 }),
      P(ell(ex, ey, w * 0.036, w * 0.032), p.ink, { 'fill-opacity': 0.95 }),
      P(ell(ex - w * 0.01, ey - w * 0.01, w * 0.012), p.bg, { 'fill-opacity': 0.9 }),
    )
  }
  void r
  return g
}

/** A delicate sumi-e pink/vermilion lotus blossom resting beside a pad. */
function lotusFlower(p: Pal, cx: number, cy: number, rad: number) {
  const g = s('g')
  // Soft shadow on water
  g.append(P(ell(cx + 8, cy + 10, rad * 1.08, rad * 0.96), p.ink, { 'fill-opacity': 0.08, filter: 'url(#mist)' }))
  // Outer ring of 8 cupped petals
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.25
    const tx = cx + Math.cos(a) * rad * 1.12
    const ty = cy + Math.sin(a) * rad * 1.12
    const nx = -Math.sin(a) * rad * 0.34
    const ny = Math.cos(a) * rad * 0.34
    const d = `M${cx.toFixed(1)} ${cy.toFixed(1)}Q${((cx + tx) * 0.5 + nx).toFixed(1)} ${((cy + ty) * 0.5 + ny).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}Q${((cx + tx) * 0.5 - nx).toFixed(1)} ${((cy + ty) * 0.5 - ny).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}Z`
    g.append(
      P(d, p.bg, { 'fill-opacity': 0.92, filter: 'url(#wash)' }),
      P(d, p.verm, { 'fill-opacity': 0.28, filter: 'url(#wash)' }),
    )
  }
  // Inner ring of 6 blush petals
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.65
    const tx = cx + Math.cos(a) * rad * 0.72
    const ty = cy + Math.sin(a) * rad * 0.72
    const nx = -Math.sin(a) * rad * 0.24
    const ny = Math.cos(a) * rad * 0.24
    const d = `M${cx.toFixed(1)} ${cy.toFixed(1)}Q${((cx + tx) * 0.5 + nx).toFixed(1)} ${((cy + ty) * 0.5 + ny).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}Q${((cx + tx) * 0.5 - nx).toFixed(1)} ${((cy + ty) * 0.5 - ny).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}Z`
    g.append(P(d, p.verm, { 'fill-opacity': 0.45, filter: 'url(#wash)' }))
  }
  // Golden-vermilion stamen core
  g.append(P(ell(cx, cy, rad * 0.2), p.verm, { 'fill-opacity': 0.85 }))
  return g
}

function sceneKoi(p: Pal) {
  const svg = frame(p)
  // Soft concentric water ripples where the koi glide beneath the surface
  const ring = s('g', { filter: 'url(#rough)' })
  for (const [x, y, rr, op] of [
    [480, 490, 82, 0.085],
    [480, 490, 148, 0.06],
    [480, 490, 224, 0.04],
    [350, 720, 56, 0.075],
    [350, 720, 108, 0.045],
  ] as const) {
    ring.append(
      P(
        brush(
          Array.from({ length: 36 }, (_, i) => [x + Math.cos((i / 35) * Math.PI * 2) * rr, y + Math.sin((i / 35) * Math.PI * 2) * rr * 0.92] as Pt),
          2.6,
          { a: 0.2, b: 0.3 },
        ).d,
        p.ink,
        { 'fill-opacity': op },
      ),
    )
  }
  // Back lotus leaves (slightly submerged in mist)
  svg.append(ring, leaf(p, 185, 210, 178, 42, 2), leaf(p, 855, 178, 152, 145, 5), leaf(p, 130, 845, 134, 320, 9))
  // Graceful yin-yang koi pair gliding in harmonious S-curves without colliding
  // Companion Kuro-koi deeper in the pond, arcing along the lower right → left
  svg.append(
    koi(p, [[748, 534], [692, 622], [608, 694], [500, 730], [392, 718]], 78, 'sumi', 11),
  )
  // Hero Kohaku-Sanke koi gliding cleanly through the open water center-left → upper right
  svg.append(
    koi(p, [[334, 326], [420, 368], [486, 444], [520, 538], [504, 636], [452, 710]], 94, 'kohaku', 3),
  )
  // Foreground lotus pads + a blooming blush lotus blossom framing the pond
  svg.append(
    leaf(p, 835, 835, 204, 228, 13),
    leaf(p, 588, 130, 68, 200, 17),
    lotusFlower(p, 745, 250, 54),
  )
  return svg
}

const SCENES = [scenePagoda, sceneLake, sceneKoi]

/** Rasterise painting i into a square canvas. */
export function paintCanvas(i: number, p: Pal, size = 1024): Promise<HTMLCanvasElement> {
  const svg = SCENES[i](p)
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }))
  return new Promise((ok, fail) => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = c.height = size
      c.getContext('2d')!.drawImage(img, 0, 0, size, size)
      URL.revokeObjectURL(url)
      ok(c)
    }
    img.onerror = (e) => {
      URL.revokeObjectURL(url)
      fail(e)
    }
    img.src = url
  })
}
