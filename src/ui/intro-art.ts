/**
 * Home Page Kyoto Karesansui (Dry Stone Garden) & Shakkei (Borrowed Scenery) (`src/ui/intro-art.ts`).
 * Pure unified perspective inspired by Ryōan-ji & Daitoku-ji:
 * - Luminous washi morning / moonlit sumi-indigo sky with one pure celestial anchor
 * - Soft misty Shakkei distant ridges & low weathered Kyoto tsukiji-bei earthen garden wall
 * - Perspective-foreshortened hand-raked Shirakawa white-granite gravel sea (samon)
 * - Asymmetric sculpted Kurama-ishi volcanic basalt islands (Iwakura) in velvet moss & concentric eddies
 * - One finely carved granite Tōrō lantern & graceful calligraphic upper-right Momiji / Kuromatsu bough
 * - Zero fake lake strip, zero mismatched top-down koi, zero visual clutter
 */
import { drawWashiGrain, shRgba } from './shinhanga'

export interface IntroLayout {
  W: number
  H: number
  d: number
  narrow: boolean
  isDark: boolean
  ink: string
  ver: string
  moss: string
  rake: string
  rakeHi: string
  orbX: number
  orbY: number
  orbR: number
  hz: number
  wallY: number
  sandTop: number
  lanternX: number
  lanternY: number
  lanternS: number
  islandX: number
  islandY: number
  islandS: number
  subX: number
  subY: number
  subS: number
}

export interface IntroMote {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  ph: number
  rot: number
  vrot: number
  warm: boolean
}

interface ZenPal {
  dark: boolean
  skyTop: string
  skyMid: string
  skyHor: string
  mist: string
  orbCore: string
  orbEdge: string
  orbGlow: string
  mtFar: string
  mtMid: string
  foliageFar: string
  foliageMid: string
  wallPlaster: string
  wallShade: string
  wallBase: string
  roofDark: string
  roofMid: string
  roofRim: string
  woodDark: string
  lanternCore: string
  lanternGold: string
  lanternAmber: string
  vermilion: string
  mapleMid: string
  mapleHi: string
  sandFar: string
  sandMid: string
  sandNear: string
  sandGroove: string
  sandRidge: string
  stoneHi: string
  stoneMid: string
  stoneLo: string
  stoneRim: string
  mossHi: string
  mossMid: string
  mossLo: string
  ink: string
}

const DAY_PAL: ZenPal = {
  dark: false,
  skyTop: '#f6f1e6',
  skyMid: '#efe7d6',
  skyHor: '#e8dcc6',
  mist: '#f2eadb',
  orbCore: '#cb4d36',
  orbEdge: '#b73e2a',
  orbGlow: '#e59a78',
  mtFar: '#bbc4be',
  mtMid: '#92a39b',
  foliageFar: '#6d8277',
  foliageMid: '#485f54',
  wallPlaster: '#e0d5c0',
  wallShade: '#c6b89e',
  wallBase: '#9e917b',
  roofDark: '#2c363a',
  roofMid: '#455258',
  roofRim: '#8d9b9e',
  woodDark: '#39281e',
  lanternCore: '#fff9e6',
  lanternGold: '#f1be66',
  lanternAmber: '#d9893b',
  vermilion: '#b54632',
  mapleMid: '#a4402d',
  mapleHi: '#ca5e43',
  sandFar: '#ede5d5',
  sandMid: '#e6dcc8',
  sandNear: '#ddd1ba',
  sandGroove: 'rgba(104, 92, 74, 0.16)',
  sandRidge: 'rgba(255, 251, 242, 0.48)',
  stoneHi: '#9ea29b',
  stoneMid: '#686d67',
  stoneLo: '#39403d',
  stoneRim: '#dbd9ce',
  mossHi: '#7c966a',
  mossMid: '#556f4a',
  mossLo: '#33482f',
  ink: '#222624',
}

const NIGHT_PAL: ZenPal = {
  dark: true,
  skyTop: '#060d18',
  skyMid: '#0b182a',
  skyHor: '#14273f',
  mist: '#152840',
  orbCore: '#fdf8eb',
  orbEdge: '#e6d6b4',
  orbGlow: '#cab88f',
  mtFar: '#162b45',
  mtMid: '#102137',
  foliageFar: '#13273b',
  foliageMid: '#0c1c2b',
  wallPlaster: '#1b2c40',
  wallShade: '#132132',
  wallBase: '#0b1522',
  roofDark: '#09111b',
  roofMid: '#162538',
  roofRim: '#6284a4',
  woodDark: '#16110e',
  lanternCore: '#fff6d8',
  lanternGold: '#f7c163',
  lanternAmber: '#e07e30',
  vermilion: '#c44a34',
  mapleMid: '#7d2f24',
  mapleHi: '#b94c36',
  sandFar: '#111e2f',
  sandMid: '#0e1928',
  sandNear: '#0a121d',
  sandGroove: 'rgba(3, 8, 15, 0.50)',
  sandRidge: 'rgba(158, 188, 218, 0.12)',
  stoneHi: '#64788c',
  stoneMid: '#37485b',
  stoneLo: '#172332',
  stoneRim: '#a5bfd6',
  mossHi: '#4f7159',
  mossMid: '#2e4a3b',
  mossLo: '#162920',
  ink: '#070e17',
}

const det = (seed: number) => {
  const v = Math.sin(seed * 12.9898 + 4.1414) * 43758.5453
  return v - Math.floor(v)
}

export function computeIntroLayout(
  W: number,
  H: number,
  d: number,
  isDark: boolean,
  colors: { ink: string; ver: string; moss: string; rake: string; rakeHi: string },
): IntroLayout {
  const narrow = W < 760
  const orbX = W * (narrow ? 0.83 : 0.775)
  const orbY = H * (narrow ? 0.19 : 0.195)
  const orbR = Math.min(W, H) * (narrow ? 0.055 : 0.054)
  const hz = H * (narrow ? 0.505 : 0.465)
  const wallY = hz + H * (narrow ? 0.034 : 0.040)
  const sandTop = wallY
  const lanternX = W * (narrow ? 0.82 : 0.865)
  const lanternY = wallY + H * (narrow ? 0.044 : 0.050)
  const lanternS = Math.max(0.64, Math.min(1.06, Math.min(W, H) / 760))
  const islandX = W * (narrow ? 0.58 : 0.665)
  const islandY = H * (narrow ? 0.725 : 0.725)
  const islandS = Math.max(0.76, Math.min(1.24, Math.min(W, H) / 680))
  const subX = W * (narrow ? 0.24 : 0.39)
  const subY = H * (narrow ? 0.855 : 0.862)
  const subS = Math.max(0.56, Math.min(0.98, Math.min(W, H) / 760))

  return {
    W, H, d, narrow, isDark, ...colors,
    orbX, orbY, orbR, hz, wallY, sandTop,
    lanternX, lanternY, lanternS,
    islandX, islandY, islandS,
    subX, subY, subS,
  }
}

export function createIntroMotes(high: boolean): IntroMote[] {
  return Array.from({ length: high ? 18 : 6 }, (_, i) => ({
    x: det(i * 19 + 3),
    y: det(i * 37 + 11),
    vx: (det(i * 53 + 7) - 0.35) * 6,
    vy: 2.4 + det(i * 71 + 5) * 4.5,
    r: 0.9 + det(i * 29 + 1) * 1.4,
    ph: i * 1.9,
    rot: det(i * 41) * Math.PI * 2,
    vrot: (det(i * 83) - 0.5) * 0.65,
    warm: i % 3 === 0,
  }))
}

/** Atmospheric sumi-e Shakkei mountain ridge melting seamlessly into valley fog. */
function drawShakkeiRidge(
  c: CanvasRenderingContext2D,
  W: number,
  baseY: number,
  height: number,
  color: string,
  mist: string,
  seed: number,
  peaks: { pos: number; amp: number; width: number }[],
) {
  const pts: [number, number][] = []
  const steps = 40
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    let elev = 0.06
    for (const pk of peaks) elev += Math.exp(-Math.pow((u - pk.pos) * pk.width, 2)) * pk.amp
    elev += Math.sin(u * 13 + seed) * 0.02 + Math.cos(u * 27 + seed * 1.6) * 0.01
    pts.push([u * W, baseY - height * Math.max(0.02, elev)])
  }

  c.save()
  c.beginPath()
  c.moveTo(0, baseY + 12)
  c.lineTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
    c.quadraticCurveTo(x0, y0, (x0 + x1) * 0.5, (y0 + y1) * 0.5)
  }
  c.lineTo(W, pts[pts.length - 1][1])
  c.lineTo(W, baseY + 12)
  c.closePath()

  const mg = c.createLinearGradient(0, baseY - height, 0, baseY + 4)
  mg.addColorStop(0, shRgba(color, 0.84))
  mg.addColorStop(0.55, shRgba(color, 0.44))
  mg.addColorStop(0.86, shRgba(mist, 0.16))
  mg.addColorStop(1, shRgba(mist, 0))
  c.fillStyle = mg
  c.fill()
  c.restore()
}

/** Seamless painterly Kyoto forest silhouette peeking softly behind the low earthen wall (zero bubble overlaps). */
function drawGardenCanopyBehindWall(
  c: CanvasRenderingContext2D,
  W: number,
  wallTopY: number,
  H: number,
  narrow: boolean,
  pal: ZenPal,
) {
  const paintBand = (
    maxH: number,
    seed: number,
    color: string,
    alpha: number,
    xStart: number,
  ) => {
    const steps = 64
    const pts: [number, number][] = []
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const x = xStart + u * (W - xStart + 12)
      // Gentle rising envelope from left open Ma toward rich Kyoto grove on right
      const env = Math.pow(Math.max(0, u), 0.72)
      const und =
        0.52 +
        0.26 * Math.sin(u * 13.5 + seed) +
        0.16 * Math.cos(u * 29.0 + seed * 1.9) +
        0.09 * Math.sin(u * 53.0 + seed * 0.7)
      const h = maxH * env * Math.max(0.08, und)
      pts.push([x, wallTopY - h])
    }

    c.save()
    c.beginPath()
    c.moveTo(xStart, wallTopY + 4)
    c.lineTo(pts[0][0], pts[0][1])
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
      c.quadraticCurveTo(x0, y0, (x0 + x1) * 0.5, (y0 + y1) * 0.5)
    }
    c.lineTo(W + 12, pts[pts.length - 1][1])
    c.lineTo(W + 12, wallTopY + 4)
    c.closePath()

    const cg = c.createLinearGradient(0, wallTopY - maxH * 1.05, 0, wallTopY + 2)
    cg.addColorStop(0, shRgba(color, alpha * 0.92))
    cg.addColorStop(0.65, shRgba(color, alpha * 0.62))
    cg.addColorStop(1, shRgba(pal.mist, alpha * 0.16))
    c.fillStyle = cg
    c.fill()
    c.restore()
  }

  // Two continuous, overlapping sumi-e wooded foliage silhouettes (far mist band + closer temple trees)
  paintBand(H * (narrow ? 0.068 : 0.072), 14.2, pal.foliageFar, pal.dark ? 0.62 : 0.50, narrow ? W * 0.18 : W * 0.36)
  paintBand(H * (narrow ? 0.044 : 0.048), 39.7, pal.foliageMid, pal.dark ? 0.74 : 0.58, narrow ? W * 0.42 : W * 0.54)
}

/** Iconic Ryōan-ji weathered matte earthen garden wall (Tsukiji-bei) spanning seamlessly across the horizon. */
function drawRyuanjiWall(
  c: CanvasRenderingContext2D,
  L: IntroLayout,
  pal: ZenPal,
) {
  const wallH = Math.max(18, L.H * (L.narrow ? 0.032 : 0.036))
  const topY = L.wallY - wallH

  c.save()
  // Matte aged earthen plaster body (abura-dobei warm ochre-clay patina) spanning full width seamlessly
  const wg = c.createLinearGradient(0, topY, 0, L.wallY)
  wg.addColorStop(0, pal.wallPlaster)
  wg.addColorStop(0.75, pal.wallShade)
  wg.addColorStop(1, pal.wallBase)
  c.fillStyle = wg
  c.fillRect(-4, topY, L.W + 8, wallH)

  // Subtle organic clay-and-oil patina mottling
  for (let i = 0; i < 18; i++) {
    const px = det(i * 41 + 9) * L.W
    const py = topY + wallH * (0.3 + det(i * 23) * 0.54)
    const prx = 28 + det(i * 17) * 62
    const pry = wallH * (0.24 + det(i * 37) * 0.24)
    const pg = c.createRadialGradient(px, py, 2, px, py, prx)
    pg.addColorStop(0, shRgba(pal.wallBase, L.isDark ? 0.2 : 0.16))
    pg.addColorStop(1, shRgba(pal.wallBase, 0))
    c.fillStyle = pg
    c.beginPath()
    c.ellipse(px, py, prx, pry, 0, 0, Math.PI * 2)
    c.fill()
  }

  // Quiet slender weathered timber bays (hashira) dividing the Ryōan-ji wall with architectural rhythm
  const baySpan = L.narrow ? 128 : 196
  c.fillStyle = shRgba(pal.woodDark, L.isDark ? 0.42 : 0.22)
  for (let bx = baySpan * 0.7; bx < L.W; bx += baySpan) {
    c.fillRect(bx, topY, 2.2, wallH)
  }

  // Quiet stone footing & soft mossy ground lip
  c.fillStyle = shRgba(pal.roofDark, L.isDark ? 0.48 : 0.24)
  c.fillRect(-4, L.wallY - 2.2, L.W + 8, 2.4)

  // Crisp subtle eave shadow right beneath the matte clay-tile cap
  c.fillStyle = shRgba(pal.ink, L.isDark ? 0.44 : 0.18)
  c.fillRect(-4, topY, L.W + 8, 3.2)

  // Matte slender Kyoto kawara clay-tile roof coping (no shiny metallic highlight)
  const capH = Math.max(4.5, wallH * 0.18)
  c.fillStyle = pal.roofDark
  c.fillRect(-4, topY - capH, L.W + 8, capH + 0.5)
  c.fillStyle = shRgba(pal.roofMid, 0.72)
  c.fillRect(-4, topY - capH, L.W + 8, 1.5)

  // Soft mossy apron grounding the wall into the raked Shirakawa gravel
  const baseMist = c.createLinearGradient(0, L.wallY - 1, 0, L.wallY + 9)
  baseMist.addColorStop(0, shRgba(pal.mossLo, L.isDark ? 0.34 : 0.2))
  baseMist.addColorStop(1, shRgba(pal.sandFar, 0))
  c.fillStyle = baseMist
  c.fillRect(-4, L.wallY - 1, L.W + 8, 10)
  c.restore()
}

/** Sculpted Kyoto volcanic basalt stone (Kurama-ishi) with faceted mineral planes & organic velvet moss. */
function drawBasaltStone(
  c: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number,
  pal: ZenPal,
  seed: number,
  withMoss = true,
) {
  c.save()
  c.translate(cx, baseY)

  // Soft grounded directional contact shadow on gravel
  const sg = c.createRadialGradient(w * 0.08, 2.5, w * 0.06, w * 0.08, 2.5, w * 0.68)
  sg.addColorStop(0, shRgba(pal.ink, pal.dark ? 0.56 : 0.26))
  sg.addColorStop(0.62, shRgba(pal.ink, pal.dark ? 0.22 : 0.09))
  sg.addColorStop(1, shRgba(pal.ink, 0))
  c.fillStyle = sg
  c.beginPath()
  c.ellipse(w * 0.08, 3, w * 0.68, Math.max(4, h * 0.16), 0, 0, Math.PI * 2)
  c.fill()

  // Chiseled angular basalt profile
  const apexX = (det(seed + 1) - 0.42) * w * 0.34
  const lMidX = -w * (0.44 + det(seed + 2) * 0.08)
  const lMidY = -h * (0.46 + det(seed + 3) * 0.15)
  const lTopX = apexX - w * (0.21 + det(seed + 4) * 0.08)
  const lTopY = -h * (0.85 + det(seed + 5) * 0.08)
  const rTopX = apexX + w * (0.24 + det(seed + 6) * 0.09)
  const rTopY = -h * (0.75 + det(seed + 7) * 0.14)
  const rMidX = w * (0.46 + det(seed + 8) * 0.06)
  const rMidY = -h * (0.36 + det(seed + 9) * 0.15)

  const rock = new Path2D()
  rock.moveTo(-w * 0.5, 1)
  rock.lineTo(lMidX, lMidY)
  rock.lineTo(lTopX, lTopY)
  rock.lineTo(apexX, -h)
  rock.lineTo(rTopX, rTopY)
  rock.lineTo(rMidX, rMidY)
  rock.lineTo(w * 0.5, 1)
  rock.quadraticCurveTo(0, 4.5, -w * 0.5, 1)
  rock.closePath()

  const bodyG = c.createLinearGradient(-w * 0.32, -h, w * 0.45, 4)
  bodyG.addColorStop(0, pal.stoneHi)
  bodyG.addColorStop(0.46, pal.stoneMid)
  bodyG.addColorStop(1, pal.stoneLo)
  c.fillStyle = bodyG
  c.fill(rock)

  c.save()
  c.clip(rock)

  // Deep carved shadow plane on right face
  const ridgeX = apexX + w * 0.05
  c.fillStyle = shRgba(pal.stoneLo, pal.dark ? 0.72 : 0.56)
  c.beginPath()
  c.moveTo(apexX, -h)
  c.lineTo(ridgeX + w * 0.06, -h * 0.48)
  c.lineTo(ridgeX - w * 0.04, 6)
  c.lineTo(w * 0.56, 6)
  c.lineTo(w * 0.56, -h)
  c.closePath()
  c.fill()

  // Lit mineral top-left facet
  c.fillStyle = shRgba(pal.stoneRim, pal.dark ? 0.24 : 0.34)
  c.beginPath()
  c.moveTo(apexX, -h)
  c.lineTo(lTopX, lTopY)
  c.lineTo(lMidX, lMidY)
  c.lineTo(ridgeX - w * 0.12, -h * 0.52)
  c.closePath()
  c.fill()

  // Fine geological fissure strokes
  c.strokeStyle = shRgba(pal.ink, pal.dark ? 0.44 : 0.24)
  c.lineWidth = 0.85
  for (let f = 0; f < 4; f++) {
    const fy = -h * (0.24 + f * 0.18)
    const fx0 = -w * 0.35 + det(seed + f * 17) * w * 0.22
    const flen = w * (0.24 + det(seed + f * 29) * 0.3)
    c.beginPath()
    c.moveTo(fx0, fy)
    c.lineTo(fx0 + flen * 0.55, fy + (det(seed + f * 41) - 0.4) * 5)
    c.lineTo(fx0 + flen, fy + (det(seed + f * 53) - 0.5) * 4)
    c.stroke()
  }

  // Organic velvet moss hugging damp stone base
  if (withMoss) {
    const mossG = c.createRadialGradient(-w * 0.18, -h * 0.06, 2, -w * 0.16, -h * 0.04, w * 0.38)
    mossG.addColorStop(0, shRgba(pal.mossMid, 0.72))
    mossG.addColorStop(0.6, shRgba(pal.mossLo, 0.4))
    mossG.addColorStop(1, shRgba(pal.mossLo, 0))
    c.fillStyle = mossG
    c.fillRect(-w * 0.55, -h * 0.4, w * 0.85, h * 0.45)

    for (let m = 0; m < 16; m++) {
      const mx = -w * 0.36 + det(seed + m * 19) * w * 0.5
      const my = -det(seed + m * 37) * h * 0.2
      c.fillStyle = m % 3 === 0 ? shRgba(pal.mossHi, 0.54) : shRgba(pal.mossMid, 0.46)
      c.beginPath()
      c.arc(mx, my, 0.75 + det(seed + m * 13) * 1.4, 0, Math.PI * 2)
      c.fill()
    }
  }
  c.restore()

  // Crisp upper ridge catchlight
  c.strokeStyle = shRgba(pal.stoneRim, pal.dark ? 0.38 : 0.48)
  c.lineWidth = 0.85
  c.beginPath()
  c.moveTo(lMidX, lMidY)
  c.lineTo(lTopX, lTopY)
  c.lineTo(apexX, -h)
  c.lineTo(rTopX, rTopY)
  c.stroke()

  c.restore()
}

/** Finely carved Kyoto granite garden lantern (Kasuga-dōrō) grounded on moss near the wall. */
function drawGardenToro(
  c: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  s: number,
  pal: ZenPal,
) {
  c.save()
  c.translate(x, baseY)
  c.scale(s, s)

  // Soft velvet moss apron grounding the stone pedestal
  const mg = c.createRadialGradient(0, 2, 2, 0, 2, 24)
  mg.addColorStop(0, shRgba(pal.mossMid, 0.7))
  mg.addColorStop(0.65, shRgba(pal.mossLo, 0.34))
  mg.addColorStop(1, shRgba(pal.mossLo, 0))
  c.fillStyle = mg
  c.beginPath()
  c.ellipse(0, 2, 24, 7.5, 0, 0, Math.PI * 2)
  c.fill()

  // Warm ambient candlelight aura in Dark mode (softly touching nearby gravel)
  if (pal.dark) {
    const aura = c.createRadialGradient(0, -48, 2, 0, -48, 66)
    aura.addColorStop(0, shRgba(pal.lanternGold, 0.42))
    aura.addColorStop(0.45, shRgba(pal.lanternAmber, 0.13))
    aura.addColorStop(1, shRgba(pal.lanternAmber, 0))
    c.fillStyle = aura
    c.beginPath()
    c.arc(0, -48, 66, 0, Math.PI * 2)
    c.fill()

    // Warm golden light pool softly falling onto the raked sand around the lantern base
    const spill = c.createRadialGradient(0, 4, 2, 0, 6, 48)
    spill.addColorStop(0, shRgba(pal.lanternGold, 0.16))
    spill.addColorStop(1, shRgba(pal.lanternGold, 0))
    c.fillStyle = spill
    c.beginPath()
    c.ellipse(0, 6, 48, 15, 0, 0, Math.PI * 2)
    c.fill()
  }

  // Stepped hexagonal granite foundation (kiso)
  c.fillStyle = pal.stoneLo
  c.beginPath()
  c.moveTo(-14, 1)
  c.lineTo(-10, -6)
  c.lineTo(10, -6)
  c.lineTo(14, 1)
  c.closePath()
  c.fill()

  // Slender tapered cylindrical granite shaft (sao) with directional light
  const shaftG = c.createLinearGradient(-5, -34, 5, -34)
  shaftG.addColorStop(0, pal.stoneHi)
  shaftG.addColorStop(0.5, pal.stoneMid)
  shaftG.addColorStop(1, pal.stoneLo)
  c.fillStyle = shaftG
  c.fillRect(-4.4, -36, 8.8, 30.5)

  // Carved middle lotus platform (chūdai)
  c.fillStyle = pal.stoneMid
  c.beginPath()
  c.moveTo(-12, -36)
  c.lineTo(-9, -41)
  c.lineTo(9, -41)
  c.lineTo(12, -36)
  c.closePath()
  c.fill()

  // Firebox (hibukuro) with luminous amber candle & crisp stone lattice
  c.fillStyle = pal.stoneLo
  c.fillRect(-8, -56, 16, 15)
  const fireG = c.createRadialGradient(0, -48.5, 1, 0, -48.5, 8.5)
  if (pal.dark) {
    fireG.addColorStop(0, pal.lanternCore)
    fireG.addColorStop(0.55, pal.lanternGold)
    fireG.addColorStop(1, pal.lanternAmber)
  } else {
    fireG.addColorStop(0, '#fbf3de')
    fireG.addColorStop(0.7, '#dfcca8')
    fireG.addColorStop(1, '#a9977a')
  }
  c.fillStyle = fireG
  c.fillRect(-5.6, -54.5, 11.2, 12)
  c.strokeStyle = pal.stoneLo
  c.lineWidth = 1.05
  c.beginPath()
  c.moveTo(0, -55)
  c.lineTo(0, -42)
  c.moveTo(-5.8, -48.5)
  c.lineTo(5.8, -48.5)
  c.stroke()

  // Sweeping upturned granite pagoda roof (kasa) + carved hōju jewel finial
  const capG = c.createLinearGradient(-15, -70, 15, -54)
  capG.addColorStop(0, pal.stoneHi)
  capG.addColorStop(0.5, pal.stoneMid)
  capG.addColorStop(1, pal.stoneLo)
  c.fillStyle = capG
  c.beginPath()
  c.moveTo(-20, -55)
  c.quadraticCurveTo(-9, -60, 0, -69)
  c.quadraticCurveTo(9, -60, 20, -55)
  c.quadraticCurveTo(0, -53.5, -20, -55)
  c.closePath()
  c.fill()

  c.strokeStyle = shRgba(pal.stoneRim, pal.dark ? 0.36 : 0.45)
  c.lineWidth = 0.8
  c.beginPath()
  c.moveTo(-18.5, -55.5)
  c.quadraticCurveTo(-8.5, -60.5, 0, -68.5)
  c.stroke()

  c.fillStyle = pal.stoneMid
  c.beginPath()
  c.moveTo(-3, -68.5)
  c.quadraticCurveTo(0, -75, 3, -68.5)
  c.closePath()
  c.fill()

  c.restore()
}

/** Graceful calligraphic upper-right framing bough (Kuromatsu pine at Night / Momiji maple at Dawn). */
function drawZenCornerBranch(
  c: CanvasRenderingContext2D,
  W: number,
  H: number,
  narrow: boolean,
  pal: ZenPal,
) {
  const s = narrow ? Math.max(0.46, W / 740) : Math.max(0.74, Math.min(1.06, W / 1280))
  c.save()
  c.translate(W + 8, narrow ? Math.max(60, H * 0.072) : Math.max(66, H * 0.088))
  c.scale(s, s)

  c.fillStyle = pal.woodDark
  c.beginPath()
  c.moveTo(10, -8)
  c.bezierCurveTo(-54, 14, -124, 34, -214, 24)
  c.bezierCurveTo(-124, 25, -56, 4, 10, -17)
  c.closePath()
  c.fill()

  c.strokeStyle = pal.woodDark
  c.lineCap = 'round'
  const twigs: [number, number, number, number, number, number, number][] = [
    [-48, 8, -76, 36, -118, 54, 2.2],
    [-112, 22, -148, 12, -184, -8, 1.7],
    [-146, 26, -184, 42, -228, 48, 1.5],
    [-86, 20, -104, 44, -132, 68, 1.2],
    [-184, 25, -216, 16, -248, 8, 1.1],
  ]
  for (const [x0, y0, cx, cy, x1, y1, lw] of twigs) {
    c.lineWidth = lw
    c.beginPath()
    c.moveTo(x0, y0)
    c.quadraticCurveTo(cx, cy, x1, y1)
    c.stroke()
  }

  if (pal.dark) {
    const nodes: [number, number, number, number][] = [
      [-64, 12, 28, -0.3],
      [-116, 52, 26, 0.35],
      [-132, 68, 22, 0.55],
      [-154, 24, 30, -0.1],
      [-182, -7, 24, -0.55],
      [-214, 24, 28, 0.08],
      [-228, 48, 24, 0.28],
      [-248, 8, 22, -0.2],
    ]
    for (let i = 0; i < nodes.length; i++) {
      const [nx, ny, len, tilt] = nodes[i]
      const bg = c.createRadialGradient(nx, ny - len * 0.25, 2, nx, ny - len * 0.2, len * 0.95)
      bg.addColorStop(0, shRgba(pal.foliageMid, 0.72))
      bg.addColorStop(1, shRgba(pal.foliageMid, 0))
      c.fillStyle = bg
      c.beginPath()
      c.ellipse(nx, ny - len * 0.22, len * 0.95, len * 0.44, tilt, 0, Math.PI * 2)
      c.fill()

      const count = 17
      for (let k = 0; k < count; k++) {
        const u = k / (count - 1) - 0.5
        const ang = -Math.PI * 0.5 + tilt + u * 2.15 + (det(i * 31 + k * 7) - 0.5) * 0.12
        const nl = len * (0.7 + Math.cos(u * 2.4) * 0.35) * (0.85 + det(i * 17 + k * 13) * 0.25)
        c.strokeStyle = k % 4 === 0
          ? shRgba('#7fa69d', 0.52)
          : k % 2 === 0
            ? shRgba('#355a56', 0.82)
            : shRgba('#142c2f', 0.9)
        c.lineWidth = k % 4 === 0 ? 0.72 : 0.95
        c.beginPath()
        c.moveTo(nx, ny)
        c.lineTo(nx + Math.cos(ang) * nl, ny + Math.sin(ang) * nl)
        c.stroke()
      }
    }
  } else {
    const drawLeaf = (lx: number, ly: number, sz: number, rot: number, tone: string, alpha: number) => {
      c.save()
      c.translate(lx, ly)
      c.rotate(rot)
      c.strokeStyle = shRgba(pal.woodDark, 0.55)
      c.lineWidth = 0.65
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, -sz * 0.26)
      c.stroke()
      c.translate(0, -sz * 0.26)
      c.globalAlpha = alpha
      c.fillStyle = tone
      c.beginPath()
      c.moveTo(0, 0)
      const lobes = [-1.18, -0.58, 0, 0.58, 1.18]
      const lens = [0.62, 0.9, 1.14, 0.9, 0.62]
      for (let i = 0; i < lobes.length; i++) {
        const a = lobes[i], l = sz * lens[i]
        c.lineTo(Math.sin(a - 0.17) * l * 0.38, -Math.cos(a - 0.17) * l * 0.38)
        c.lineTo(Math.sin(a) * l, -Math.cos(a) * l)
        c.lineTo(Math.sin(a + 0.17) * l * 0.38, -Math.cos(a + 0.17) * l * 0.38)
      }
      c.closePath()
      c.fill()
      c.restore()
    }
    const clusters: [number, number, number][] = [
      [-64, 24, 15], [-94, 42, 16], [-118, 54, 14], [-132, 68, 12],
      [-148, 14, 14], [-182, -7, 13], [-192, 34, 15], [-214, 24, 14],
      [-228, 48, 12], [-248, 8, 11],
    ]
    const tones = [pal.vermilion, pal.mapleMid, pal.mapleHi, '#b86843']
    for (let i = 0; i < clusters.length; i++) {
      const [cx0, cy0, baseSz] = clusters[i]
      const leafCount = 3 + (i % 2)
      for (let k = 0; k < leafCount; k++) {
        const rot = -2.2 + (k / Math.max(1, leafCount - 1)) * 2.5 + (det(i * 19 + k * 7) - 0.5) * 0.4
        const sz = baseSz * (0.78 + det(i * 23 + k * 11) * 0.34)
        drawLeaf(cx0, cy0, sz, rot, tones[(i + k) % tones.length], 0.72 + det(i * 7 + k) * 0.22)
      }
    }
  }
  c.restore()
}

/** Paint a tiny drifting autumn maple leaf. */
function drawFallingLeaf(c: CanvasRenderingContext2D, x: number, y: number, sz: number, rot: number, col: string, alpha: number) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.globalAlpha = alpha
  c.fillStyle = col
  c.beginPath()
  c.moveTo(0, 0)
  const lobes = [-1.15, -0.56, 0, 0.56, 1.15]
  const lens = [0.64, 0.9, 1.12, 0.9, 0.64]
  for (let i = 0; i < lobes.length; i++) {
    const a = lobes[i], l = sz * lens[i]
    c.lineTo(Math.sin(a - 0.17) * l * 0.4, -Math.cos(a - 0.17) * l * 0.4)
    c.lineTo(Math.sin(a) * l, -Math.cos(a) * l)
    c.lineTo(Math.sin(a + 0.17) * l * 0.4, -Math.cos(a + 0.17) * l * 0.4)
  }
  c.closePath()
  c.fill()
  c.restore()
}

/** Paint concentric perspective Karesansui sand eddies around a moss-and-stone island. */
function drawConcentricEddies(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  baseRx: number,
  baseRy: number,
  rings: number,
  stepX: number,
  stepY: number,
  fillBed: string,
  pal: ZenPal,
) {
  const outerRx = baseRx + rings * stepX
  const outerRy = baseRy + rings * stepY
  c.fillStyle = fillBed
  c.beginPath()
  c.ellipse(cx, cy, outerRx + 3, outerRy + 2, 0, 0, Math.PI * 2)
  c.fill()

  for (let k = rings; k >= 1; k--) {
    const rx = baseRx + k * stepX
    const ry = baseRy + k * stepY
    c.strokeStyle = pal.sandGroove
    c.lineWidth = 1.05
    c.beginPath()
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    c.stroke()
    c.strokeStyle = pal.sandRidge
    c.lineWidth = 0.7
    c.beginPath()
    c.ellipse(cx, cy - 1.1, rx - 0.8, ry - 0.5, 0, 0, Math.PI * 2)
    c.stroke()
  }
}

/** Paint velvety irregular sugi-goke moss mound beneath an Iwakura stone arrangement. */
function drawMossIsland(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  pal: ZenPal,
  seed: number,
) {
  c.save()
  const mg = c.createRadialGradient(cx, cy, 4, cx, cy, rx * 1.06)
  mg.addColorStop(0, shRgba(pal.mossMid, 0.86))
  mg.addColorStop(0.62, shRgba(pal.mossLo, 0.54))
  mg.addColorStop(1, shRgba(pal.mossLo, 0))
  c.fillStyle = mg
  c.beginPath()
  c.ellipse(cx, cy, rx * 1.06, ry * 0.96, 0, 0, Math.PI * 2)
  c.fill()

  const specks = Math.round(rx * 0.55)
  for (let m = 0; m < specks; m++) {
    const a = det(seed + m * 19 + 5) * Math.PI * 2
    const rad = Math.sqrt(det(seed + m * 37 + 11)) * 0.86
    const mx = cx + Math.cos(a) * rx * rad
    const my = cy + Math.sin(a) * ry * rad
    c.fillStyle = m % 3 === 0 ? shRgba(pal.mossHi, 0.55) : shRgba(pal.mossMid, 0.42)
    c.beginPath()
    c.arc(mx, my, 0.85 + det(seed + m * 13) * 1.45, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

/** Static Zen sky, pure celestial seal/moon, soft Shakkei distant hills & valley mist. */
export function paintIntroBackdrop(canvas: HTMLCanvasElement, L: IntroLayout) {
  canvas.width = Math.round(L.W * L.d)
  canvas.height = Math.round(L.H * L.d)
  const c = canvas.getContext('2d')!
  c.setTransform(L.d, 0, 0, L.d, 0, 0)
  c.clearRect(0, 0, L.W, L.H)

  const pal = L.isDark ? NIGHT_PAL : DAY_PAL

  // 1. Seamless bokashi washi / sumi-indigo sky
  const sky = c.createLinearGradient(0, 0, 0, L.wallY + 24)
  sky.addColorStop(0, pal.skyTop)
  sky.addColorStop(0.58, pal.skyMid)
  sky.addColorStop(1, pal.skyHor)
  c.fillStyle = sky
  c.fillRect(0, 0, L.W, L.wallY + 28)

  // Clean pale gravel floor base behind the opening ink reveal
  c.fillStyle = pal.sandFar
  c.fillRect(0, L.wallY, L.W, L.H - L.wallY)

  // Quiet zenith stars in Dark mode
  if (L.isDark) {
    const count = L.narrow ? 22 : 42
    for (let i = 0; i < count; i++) {
      const sx = det(i * 19 + 7) * L.W
      const sy = det(i * 43 + 13) * L.hz * 0.72
      if (Math.hypot(sx - L.orbX, sy - L.orbY) < L.orbR * 2.5) continue
      const fade = (1 - sy / (L.hz * 0.78)) * (0.16 + det(i * 61) * 0.42)
      const sr = 0.45 + Math.pow(det(i * 29), 2) * 0.88
      c.fillStyle = shRgba('#f6edd6', fade)
      c.beginPath()
      c.arc(sx, sy, sr, 0, Math.PI * 2)
      c.fill()
    }
  }

  // 2. Pure paper-pressed celestial sun / full moon
  const haloR = L.orbR * (L.isDark ? 4.0 : 3.2)
  const halo = c.createRadialGradient(L.orbX, L.orbY, L.orbR * 0.35, L.orbX, L.orbY, haloR)
  halo.addColorStop(0, shRgba(pal.orbGlow, L.isDark ? 0.32 : 0.18))
  halo.addColorStop(0.45, shRgba(pal.orbGlow, L.isDark ? 0.10 : 0.06))
  halo.addColorStop(1, shRgba(pal.orbGlow, 0))
  c.fillStyle = halo
  c.beginPath()
  c.arc(L.orbX, L.orbY, haloR, 0, Math.PI * 2)
  c.fill()

  const orbG = c.createRadialGradient(L.orbX, L.orbY, 0, L.orbX, L.orbY, L.orbR)
  orbG.addColorStop(0, pal.orbCore)
  orbG.addColorStop(0.86, pal.orbEdge)
  orbG.addColorStop(1, shRgba(pal.orbEdge, L.isDark ? 0.9 : 0.84))
  c.fillStyle = orbG
  c.beginPath()
  c.arc(L.orbX, L.orbY, L.orbR, 0, Math.PI * 2)
  c.fill()

  // 3. Distant Shakkei sumi-e hills dissolving cleanly into morning / moonlit mist (kept below the pure celestial orb!)
  drawShakkeiRidge(
    c, L.W, L.hz + 8, L.H * (L.narrow ? 0.095 : 0.125),
    pal.mtFar, pal.mist, 211,
    [
      { pos: 0.42, amp: 0.50, width: 4.0 },
      { pos: 0.72, amp: 0.64, width: 4.3 },
      { pos: 0.93, amp: 0.78, width: 4.8 },
    ],
  )
  drawShakkeiRidge(
    c, L.W, L.hz + 10, L.H * (L.narrow ? 0.062 : 0.082),
    pal.mtMid, pal.mist, 349,
    [
      { pos: 0.58, amp: 0.52, width: 4.8 },
      { pos: 0.85, amp: 0.68, width: 4.5 },
    ],
  )

  // Soft horizontal mist cushion uniting Shakkei hills with the garden wall
  const vMist = c.createLinearGradient(0, L.hz - L.H * 0.045, 0, L.wallY + 8)
  vMist.addColorStop(0, shRgba(pal.mist, 0))
  vMist.addColorStop(0.6, shRgba(pal.mist, L.isDark ? 0.36 : 0.58))
  vMist.addColorStop(1, shRgba(pal.mist, 0))
  c.fillStyle = vMist
  c.fillRect(0, L.hz - L.H * 0.045, L.W, L.wallY - L.hz + L.H * 0.06)

  drawWashiGrain(c, L.W, L.H, L.isDark, 0.5)
}

/** Hero Karesansui garden layer: Ryōan-ji wall, perspective-raked gravel sea, Iwakura stone islands & Tōrō lantern. */
export function paintIntroGarden(canvas: HTMLCanvasElement, L: IntroLayout) {
  canvas.width = Math.round(L.W * L.d)
  canvas.height = Math.round(L.H * L.d)
  const c = canvas.getContext('2d')!
  c.setTransform(L.d, 0, 0, L.d, 0, 0)
  c.clearRect(0, 0, L.W, L.H)

  const pal = L.isDark ? NIGHT_PAL : DAY_PAL
  const wallH = Math.max(18, L.H * (L.narrow ? 0.032 : 0.036))

  // 1. Soft temple garden foliage canopies peeking above the low Ryōan-ji wall
  drawGardenCanopyBehindWall(c, L.W, L.wallY - wallH, L.H, L.narrow, pal)

  // 2. Vast unified perspective-raked Karesansui Shirakawa white-granite gravel sea
  const sandH = L.H - L.sandTop
  const sandG = c.createLinearGradient(0, L.sandTop, 0, L.H)
  sandG.addColorStop(0, pal.sandFar)
  sandG.addColorStop(0.42, pal.sandMid)
  sandG.addColorStop(1, pal.sandNear)
  c.fillStyle = sandG
  c.fillRect(0, L.sandTop, L.W, sandH + 2)

  // Perspective-foreshortened hand-raked samon wave lines (tighter & softer near wall, wider & crisper in foreground!)
  c.save()
  c.beginPath()
  c.rect(0, L.sandTop, L.W, sandH + 2)
  c.clip()

  const lineCount = L.narrow ? 44 : 52
  for (let i = 1; i <= lineCount; i++) {
    const t = i / lineCount
    // Perspective foreshortening curve: pow(t, 1.48) compresses distant rows naturally
    const y0 = L.sandTop + Math.pow(t, 1.48) * sandH
    const amp = (0.7 + t * 2.2) * (L.narrow ? 0.72 : 1)
    const grooveAlpha = 0.25 + t * 0.75

    const trace = (dy: number) => {
      c.beginPath()
      for (let s = 0; s <= 56; s++) {
        const x = (L.W * s) / 56
        const wave = Math.sin((x / L.W) * Math.PI * 2.8 + i * 0.11) * amp
        const y = y0 + dy + wave
        if (s === 0) c.moveTo(x, y)
        else c.lineTo(x, y)
      }
      c.stroke()
    }

    c.globalAlpha = grooveAlpha
    c.strokeStyle = pal.sandGroove
    c.lineWidth = 0.55 + t * 0.7
    trace(0)
    c.strokeStyle = pal.sandRidge
    c.lineWidth = 0.45 + t * 0.35
    trace(-1.0 - t * 0.6)
  }
  c.globalAlpha = 1

  // Subtle fine Shirakawa granite mineral micro-speckle across the gravel sea
  const grains = L.narrow ? 180 : 320
  for (let g = 0; g < grains; g++) {
    const gx = det(g * 43 + 7) * L.W
    const gy = L.sandTop + Math.pow(det(g * 67 + 19), 0.85) * sandH
    c.fillStyle = g % 3 === 0
      ? shRgba(pal.stoneHi, L.isDark ? 0.12 : 0.14)
      : shRgba(pal.stoneLo, L.isDark ? 0.18 : 0.08)
    c.fillRect(gx, gy, 1.1, 1.1)
  }

  // 3. Concentric perspective Karesansui sand eddies parting gracefully around BOTH stone islands
  const islRx = 84 * L.islandS
  const islRy = 23 * L.islandS
  const islCy = L.islandY + 5 * L.islandS
  drawConcentricEddies(c, L.islandX, islCy, islRx, islRy, 7, 10.5, 3.8, pal.sandMid, pal)

  const subRx = 44 * L.subS
  const subRy = 13 * L.subS
  const subCy = L.subY + 4 * L.subS
  drawConcentricEddies(c, L.subX, subCy, subRx, subRy, 4, 8.8, 3.1, pal.sandNear, pal)

  // Quiet eddy grounding the lantern & companion stone shoulder near the right wall
  drawConcentricEddies(c, L.lanternX + 6 * L.lanternS, L.lanternY + 2, 34 * L.lanternS, 9.5 * L.lanternS, 3, 7.5, 2.5, pal.sandFar, pal)

  // Soft horizon atmospheric wash seamlessly dissolving the far gravel into mist
  const topFade = c.createLinearGradient(0, L.sandTop, 0, L.sandTop + sandH * 0.14)
  topFade.addColorStop(0, shRgba(pal.mist, L.isDark ? 0.28 : 0.34))
  topFade.addColorStop(1, shRgba(pal.mist, 0))
  c.fillStyle = topFade
  c.fillRect(0, L.sandTop, L.W, sandH * 0.14)
  c.restore()

  // 4. Low Ryōan-ji weathered earthen wall along the far garden boundary
  drawRyuanjiWall(c, L, pal)

  // 5. Mossy corner shoulder + companion basalt stone + carved granite Tōrō lantern grounded near the right wall
  drawMossIsland(c, L.lanternX + 6 * L.lanternS, L.lanternY + 2, 34 * L.lanternS, 9.5 * L.lanternS, pal, 311)
  drawBasaltStone(c, L.lanternX + 24 * L.lanternS, L.lanternY + 4 * L.lanternS, 28 * L.lanternS, 15 * L.lanternS, pal, 67, true)
  drawGardenToro(c, L.lanternX, L.lanternY, L.lanternS, pal)

  // 6. Primary Hero Iwakura: Sanzon-seki (Three-Stone Basalt Triad) on velvety sugi-goke moss mound
  drawMossIsland(c, L.islandX, islCy, islRx, islRy, pal, 101)
  drawBasaltStone(c, L.islandX - 44 * L.islandS, L.islandY + 1 * L.islandS, 56 * L.islandS, 42 * L.islandS, pal, 31, true)
  drawBasaltStone(c, L.islandX + 6 * L.islandS, L.islandY + 5 * L.islandS, 72 * L.islandS, 76 * L.islandS, pal, 17, true)
  drawBasaltStone(c, L.islandX + 56 * L.islandS, L.islandY + 9 * L.islandS, 46 * L.islandS, 25 * L.islandS, pal, 59, true)

  // 7. Secondary Companion Pair (Fukinsei asymmetric foreground balance)
  drawMossIsland(c, L.subX, subCy, subRx, subRy, pal, 223)
  drawBasaltStone(c, L.subX - 12 * L.subS, L.subY + 2 * L.subS, 42 * L.subS, 24 * L.subS, pal, 83, true)
  drawBasaltStone(c, L.subX + 20 * L.subS, L.subY + 5 * L.subS, 28 * L.subS, 14 * L.subS, pal, 97, true)

  // 8. Whisper-soft left editorial clarity veil (invisible blend keeping AI Zen typography ultra-crisp)
  if (!L.narrow) {
    const veil = c.createLinearGradient(0, 0, L.W * 0.44, 0)
    const c0 = L.isDark ? '#060d18' : '#f6f1e6'
    veil.addColorStop(0, shRgba(c0, L.isDark ? 0.62 : 0.66))
    veil.addColorStop(0.55, shRgba(c0, L.isDark ? 0.30 : 0.32))
    veil.addColorStop(1, shRgba(c0, 0))
    c.fillStyle = veil
    c.fillRect(0, 0, L.W * 0.44, L.H)
  } else {
    const mveil = c.createLinearGradient(0, 0, 0, L.H * 0.46)
    const c0 = L.isDark ? '#060d18' : '#f6f1e6'
    mveil.addColorStop(0, shRgba(c0, 0.42))
    mveil.addColorStop(0.75, shRgba(c0, 0.16))
    mveil.addColorStop(1, shRgba(c0, 0))
    c.fillStyle = mveil
    c.fillRect(0, 0, L.W, L.H * 0.46)
  }

  // 9. Graceful calligraphic upper-right Momiji / Kuromatsu framing bough
  drawZenCornerBranch(c, L.W, L.H, L.narrow, pal)

  // 10. Authentic organic washi fiber grain (zero scanlines)
  drawWashiGrain(c, L.W, L.H, L.isDark, 0.56)
}

/** Quiet per-frame live accents: lantern candle breath, sparse fireflies / slow-drifting maple leaves. */
export function paintIntroLiveAccents(
  c: CanvasRenderingContext2D,
  L: IntroLayout,
  now: number,
  dt: number,
  motes: IntroMote[],
  high: boolean,
) {
  const pal = L.isDark ? NIGHT_PAL : DAY_PAL

  // 1. Quiet candle breath pulsing inside the granite garden Tōrō lantern (Night)
  if (L.isDark) {
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.0021) * Math.cos(now * 0.0014)
    const lx = L.lanternX
    const ly = L.lanternY - 48 * L.lanternS
    const glowR = 54 * L.lanternS * (0.94 + pulse * 0.14)
    const lg = c.createRadialGradient(lx, ly, 2, lx, ly, glowR)
    lg.addColorStop(0, shRgba(pal.lanternGold, 0.28 + pulse * 0.1))
    lg.addColorStop(0.5, shRgba(pal.lanternAmber, 0.08))
    lg.addColorStop(1, shRgba(pal.lanternAmber, 0))
    c.fillStyle = lg
    c.beginPath()
    c.arc(lx, ly, glowR, 0, Math.PI * 2)
    c.fill()
  }

  // 2. Sparse meditative fireflies (Night) / occasional slow-drifting maple leaves (Day)
  if (!high && L.isDark) return
  for (let i = 0; i < motes.length; i++) {
    const m = motes[i]
    if (L.isDark) {
      m.y -= (m.vy * 0.48 * dt) / L.H
      if (m.y < -0.02) m.y = 1.02
      const mx = m.x * L.W + Math.sin(now / 2700 + m.ph) * 14
      const my = m.y * L.H
      const glow = 0.35 + 0.65 * Math.sin(now / 1500 + m.ph)
      c.fillStyle = m.warm ? pal.lanternGold : '#bdd6ec'
      c.globalAlpha = m.warm ? 0.18 + glow * 0.42 : 0.08 + glow * 0.16
      c.beginPath()
      c.arc(mx, my, m.warm ? m.r * 1.1 : m.r * 0.78, 0, Math.PI * 2)
      c.fill()
    } else if (m.warm) {
      m.y += (m.vy * 1.1 * dt) / L.H
      m.x -= ((Math.abs(m.vx) * 0.65 + 4.2) * dt) / L.W
      m.rot += m.vrot * dt
      if (m.y > 1.04 || m.x < -0.04) {
        m.y = -0.02 - det(i * 17 + now * 0.0001) * 0.12
        m.x = 0.56 + det(i * 31 + 7) * 0.48
      }
      const px = m.x * L.W + Math.sin(now / 2100 + m.ph) * 12
      const py = m.y * L.H
      drawFallingLeaf(c, px, py, 3.2 + m.r * 1.1, m.rot, pal.vermilion, 0.44)
    }
  }
  c.globalAlpha = 1
}

/** Check whether a pointer coordinate (x, y) falls on the interactive Karesansui sand plane. */
export function isInIntroSand(L: IntroLayout, _x: number, y: number): boolean {
  return y >= L.sandTop
}
