import { h } from '../core/dom'
import { onPrefs, prefs } from '../core/prefs'
import './garden-scenery.css'

type Context = CanvasRenderingContext2D
type Colors = {
  skyTop: string; skyMid: string; skyHor: string; mist: string
  distant: string; hill: string; shade: string; ground: string; grove: string
  stroke: string; roof: string; wood: string; wall: string; water: string; waterDeep: string
  gleam: string; leaf: string; leafHi: string; petal: string
}

// Restrained Shibui Zen palettes (Kanso · Yūgen · Ma):
// Day = unbleached Kyoto washi morning mist, sage-ink ridges, Shirakawa white gravel, muted cinnabar lacquer
// Moon = silvery-indigo washi & midnight ai-iro moonlight, warm hushed amber candlelight
const day: Colors = {
  skyTop: '#f2ecde', skyMid: '#ebe1cc', skyHor: '#e4d5ba', mist: '#f0e7d5',
  distant: '#a9b6ae', hill: '#7a9087', shade: '#4d645c', ground: '#e7decb', grove: '#2c423a',
  stroke: '#24302c', roof: '#2a373d', wood: '#7b5239', wall: '#f6ebd5',
  water: '#7a9aa2', waterDeep: '#51737d', gleam: '#f5d48a', leaf: '#486355', leafHi: '#718c7b', petal: '#b24735',
}
const darkDay: Colors = {
  skyTop: '#08111a', skyMid: '#101f2d', skyHor: '#1b3040', mist: '#162836',
  distant: '#213543', hill: '#172834', shade: '#0f1d27', ground: '#13202a', grove: '#0c1c1e',
  stroke: '#070f16', roof: '#0e1923', wood: '#6d4b37', wall: '#d0b286',
  water: '#132938', waterDeep: '#091724', gleam: '#f2cf8c', leaf: '#26433c', leafHi: '#4e7366', petal: '#bf503c',
}
const moon: Colors = {
  skyTop: '#d5dfe9', skyMid: '#e3eaf2', skyHor: '#ecebe4', mist: '#e5ecf3',
  distant: '#97abc0', hill: '#6d849d', shade: '#485f78', ground: '#d5dce3', grove: '#2a4056',
  stroke: '#1f2f42', roof: '#213147', wood: '#665359', wall: '#ede2d0',
  water: '#6a8aa7', waterDeep: '#476683', gleam: '#f6e4b4', leaf: '#446370', leafHi: '#708f99', petal: '#ad4f44',
}
const darkMoon: Colors = {
  skyTop: '#060e1c', skyMid: '#0d1c36', skyHor: '#172e50', mist: '#132744',
  distant: '#1c3354', hill: '#122442', shade: '#0b1830', ground: '#101e33', grove: '#091729',
  stroke: '#040a14', roof: '#081224', wood: '#735449', wall: '#d1b389',
  water: '#0d223e', waterDeep: '#061327', gleam: '#f7e1a5', leaf: '#1d404d', leafHi: '#3d6b75', petal: '#bd5244',
}

// Dawn (Part 3) = akebono: lilac sky blushing to a peach horizon, lilac ridges, a low peach sun; dark = the plum blue hour
const dawnLight: Colors = {
  skyTop: '#d9cfe2', skyMid: '#efd9d8', skyHor: '#f6cdb4', mist: '#f3e2dc',
  distant: '#b9a9c0', hill: '#8f7f99', shade: '#5f5470', ground: '#eadbd3', grove: '#3a3346',
  stroke: '#2c2230', roof: '#33283a', wood: '#7d5243', wall: '#f7eadf',
  water: '#a59cbb', waterDeep: '#7a6f93', gleam: '#f6b98a', leaf: '#5e6d58', leafHi: '#879479', petal: '#c4584a',
}
const darkDawn: Colors = {
  skyTop: '#110c1c', skyMid: '#2a1c35', skyHor: '#5a3546', mist: '#2a1d33',
  distant: '#2d2340', hill: '#211a31', shade: '#171225', ground: '#1a1424', grove: '#120e1c',
  stroke: '#08050d', roof: '#120d1b', wood: '#6e4a3d', wall: '#d6b391',
  water: '#1a1428', waterDeep: '#0d0a18', gleam: '#f2a273', leaf: '#2c3a35', leafHi: '#4e6156', petal: '#c9584a',
}

// Each clearing has a distinct horizon, shoreline, and quiet architectural/natural landmark.
const clearings = [
  { motif: 'gate', bend: .56, water: .75, hill: .26, seed: 11 },
  { motif: 'pagoda', bend: .68, water: .37, hill: .42, seed: 16 },
  { motif: 'workshop', bend: .72, water: .82, hill: .5, seed: 52 },
  { motif: 'bamboo', bend: .63, water: .55, hill: .32, seed: 19 },
  { motif: 'bridge', bend: .67, water: .68, hill: .33, seed: 10 },
  { motif: 'terrace', bend: .75, water: .42, hill: .51, seed: 83 },
  { motif: 'observatory', bend: .74, water: .3, hill: .64, seed: 24 },
  { motif: 'cave', bend: .72, water: .8, hill: .57, seed: 77 },
  { motif: 'islet', bend: .72, water: .29, hill: .38, seed: 35 },
  { motif: 'mill', bend: .69, water: .72, hill: .58, seed: 61 },
  { motif: 'pavilion', bend: .66, water: .5, hill: .45, seed: 96 },
  { motif: 'atelier', bend: .72, water: .32, hill: .5, seed: 59 },
  { motif: 'summit', bend: .61, water: .66, hill: .46, seed: 82 },
  { motif: 'gate', bend: .62, water: .7, hill: .3, seed: 42 },
] as const
const dryClearings = new Set([1, 2, 4, 6, 7, 11, 13])

const rnd = (seed: number) => {
  const value = Math.sin(seed * 12.9898 + 7.27) * 43758.5453
  return value - Math.floor(value)
}

function rgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha.toFixed(3)})`
}

function fill(g: Context, path: string, color: string, alpha = 1) {
  const previous = g.globalAlpha
  g.globalAlpha = previous * alpha
  g.fillStyle = color
  g.fill(new Path2D(path))
  g.globalAlpha = previous
}

function line(g: Context, path: string, color: string, width = 1, alpha = 1) {
  const previous = g.globalAlpha
  g.globalAlpha = previous * alpha
  g.strokeStyle = color
  g.lineWidth = width
  g.stroke(new Path2D(path))
  g.globalAlpha = previous
}

function oval(g: Context, x: number, y: number, rx: number, ry: number, color: string, opacity = 1, angle = 0) {
  const previous = g.globalAlpha
  g.globalAlpha = previous * opacity
  g.beginPath()
  g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  g.fillStyle = color
  g.fill()
  g.globalAlpha = previous
}

/** Atmospheric sumi-e mountain ridge dissolving smoothly into valley mist (no hard cutout edges). */
function ridge(g: Context, w: number, y: number, height: number, peak: number, seed: number, color: string, mist: string) {
  const samples = Array.from({ length: 33 }, (_, i) => {
    const x = i / 32
    const backbone =
      Math.exp(-Math.pow((x - peak) * 3.5, 2)) * 0.88 +
      Math.exp(-Math.pow((x - (peak - 0.36)) * 4.8, 2)) * 0.44 +
      Math.exp(-Math.pow((x - (peak + 0.35)) * 5.1, 2)) * 0.35
    const edge = 0.055 * Math.sin(i * 0.6 + seed) + 0.03 * Math.cos(i * 1.25 + seed * 2)
    return [x * w, y - height * (backbone + edge)]
  })
  const path = samples.reduce((d, p, i) => {
    if (!i) return `M0 ${p[1]}`
    const [x, y0] = samples[i - 1]
    return d + `Q${x} ${y0} ${(x + p[0]) / 2} ${(y0 + p[1]) / 2}`
  }, '')
  const gradient = g.createLinearGradient(0, y - height, 0, y + height * 0.25)
  gradient.addColorStop(0, rgba(color, 0.86))
  gradient.addColorStop(0.56, rgba(color, 0.52))
  gradient.addColorStop(0.86, rgba(mist, 0.18))
  gradient.addColorStop(1, rgba(mist, 0))
  const silhouette = new Path2D(path + `L${w} ${samples.at(-1)![1]} V${y + height * 0.4} H0Z`)
  g.fillStyle = gradient
  g.fill(silhouette)
}

/** Soft misty ink-wash wooded grove cluster on distant mountain shoulders (replaces uniform vertical spikes). */
function distantShorinzu(g: Context, x: number, baseY: number, h: number, c: Colors, seed: number, alpha: number) {
  g.save()
  g.globalAlpha *= alpha
  // Organic undulating cluster of overlapping soft ink-wash pine crowns melting smoothly into valley fog
  const crowns = 5
  for (let i = 0; i < crowns; i++) {
    const u = i / (crowns - 1) - 0.5
    const cx = x + u * h * 1.45 + (rnd(seed + i * 19) - 0.5) * h * 0.28
    const ch = h * (0.62 + Math.cos(u * Math.PI * 1.1) * 0.42 + rnd(seed + i * 31) * 0.22)
    const cw = ch * (0.34 + rnd(seed + i * 13) * 0.16)
    const cy = baseY - ch * 0.55

    const cg = g.createRadialGradient(cx, cy - ch * 0.1, cw * 0.08, cx, cy, Math.max(cw, ch * 0.6))
    cg.addColorStop(0, rgba(c.grove, 0.78))
    cg.addColorStop(0.55, rgba(c.shade, 0.4))
    cg.addColorStop(1, rgba(c.mist, 0))
    g.fillStyle = cg
    g.beginPath()
    g.ellipse(cx, cy, cw * 1.1, ch * 0.62, 0, 0, Math.PI * 2)
    g.fill()
  }
  g.restore()
}

/**
 * Painterly Sumi-e / Nihonga Kuromatsu pine foliage cloud:
 * Feathered layered ink wash + delicate radiating fine pine needles (ZERO black turtle-shell outlines or umbrella spokes!).
 */
function sumiPineTuft(g: Context, cx: number, cy: number, rx: number, ry: number, c: Colors, seed: number) {
  g.save()
  g.translate(cx, cy)

  // Soft ink-wash foliage base (no dark hard outline!)
  const baseG = g.createRadialGradient(0, -ry * 0.1, rx * 0.08, 0, 0, rx * 1.05)
  baseG.addColorStop(0, rgba(c.grove, 0.88))
  baseG.addColorStop(0.62, rgba(c.leaf, 0.62))
  baseG.addColorStop(1, rgba(c.leaf, 0))
  g.fillStyle = baseG
  g.beginPath()
  g.ellipse(0, 0, rx * 1.08, ry * 1.05, 0, 0, Math.PI * 2)
  g.fill()

  // Layered organic sub-puffs for natural sumi-e volume
  const puffs = 4
  for (let i = 0; i < puffs; i++) {
    const u = (i / (puffs - 1)) - 0.5
    const px = u * rx * 1.16 + (rnd(seed + i * 19) - 0.5) * 4
    const py = -ry * (0.14 + (1 - Math.abs(u) * 1.6) * 0.28)
    const prx = rx * (0.36 + (1 - Math.abs(u)) * 0.12)
    const pry = ry * (0.58 + (1 - Math.abs(u)) * 0.14)
    const pg = g.createRadialGradient(px, py - pry * 0.2, 1, px, py, prx)
    pg.addColorStop(0, rgba(c.leaf, 0.78))
    pg.addColorStop(0.6, rgba(c.grove, 0.45))
    pg.addColorStop(1, rgba(c.grove, 0))
    g.fillStyle = pg
    g.beginPath()
    g.ellipse(px, py, prx, pry, 0, 0, Math.PI * 2)
    g.fill()
  }

  // Fine organic radiating pine-needle clusters hugging the soft crown silhouette
  const clusters = Math.max(5, Math.round(rx / 10))
  g.lineCap = 'round'
  for (let i = 0; i < clusters; i++) {
    const u = clusters === 1 ? 0 : (i / (clusters - 1)) - 0.5
    const nx = u * rx * 1.28 + (rnd(seed + i * 29) - 0.5) * 4
    const ny = -ry * (0.04 + Math.cos(u * Math.PI) * 0.34)
    const nRad = Math.max(5.5, ry * (0.62 + Math.cos(u * Math.PI) * 0.22))
    const needles = 9
    for (let k = 0; k < needles; k++) {
      const f = k / (needles - 1) - 0.5
      const ang = -Math.PI * 0.5 + u * 0.45 + f * 1.85 + (rnd(seed + i * 41 + k * 7) - 0.5) * 0.14
      const len = nRad * (0.68 + rnd(seed + i * 13 + k * 17) * 0.44)
      g.strokeStyle = k % 4 === 0
        ? rgba(c.leafHi, 0.56)
        : k % 2 === 0
          ? rgba(c.leaf, 0.74)
          : rgba(c.grove, 0.78)
      g.lineWidth = k % 4 === 0 ? 0.65 : 0.88
      g.beginPath()
      g.moveTo(nx, ny + 1)
      g.lineTo(nx + Math.cos(ang) * len, ny + Math.sin(ang) * len)
      g.stroke()
    }
  }
  g.restore()
}

/** Graceful calligraphic Kyoto Kuromatsu pine (organic tapering sumi trunk + painterly needle clouds). */
function pine(g: Context, x: number, y: number, scale: number, c: Colors, seed: number, opacity = 1) {
  g.save()
  g.translate(x, y)
  g.scale(scale, Math.abs(scale))
  g.globalAlpha *= opacity

  // Tapered sinuous sumi-e trunk & cantilevered limbs
  fill(g, 'M-9 8Q2-22 3-48Q-6-68-36-84Q-12-78 8-61Q12-92 64-120Q34-97 23-74Q15-38 19-2L2 9Z', c.roof, 0.92)
  fill(g, 'M-3 6Q7-24 7-48Q0-64-20-76Q-4-70 11-56Q16-82 48-107Q26-86 18-69Q12-38 14-1Z', c.wood, 0.4)
  line(g, 'M4 3Q11-28 9-60M14-62Q28-92 66-105', c.gleam, 0.7, 0.22)

  // Poised asymmetrical layered pine needle tufts
  const tufts: [number, number, number, number][] = [
    [-36, -84, 34, 13],
    [-8, -70, 26, 11],
    [22, -98, 36, 14],
    [56, -116, 32, 13],
    [74, -102, 34, 13],
    [38, -82, 26, 11],
  ]
  tufts.forEach(([bx, by, rx, ry], i) => {
    sumiPineTuft(g, bx, by, rx, ry, c, seed + i * 53)
  })
  g.restore()
}

/** Delicate Arashiyama misty bamboo cluster. */
function reeds(g: Context, x: number, y: number, scale: number, c: Colors, seed: number, bamboo = false) {
  g.save()
  g.translate(x, y)
  g.scale(scale, Math.abs(scale))
  const count = bamboo ? 7 : 9
  for (let i = 0; i < count; i++) {
    const base = (rnd(seed + i) - .5) * 58
    const end = base + (rnd(seed - i * 7) - .5) * 44
    const height = (bamboo ? 86 : 30) + rnd(seed + i * 13) * (bamboo ? 96 : 36)
    line(g, `M${base} 0Q${base - 1} ${-height * .65} ${end} ${-height}`, i % 3 ? c.grove : c.leaf, bamboo ? 1.5 : .85, .52)
    for (let j = 2; j < 5; j++) {
      const xx = base + (end - base) * Math.pow(j / 5, 1.8)
      const yy = -height * j / 5
      const sign = (i + j) % 2 ? -1 : 1
      fill(g, `M${xx} ${yy}q${sign * 8} -11 ${sign * (bamboo ? 24 : 16)} -7q${sign * -12} -1 ${sign * (bamboo ? -24 : -16)} 7z`, c.leaf, .54)
    }
  }
  g.restore()
}

/** Quiet carved granite stone lantern (Tōrō) with subtle breathing warmth. */
function lantern(g: Context, x: number, y: number, c: Colors, lit: boolean, scale = 1) {
  g.save()
  g.translate(x, y)
  g.scale(scale, scale)
  if (lit) {
    const light = g.createRadialGradient(0, -26, 1, 0, -26, 36)
    light.addColorStop(0, rgba(c.gleam, 0.44))
    light.addColorStop(0.4, rgba(c.gleam, 0.14))
    light.addColorStop(1, rgba(c.gleam, 0))
    g.fillStyle = light
    g.fillRect(-38, -64, 76, 76)
  }
  oval(g, 0, 1.5, 14, 3.2, c.roof, .26)
  fill(g, 'M-6.5 0L-4.5-4.5H-1.8V-17.5H1.8V-4.5H4.5L6.5 0ZM-9-16L-6.5-20.5V-30H6.5V-20.5L9-16ZM-12.5-30Q-4-32.5 0-39.5Q4-32.5 12.5-30Z', c.roof, .92)
  fill(g, 'M-3.5-28.5H3.5V-21H-3.5Z', c.gleam, lit ? .95 : .68)
  line(g, 'M0-28.5V-21M-3.5-24.8H3.5', c.wood, .65, .72)
  g.restore()
}

/** Refined low-slung Kyoto timber hall / tea pavilion with soft shōji warmth. */
function shrine(g: Context, c: Colors, span: number, open = false, high = false) {
  g.save()
  g.scale(span, span)
  oval(g, 0, 2, 146, 12, c.shade, .32)
  if (open) {
    const spill = g.createRadialGradient(0, -16, 10, 0, -8, 124)
    spill.addColorStop(0, rgba(c.gleam, 0.28))
    spill.addColorStop(0.55, rgba(c.gleam, 0.09))
    spill.addColorStop(1, rgba(c.gleam, 0))
    g.fillStyle = spill
    g.fillRect(-130, -72, 260, 88)
  }
  fill(g, 'M-98-52H98V-6H-98Z', c.wall, open ? .42 : .84)
  fill(g, 'M-114-8H114L128 1H-130Z', c.wood, .92)
  line(g, 'M-124-3H124', c.gleam, .75, open ? .32 : .16)
  fill(g, 'M-130 0H128L118 8H-120Z', c.roof, .72)
  for (let i = 0; i < 6; i++) {
    const x = -96 + i * 38.4
    if (i !== 5) {
      const litPane = i % 3 !== 0 || open
      if (litPane) {
        const paneGlow = g.createLinearGradient(0, -44, 0, -14)
        paneGlow.addColorStop(0, rgba(c.gleam, open ? 0.68 : 0.36))
        paneGlow.addColorStop(1, rgba(c.gleam, open ? 0.32 : 0.16))
        g.fillStyle = paneGlow
        g.fillRect(x + 5, -44, 28, 30)
      } else {
        fill(g, `M${x + 5} -44h28v30h-28z`, c.shade, .45)
      }
      line(g, `M${x + 14} -44V-14M${x + 24} -44V-14M${x + 5} -34h28M${x + 5} -24h28`, c.wood, .65, .56)
    }
    fill(g, `M${x - 2.4} -53h4.8v47h-4.8z`, c.wood, .92)
  }
  // Sweeping Kyoto dark-tile hipped roof
  fill(g, 'M-148-53Q-72-56-36-84Q0-78 36-84Q72-57 148-53Q110-44 70-47L-74-47Q-120-44-148-53Z', c.roof)
  fill(g, 'M-38-84Q0-79 38-84L34-80Q0-75-34-80Z', c.stroke, .55)
  line(g, 'M-144-53Q-102-55-68-66Q-54-70-36-84Q0-78 36-84Q70-58 144-53', c.gleam, .9, .32)
  for (let x = -112; x <= 112; x += 12) {
    const reach = Math.max(5, 22 - Math.abs(x) * .16)
    line(g, `M${x} -49l${-x * .14} ${-reach}`, c.stroke, .6, .34)
  }
  if (high) {
    fill(g, 'M-42-84H42V-112H-42Z', c.wall, .78)
    fill(g, 'M-31-106h22v18h-22zM9-106h22v18h-22z', c.gleam, open ? .58 : .3)
    line(g, 'M-20-106v18M20-106v18M-31-97h22M9-97h22', c.wood, .65, .56)
    line(g, 'M-41-84V-111M-17-83V-110M17-83V-110M41-84V-111', c.wood, 3.0)
    fill(g, 'M-82-110Q-40-119-12-144Q0-141 12-144Q44-116 82-109Q36-101 0-104Q-50-101-82-110Z', c.roof)
    line(g, 'M-80-110Q-40-119-12-144Q0-141 12-144Q44-116 80-109', c.gleam, .85, .32)
    line(g, 'M0-144V-165m-5 10h10', c.stroke, 1.15, .78)
  }
  g.restore()
}

/** Graceful slender Myōjin Torii in muted weathered shibui lacquer. */
function gate(g: Context, c: Colors, color: string) {
  oval(g, 0, 2, 66, 7.5, c.shade, .26)
  for (const sign of [-1, 1]) {
    g.save()
    g.scale(sign, 1)
    fill(g, 'M37-108L45-108L49 1Q44 4 38 1.5Z', color, .92)
    fill(g, 'M43-106L45.5-107L49.5 1L46 2.5Z', c.roof, .36)
    fill(g, 'M38-10Q44-8.5 49.5-11.5L51 1Q46.5 4 38 2Z', c.roof, .9)
    fill(g, 'M36 1.5Q44 3.5 52 0L55 3L52 5.5L36 6L33 4Z', c.shade, .85)
    g.restore()
  }
  fill(g, 'M-61-94Q0-89 61-93L59-86Q0-82-61-87ZM-73-118Q-2-108 73-118L69-110Q0-100-69-110Z', color, .94)
  fill(g, 'M-77-123Q-4-112 77-123L74-116Q0-106-74-116Z', c.roof, .94)
  line(g, 'M-73-121Q-4-111 73-121M-58-92Q0-87 58-91', c.wall, .85, .56)
  fill(g, 'M-8-108L8-108L7-92L-7-92Z', c.roof, .92)
  line(g, 'M-5-105H5V-95H-5Z', c.gleam, .7, .48)
  // Quiet braided shimenawa rope + 3 delicate folded paper shide
  line(g, 'M-39-83Q0-67 39-83', c.wood, 1.8, .82)
  for (const x of [-20, 0, 20]) {
    const y = -75 - 7 * (x / 40) ** 2
    fill(g, `M${x} ${y}l3.5 1.8-1.8 3.5 2.5 1.8-4.2 4.5 .8-4.4-2.4-.9Z`, c.wall, .86)
  }
}

/** Sculpted Kyoto volcanic basalt Zen stone (Kurama-ishi) with faceted planes & organic moss cushion. */
function stone(g: Context, x: number, y: number, scale: number, c: Colors, seed: number) {
  g.save()
  g.translate(x, y)
  g.scale(scale, scale)
  oval(g, 2, 2, 30, 7, c.roof, .22)
  const side = rnd(seed) > .48 ? -1 : 1
  g.scale(side, 1)

  const body = new Path2D('M-30 2L-27-11L-14-23L-3-26L12-19L24-11L28 1Q0 4-30 2Z')
  const bg = g.createLinearGradient(-20, -26, 22, 4)
  bg.addColorStop(0, c.hill)
  bg.addColorStop(0.55, c.shade)
  bg.addColorStop(1, c.roof)
  g.fillStyle = bg
  g.fill(body)

  g.save()
  g.clip(body)
  // Shadowed right geological plane
  fill(g, 'M-3-26L3-12L-2 5H32V-26Z', c.roof, .52)
  // Upper-left sunlit mineral facet
  fill(g, 'M-3-26L-14-23L-27-11L-6-13Z', c.gleam, .14)
  // Subtle organic moss cushion hugging lower left shoulder
  const mg = g.createRadialGradient(-12, -2, 1, -12, -2, 18)
  mg.addColorStop(0, rgba(c.leaf, 0.72))
  mg.addColorStop(0.65, rgba(c.grove, 0.36))
  mg.addColorStop(1, rgba(c.grove, 0))
  g.fillStyle = mg
  g.fillRect(-30, -18, 36, 22)
  g.restore()

  // Delicate upper ridge catchlight
  line(g, 'M-26-11L-14-23L-3-26L11-19', c.gleam, .75, .24)
  g.restore()
}

/** Organic hand-laid washi micro-grain tile (zero harsh noise or banding). */
let grainTile: HTMLCanvasElement | undefined
function paperGrain(g: Context, w: number, h: number, dark: boolean) {
  if (!grainTile) {
    grainTile = document.createElement('canvas')
    grainTile.width = grainTile.height = 192
    const ink = grainTile.getContext('2d')!
    const texture = ink.createImageData(192, 192)
    for (let i = 0; i < texture.data.length; i += 4) {
      const value = rnd(i * 29.6)
      texture.data[i] = texture.data[i + 1] = texture.data[i + 2] = value < .5 ? 14 : 246
      texture.data[i + 3] = 7.5 * Math.pow(2 * Math.abs(value - .5), 2)
    }
    ink.putImageData(texture, 0, 0)
  }
  const pigment = g.createPattern(grainTile, 'repeat')
  if (!pigment) return
  g.globalAlpha = dark ? .52 : .72
  g.fillStyle = pigment
  g.fillRect(0, 0, w, h)
  g.globalAlpha = 1
}

/** Draw razor-clean thin crescent moon using offscreen destination-out subtraction. */
function drawCleanCrescent(g: Context, cx: number, cy: number, r: number, color: string) {
  const pad = Math.ceil(r * 2.6)
  const off = document.createElement('canvas')
  off.width = off.height = pad
  const og = off.getContext('2d')!
  const mid = pad * 0.5
  og.translate(mid, mid)
  og.rotate(-0.38)
  og.fillStyle = color
  og.beginPath()
  og.arc(0, 0, r, 0, Math.PI * 2)
  og.fill()
  og.globalCompositeOperation = 'destination-out'
  og.beginPath()
  og.arc(-r * 0.44, -r * 0.14, r * 0.92, 0, Math.PI * 2)
  og.fill()
  g.save()
  g.globalAlpha = 0.88
  g.drawImage(off, cx - mid, cy - mid)
  g.restore()
}

/** Refined Kyoto Tenmondai (Zen Star-Gazing Observatory Pavilion — replaces chunky cartoon dome). */
function drawZenObservatory(g: Context, c: Colors) {
  // Low single-story Kyoto pavilion base
  shrine(g, c, .72, true)

  // Recessed octagonal timber collar drum
  fill(g, 'M-34-54H34V-64H-34Z', c.roof, .95)
  line(g, 'M-34-63H34', c.gleam, .75, .28)

  // Sleek patinated-bronze & indigo hemisphere cupola (refined architectural proportions)
  const domeG = g.createLinearGradient(-34, -108, 34, -64)
  domeG.addColorStop(0, c.hill)
  domeG.addColorStop(0.45, c.roof)
  domeG.addColorStop(1, c.stroke)
  g.fillStyle = domeG
  g.beginPath()
  g.moveTo(-36, -63)
  g.bezierCurveTo(-36, -110, 36, -110, 36, -63)
  g.closePath()
  g.fill()

  // Delicate architectural meridian ribs & subtle moonlit upper curve
  line(g, 'M-33-69C-28-102 4-106 24-96', c.gleam, 1.0, .36)
  line(g, 'M-15-64Q-13-96 2-101M10-64Q12-94 4-101', c.stroke, .85, .52)

  // Narrow recessed observatory slit with whisper-soft warm interior glow
  fill(g, 'M6-64Q11-88 22-96L28-91Q18-82 14-64Z', c.stroke, .85)
  fill(g, 'M8-65Q12-86 22-94L25-91Q16-82 12-65Z', c.gleam, .24)

  // Slender refined brass refractor telescope tube emerging delicately toward the sky
  line(g, 'M14-81L34-103', c.roof, 3.2, .95)
  line(g, 'M15-82L33-102', c.gleam, .95, .58)
  line(g, 'M32-105L37-100', c.wall, 1.8, .78)

  // Single quiet garden lantern balancing the left eaves
  lantern(g, -94, 10, c, true, .68)
}

function centerpiece(g: Context, motif: typeof clearings[number]['motif'], c: Colors, lit: boolean) {
  switch (motif) {
    case 'gate':
      oval(g, 0, 11, 54, 6.5, c.shade, .24)
      fill(g, 'M-32 9L-25 3H25L32 9Z', c.hill, .64)
      line(g, 'M-25 3H25', c.gleam, .75, .36)
      gate(g, c, lit ? '#b24b38' : '#b84834')
      pine(g, -88, 12, .62, c, 37, .82)
      lantern(g, 74, 12, c, lit, .84)
      break
    case 'pagoda':
      shrine(g, c, .82, lit, true)
      pine(g, -112, 10, .6, c, 41, .8)
      lantern(g, 110, 12, c, lit, .74)
      break
    case 'workshop': {
      g.save()
      g.globalAlpha *= lit ? .28 : .18
      oval(g, 0, 24, 122, 14, c.roof, .5)
      for (let i = 0; i < 5; i++) {
        const rx = -82 + i * 38
        const ref = g.createLinearGradient(0, 8, 0, 48)
        ref.addColorStop(0, rgba(c.gleam, 0.56))
        ref.addColorStop(1, rgba(c.gleam, 0))
        g.fillStyle = ref
        g.fillRect(rx, 8, 20, 40)
      }
      g.restore()
      line(g, 'M-126 12Q0 26 126 12M-88 22Q0 32 88 22', c.gleam, .85, .28)
      line(g, 'M-100 6v13M-50 8v14M0 8v14M50 8v14M100 6v13', c.wood, 2.2, .8)
      shrine(g, c, .9, true)
      for (let i = 0; i < 3; i++) lantern(g, (i - 1) * 48, -22, c, true, .48)
      break
    }
    case 'bamboo': {
      // Misty Arashiyama bamboo grove with multi-depth culms (no hard geometric sunbeam cone)
      g.save()
      g.globalAlpha *= .44
      reeds(g, -86, 6, .74, c, 121, true)
      reeds(g, 88, 8, .7, c, 213, true)
      g.restore()
      const stalks = [[-62, 128, -4], [-42, 152, 3], [-14, 162, -2], [16, 144, 5], [54, 148, -3], [72, 122, 4]]
      for (const [bx, bh, lean] of stalks) {
        line(g, `M${bx} 10Q${bx + lean * .5} ${-bh * .5} ${bx + lean} ${-bh}`, c.grove, 2.6, .68)
        line(g, `M${bx - .7} 10Q${bx + lean * .5 - .7} ${-bh * .5} ${bx + lean - .7} ${-bh}`, c.leafHi, .9, .45)
        for (let k = 1; k <= 5; k++) {
          const t = k / 6
          const nx = bx + lean * t
          const ny = 10 - bh * t
          line(g, `M${nx - 2.3} ${ny}H${nx + 2.3}`, c.gleam, .75, .44)
        }
      }
      reeds(g, -34, 10, 1.04, c, 289, true)
      reeds(g, 36, 10, .86, c, 44, true)
      oval(g, 34, 14, 24, 4.5, c.shade, .26)
      lantern(g, 34, 12, c, lit, 1.04)
      break
    }
    case 'bridge': {
      g.save()
      g.globalAlpha *= lit ? .26 : .18
      fill(g, 'M-124 11Q-28 70 116 9L108 3Q-22 55-112 5Z', c.roof, .72)
      line(g, 'M-120 18Q-28 80 116 16', c.wood, 1.6, .48)
      g.restore()
      line(g, 'M-150 14q45 5 90 2t110-3t90 3M-100 25q50 4 100 1t90-2', c.gleam, .85, .32)
      fill(g, 'M-148 14L-134 2L-112 8L-120 16Z', c.shade, .82)
      fill(g, 'M110 7L134 1L146 12L118 14Z', c.shade, .82)
      fill(g, 'M-140 10Q-32-80 132 4L118 13Q-20-61-118 14Z', c.wood, .94)
      fill(g, 'M-126 13Q-22-63 122 11L118 14Q-20-58-118 15Z', c.roof, .68)
      line(g, 'M-138 7Q-32-77 130 2', c.gleam, .95, .4)
      line(g, 'M-140-5Q-32-98 132-11M-137 2Q-32-89 132-4', c.roof, 2.2, .88)
      for (let i = 0; i <= 9; i++) {
        const t = i / 9
        const px = -138 + t * 270
        const arch = 4 * t * (1 - t)
        const py = 10 - arch * 46 - t * 6
        line(g, `M${px} ${py - 15}V${py + 2}`, c.roof, i === 0 || i === 9 ? 2.8 : 1.8, .88)
        if (i === 0 || i === 9) {
          fill(g, `M${px - 3.2} ${py - 15}Q${px} ${py - 23} ${px + 3.2} ${py - 15}Z`, c.petal, .9)
        }
      }
      lantern(g, -148, 14, c, lit, .68)
      break
    }
    case 'terrace': {
      fill(g, 'M-170 12Q-132-16-98-50Q-50-98 12-94Q66-92 114-54Q144-28 168 12Z', c.shade, .86)
      for (let i = 5; i >= 0; i--) {
        const level = -80 + i * 15
        const left = -(56 + i * 18 + (i % 2) * 7)
        const right = 62 + i * 17 - (i % 2) * 6
        const midX = (left + right) * .5 + (i % 2 ? -9 : 11)
        const lip = `M${left} ${level + 5}Q${midX} ${level - 16} ${right} ${level + 2}`
        fill(g, lip + `L${right + 6} ${level + 15}Q${midX} ${level - 3} ${left - 6} ${level + 16}Z`, i % 2 ? c.hill : c.leaf, .82)
        line(g, lip, c.gleam, .9, .38)
      }
      line(g, 'M-8-78Q-24-52 6-36Q32-22-14 12', c.water, 3.6, .66)
      line(g, 'M-8-78Q-24-52 6-36Q32-22-14 12', c.gleam, 1.0, .44)
      pine(g, 40, -88, .58, c, 89, .82)
      pine(g, -64, -52, -.4, c, 123, .72)
      lantern(g, 114, 12, c, lit, .64)
      break
    }
    case 'observatory':
      drawZenObservatory(g, c)
      break
    case 'cave': {
      const caveGlow = g.createRadialGradient(2, -16, 4, 2, -14, 72)
      caveGlow.addColorStop(0, rgba(c.gleam, 0.24))
      caveGlow.addColorStop(0.55, rgba(c.gleam, 0.08))
      caveGlow.addColorStop(1, rgba(c.gleam, 0))
      fill(g, 'M-138 12Q-120-20-104-46L-82-80Q-54-112-16-122Q28-132 72-104L104-64Q122-32 142 12Z', c.hill)
      fill(g, 'M-114 12L-90-42L-52-88Q-16-110 24-114Q-22-70-30 10Z', c.shade, .86)
      fill(g, 'M42-104Q80-80 102-42L130 12H60Q54-46 42-104Z', c.shade, .54)
      oval(g, -20, -114, 34, 6.5, c.leaf, .45, -.14)
      oval(g, 50, -92, 24, 5.5, c.leaf, .38, .22)
      fill(g, 'M-48 12Q-44-50-18-66Q6-82 30-62Q46-40 54 12Z', c.roof)
      g.fillStyle = caveGlow
      g.fillRect(-72, -84, 148, 102)
      line(g, 'M-44 10Q-40-46-16-62Q6-76 26-58Q42-37 49 10', c.gleam, .9, .28)
      oval(g, 0, 13, 38, 5, c.shade, .36)
      lantern(g, -56, 20, c, true, 1.04)
      lantern(g, 64, 19, c, true, .78)
      break
    }
    case 'islet': {
      g.save()
      g.globalAlpha *= .22
      oval(g, 0, 24, 114, 14, c.roof, .68)
      fill(g, 'M-42 16Q-20 42-10 62Q10 52 22 36Q-6 24-42 16Z', c.grove, .64)
      g.restore()
      line(g, 'M-132 8Q0 27 132 8', c.gleam, .85, .28)
      line(g, 'M-112 18Q0 32 112 18', c.gleam, .7, .18)
      fill(g, 'M-130 2Q-110-13-64-18Q0-24 66-16Q114-10 130 3Q94 19 0 20Q-94 19-130 2Z', c.shade, .88)
      fill(g, 'M-104-7Q-58-19 8-19Q72-17 102-5Q62 6-6 6Q-70 5-104-7Z', c.hill, .78)
      oval(g, -18, -12, 58, 6.5, c.leaf, .4, -.05)
      pine(g, -28, -11, .96, c, 164, .9)
      stone(g, 64, -7, .74, c, 2)
      lantern(g, 24, -4, c, true, .62)
      break
    }
    case 'mill': {
      shrine(g, c, .78, true)
      fill(g, 'M-156-62L-94-46L-94-39L-156-54Z', c.wood, .92)
      line(g, 'M-156-62L-94-46', c.gleam, 1.0, .4)
      line(g, 'M-140-50v44M-114-44v40', c.wood, 2.2, .82)
      line(g, 'M-94-42Q-86-35-86-15', c.gleam, 1.8, .6)
      line(g, 'M-92-40Q-84-29-83-10', c.water, 2.4, .58)
      g.save()
      g.translate(-88, -13)
      oval(g, 0, 36, 36, 5.5, c.shade, .32)
      g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.strokeStyle = c.wood; g.lineWidth = 3.8; g.stroke()
      g.beginPath(); g.arc(0, 0, 27, 0, Math.PI * 2); g.strokeStyle = c.stroke; g.lineWidth = 1.2; g.stroke()
      for (let i = 0; i < 12; i++) {
        g.rotate(Math.PI / 6)
        line(g, 'M0 0V-33', c.wood, 1.8, .88)
        fill(g, 'M-5-34h10v4.5h-10z', c.roof, .86)
      }
      oval(g, 0, 0, 6, 6, c.roof, .92)
      oval(g, 0, 0, 2.2, 2.2, c.gleam, .48)
      line(g, 'M-24 34q11-3.5 22 0t24-1M-16 39q15-2.5 34 0', c.gleam, 1.0, .48)
      g.restore()
      break
    }
    case 'pavilion':
      shrine(g, c, .86, true, true)
      oval(g, 0, 14, 112, 8, c.gleam, .1)
      lantern(g, -108, 11, c, true, .94)
      lantern(g, 120, 12, c, true, .76)
      break
    case 'atelier': {
      g.save()
      g.globalAlpha *= lit ? .26 : .18
      oval(g, 0, 24, 130, 14, c.roof, .48)
      for (let i = 0; i < 4; i++) {
        const rx = -86 + i * 52
        const ref = g.createLinearGradient(0, 10, 0, 44)
        ref.addColorStop(0, rgba(c.gleam, 0.5))
        ref.addColorStop(1, rgba(c.gleam, 0))
        g.fillStyle = ref
        g.fillRect(rx, 10, 24, 34)
      }
      g.restore()
      line(g, 'M-136 13Q0 27 136 13M-90 23Q0 33 90 23', c.gleam, .8, .26)
      shrine(g, c, .96, true)
      line(g, 'M-128 10V-56M126 10V-54M-136 10L-128-16M134 10L126-16', c.wood, 2.1, .86)
      line(g, 'M-130-26Q-2-3 128-24', c.wood, 1.5, .86)
      const tones = [c.petal, c.grove, c.wood, c.petal]
      for (let i = 0; i < 4; i++) {
        const x = -90 + i * 52
        const topY = -21 + Math.sin(((i + 0.5) / 4) * Math.PI) * 8
        const hLen = 34 + (i % 2) * 4
        const sway = (i % 2 ? 3.5 : -2.5)
        fill(g, `M${x} ${topY}L${x + 27} ${topY + 1}Q${x + 29 + sway} ${topY + hLen * .55} ${x + 25 + sway} ${topY + hLen}Q${x + 13 + sway * .5} ${topY + hLen - 2.5} ${x + sway * .7} ${topY + hLen + 1}Q${x - 2 + sway * .4} ${topY + hLen * .5} ${x} ${topY}Z`, tones[i], .8)
        line(g, `M${x + 5} ${topY + 12}q8-4 16-1m-15 8q9-3.5 15 0`, c.gleam, .85, .52)
      }
      lantern(g, -128, -52, c, true, .54)
      break
    }
    case 'summit': {
      const passGlow = g.createRadialGradient(0, -36, 8, 0, -26, 126)
      passGlow.addColorStop(0, rgba(c.gleam, 0.24))
      passGlow.addColorStop(0.55, rgba(c.petal, 0.08))
      passGlow.addColorStop(1, rgba(c.gleam, 0))
      g.fillStyle = passGlow
      g.fillRect(-130, -146, 260, 176)
      oval(g, 0, 11, 54, 6.5, c.shade, .24)
      fill(g, 'M-32 10L-25 3H25L32 10Z', c.hill, .55)
      gate(g, c, lit ? c.wood : c.petal)
      pine(g, 78, 9, -.74, c, 74, .84)
      lantern(g, -74, 12, c, true, .82)
      break
    }
  }
}

function floorPath(w: number, h: number, y: number, water: number, dry: boolean) {
  return dry
    ? new Path2D(`M0 ${y * .96}Q${w * .24} ${y * .88} ${w * .44} ${y * 1.05}Q${w * .8} ${y * 1.3} ${w} ${y * .99}V${h}H0Z`)
    : new Path2D(`M${w * .02} ${y * 1.02}Q${w * .28} ${y * .94} ${water} ${y * 1.12}Q${w * .89} ${y * 1.30} ${w} ${y * 1.098}V${h * .81}Q${w * .97} ${h * .96} ${w * .52} ${h * .99}Q${water * .91} ${h * .84} ${w * .3} ${h * .77}Q${w * .04} ${h * .69} ${w * .02} ${y * 1.02}Z`)
}

/** Test the same shoreline the painter used, including creeks and dry banks. */
export function touchedGround(canvas: HTMLCanvasElement, region: number, x: number, y: number) {
  const w = canvas.clientWidth, h = canvas.clientHeight
  const horizon = h * (w < 720 && h > w ? .46 : .49)
  if (y < horizon * .96) return 'sky'
  if (dryClearings.has(region)) return 'sand'
  const ground = canvas.getContext('2d')
  if (!ground) return 'sand'
  const shape = floorPath(w, h, horizon, w * clearings[region - 1].water, false)
  ground.save()
  ground.resetTransform()
  const wet = ground.isPointInPath(shape, x, y)
  ground.restore()
  return wet ? 'water' : 'sand'
}

function scene(g: Context, w: number, h: number, part: number, region: number, dark: boolean) {
  const night = part === 2
  const dawn = part === 3
  const c = dawn ? dark ? darkDawn : dawnLight : night ? dark ? darkMoon : moon : dark ? darkDay : day
  const landmark = clearings[region - 1]
  const tall = w < 720 && h > w
  const y = h * (tall ? .46 : .49)
  const scale = tall ? Math.min(.86, w / 440) : Math.min(1.6, Math.max(.66, Math.min(w / 1140, h / 720)))
  const focus = w * (tall ? .65 : landmark.bend)
  const water = w * landmark.water
  const dry = dryClearings.has(region)
  g.lineCap = 'round'
  g.lineJoin = 'round'

  // 1. Seamless bokashi washi / indigo sky wash
  const sky = g.createLinearGradient(0, 0, 0, y * 1.15)
  sky.addColorStop(0, c.skyTop)
  sky.addColorStop(0.58, c.skyMid)
  sky.addColorStop(1, c.skyHor)
  g.fillStyle = sky
  g.fillRect(0, 0, w, y * 1.2)

  // Two ultra-soft drifting atmospheric sky mist veils (broad feathered wash, never thin stripes)
  for (let cl = 0; cl < 2; cl++) {
    const cx0 = w * (0.28 + cl * 0.4 + (rnd(landmark.seed + cl * 17) - 0.5) * 0.08)
    const cy0 = y * (0.3 + cl * 0.16)
    const cw = w * (0.22 + rnd(landmark.seed + cl * 29) * 0.1)
    const ch = 22 + cl * 10
    const cg = g.createRadialGradient(cx0, cy0, cw * 0.05, cx0, cy0, cw)
    cg.addColorStop(0, rgba(dark ? c.distant : c.mist, dark ? 0.1 : 0.34))
    cg.addColorStop(0.6, rgba(dark ? c.distant : c.mist, dark ? 0.04 : 0.14))
    cg.addColorStop(1, rgba(c.mist, 0))
    g.fillStyle = cg
    g.beginPath()
    g.ellipse(cx0, cy0, cw, ch, 0, 0, Math.PI * 2)
    g.fill()
  }

  // 2. Pure celestial anchor positioned cleanly clear of both top-right buttons, subtitle & mountain peaks!
  const sunX = w * (tall ? .84 : .765)
  // dawn: the sun sits on the horizon, the far ridge (drawn next) hides its lower half
  const sunY = dawn ? y * .9 : tall ? h * .292 : Math.max(154, h * .225)
  const radius = Math.min(w, h) * (night ? .048 : dawn ? .062 : .054)

  if (dawn) {
    // a wide warm band along the horizon, then (by light) the rising disc; the blue hour keeps only the glow
    const band = g.createRadialGradient(sunX, sunY, radius * .2, sunX, sunY, w * .62)
    band.addColorStop(0, rgba(c.gleam, dark ? 0.34 : 0.46))
    band.addColorStop(0.3, rgba(c.gleam, dark ? 0.12 : 0.18))
    band.addColorStop(1, rgba(c.gleam, 0))
    g.fillStyle = band
    g.fillRect(0, 0, w, y * 1.2)
    if (!dark) {
      const disc = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, radius)
      disc.addColorStop(0, '#fbe6c8')
      disc.addColorStop(0.78, '#f4b07e')
      disc.addColorStop(1, rgba('#ec9a6c', 0.9))
      g.save()
      g.globalAlpha = .9
      g.fillStyle = disc
      g.beginPath()
      g.arc(sunX, sunY, radius, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
  } else if (night || !dark) {
    // Soft diffused atmospheric halo
    const halo = g.createRadialGradient(sunX, sunY, radius * .15, sunX, sunY, radius * 3.8)
    halo.addColorStop(0, rgba(c.gleam, night && dark ? 0.42 : 0.34))
    halo.addColorStop(0.32, rgba(c.gleam, night && dark ? 0.14 : 0.12))
    halo.addColorStop(0.68, rgba(c.gleam, 0.04))
    halo.addColorStop(1, rgba(c.gleam, 0))
    g.fillStyle = halo
    g.fillRect(sunX - radius * 4, sunY - radius * 4, radius * 8, radius * 8)

    // Silk-flat paper-pressed celestial disc (authentic Nihonga pigment, ZERO glossy 3D sphere highlight!)
    const disc = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, radius)
    if (night) {
      disc.addColorStop(0, '#faf3df')
      disc.addColorStop(0.84, c.gleam)
      disc.addColorStop(1, rgba(c.gleam, dark ? 0.92 : 0.84))
    } else {
      disc.addColorStop(0, '#f7deb0')
      disc.addColorStop(0.82, '#edc784')
      disc.addColorStop(1, rgba('#e6b870', 0.86))
    }
    g.save()
    g.globalAlpha = night ? (dark ? .94 : .86) : .84
    g.fillStyle = disc
    g.beginPath()
    g.arc(sunX, sunY, radius, 0, Math.PI * 2)
    g.fill()
    g.restore()
  } else {
    // Day Garden in Dark theme: razor-clean slender silver-gold crescent moon & hushed twilight stars
    const cr = radius * .78
    const duskHalo = g.createRadialGradient(sunX, sunY, cr * .15, sunX, sunY, cr * 4.0)
    duskHalo.addColorStop(0, rgba(c.gleam, 0.24))
    duskHalo.addColorStop(0.42, rgba(c.gleam, 0.08))
    duskHalo.addColorStop(1, rgba(c.gleam, 0))
    g.fillStyle = duskHalo
    g.fillRect(sunX - cr * 4.2, sunY - cr * 4.2, cr * 8.4, cr * 8.4)
    drawCleanCrescent(g, sunX, sunY, cr, c.gleam)

    for (let j = 0; j < 34; j++) {
      const xx = w * rnd(j * 17 + 31)
      const yy = y * (.05 + .76 * rnd(j * 311 + 19))
      if (Math.hypot(xx - sunX, yy - sunY) < cr * 2.5) continue
      const mag = rnd(j * 73)
      oval(g, xx, yy, .4 + mag * .72, .4 + mag * .72, c.gleam, (.10 + mag * .28) * (1 - (yy / y) * .45))
    }
  }

  if (night && dark) {
    for (let j = 0; j < 64; j++) {
      const xx = w * rnd(j * 10 + 55)
      const yy = y * (.04 + .82 * rnd(j * 550 + 10))
      if (Math.hypot(xx - sunX, yy - sunY) < radius * 2.1) continue
      const mag = rnd(j * 91)
      const sr = .4 + mag * .95
      const op = (.12 + mag * .42) * (1 - (yy / y) * .42)
      oval(g, xx, yy, sr, sr, c.gleam, op)
      if (mag > .9) {
        const arm = 2.8 + mag * 2.4
        line(g, `M${xx - arm} ${yy}H${xx + arm}M${xx} ${yy - arm}V${yy + arm}`, c.gleam, .55, op * .65)
      }
    }
  }

  // 3. Soft three-layer sumi-e mountain washes dissolving into valley fog (proportionally gentler on tall mobile so celestial stays clear)
  const mtScale = tall ? .64 : 1
  ridge(g, w, y * .93, y * .44 * mtScale, landmark.hill, landmark.seed, c.distant, c.mist)
  ridge(g, w, y * 1.04, y * .36 * mtScale, landmark.hill - .15, landmark.seed + 17, c.hill, c.mist)
  ridge(g, w, y * 1.13, y * .23 * mtScale, landmark.hill + .14, landmark.seed + 42, c.shade, c.mist)

  // Soft distant wooded groves clustered naturally along mountain shoulders
  const grovePos = [landmark.hill - 0.22, landmark.hill + 0.25, landmark.bend + 0.22]
  for (let cl = 0; cl < grovePos.length; cl++) {
    const xx = w * grovePos[cl]
    if (xx < w * 0.08 || xx > w * 0.92 || Math.abs(xx - focus) < 128 * scale) continue
    const yy = y * (.975 + .03 * rnd(cl * 29 + landmark.seed))
    const tallness = scale * (26 + rnd(cl * 23 + landmark.seed) * 18)
    distantShorinzu(g, xx, yy, tallness, c, landmark.seed + cl * 100, .24)
  }

  // Drifting kasumi valley mist unifying horizon ridges & clearing floor
  const hMist = g.createLinearGradient(0, y * .74, 0, y * 1.08)
  hMist.addColorStop(0, rgba(c.mist, 0))
  hMist.addColorStop(0.55, rgba(c.mist, dark ? 0.32 : 0.48))
  hMist.addColorStop(1, rgba(c.mist, 0))
  g.fillStyle = hMist
  g.fillRect(0, y * .74, w, y * .34)

  // 4. Clearing floor: serene Karesansui raked gravel or tranquil mirror pond
  fill(g, `M0 ${y * .98}Q${w * .24} ${y * .88} ${w * .44} ${y * 1.04}Q${w * .78} ${y * 1.25} ${w} ${y * .99}V${h}H0Z`, c.ground)
  const pool = floorPath(w, h, y, water, dry)
  g.save()
  g.clip(pool)
  const floor = g.createLinearGradient(0, y * .88, 0, h)
  floor.addColorStop(0, dry ? c.ground : c.water)
  floor.addColorStop(0.45, dry ? c.ground : c.water)
  floor.addColorStop(1, dry ? c.shade : c.waterDeep)
  g.fillStyle = floor
  g.fillRect(0, y * .88, w, h)

  // Soft horizon atmospheric blend over upper gravel/water
  const horizonFade = g.createLinearGradient(0, y * .88, 0, y * 1.18)
  horizonFade.addColorStop(0, rgba(c.mist, dark ? 0.28 : 0.42))
  horizonFade.addColorStop(1, rgba(c.mist, 0))
  g.fillStyle = horizonFade
  g.fillRect(0, y * .88, w, y * .32)

  const grooves = dark ? c.stroke : c.shade
  if (dry) {
    // Architectural hand-raked Shirakawa gravel waves (paired shadow trough & subtle crest highlight)
    for (let j = 0; j < 28; j++) {
      const depth = j / 27
      const yy = y + (.08 + Math.pow(depth, 1.38) * 1.06) * y
      const slope = (region % 2 ? 1 : -1) * (12 + depth * 22)
      const curve = `M-30 ${yy + slope * .55}Q${w * .3} ${yy - slope * 1.4} ${w * .62} ${yy + slope * .4}Q${w * .83} ${yy + slope * 1.4} ${w + 25} ${yy - slope * .5}`
      line(g, curve, grooves, .45 + depth * .58, .07 + depth * .12)
      line(g, `M-30 ${yy - 1.2 + slope * .55}Q${w * .3} ${yy - 1.2 - slope * 1.4} ${w * .62} ${yy - 1.2 + slope * .4}Q${w * .83} ${yy - 1.2 + slope * 1.4} ${w + 25} ${yy - 1.2 - slope * .5}`,
        dark ? c.gleam : '#fffaf0', .45, dark ? .035 : .22)
    }
  } else {
    // Calm horizontal water ripples & subtle celestial water-road shimmer
    for (let j = 0; j < 95; j++) {
      const yy = y * 1.0 + rnd(landmark.seed + j * 17) * y * 1.18
      const xx = w * rnd(landmark.seed + j * 54)
      const len = (.008 + rnd(j * 37) * .032) * w
      line(g, `M${xx} ${yy}q${len * .3} -.8 ${len} -.8`, j % 4 ? c.shade : c.gleam, .5 + rnd(j) * .85, .08 + rnd(j * 19) * .22)
    }
    const colGlow = g.createRadialGradient(sunX, y + h * .14, radius * .2, sunX, y + h * .18, radius * (night ? 2.8 : 2.4))
    colGlow.addColorStop(0, rgba(c.gleam, night ? (dark ? 0.16 : 0.2) : (dark ? 0.12 : 0.18)))
    colGlow.addColorStop(0.6, rgba(c.gleam, 0.04))
    colGlow.addColorStop(1, rgba(c.gleam, 0))
    g.fillStyle = colGlow
    g.fillRect(sunX - radius * 3, y - 4, radius * 6, h * .42)
    const count = night ? 28 : 18
    for (let j = 0; j < count; j++) {
      const t = j / (count - 1)
      const yy = y + (t * t * .28 + t * .1) * h
      const spread = radius * (.4 + t * 1.35)
      const xx = sunX + (rnd(j * 83 + region) - .5) * spread
      const len = (.14 + rnd(j * 8) * .6) * radius * (.55 + t * 1.05)
      const fade = (1 - t * .72) * (.14 + rnd(j * 25) * (night ? .34 : .24))
      line(g, `M${xx - len} ${yy}q${len} ${(rnd(j * 17) - .5) * 1.2} ${len * 2} 0`, c.gleam, .6 + (1 - t) * .9, fade)
    }
  }
  g.restore()

  // 5. Landmark centerpiece nestled organically on the clearing horizon
  g.save()
  g.translate(focus, y + scale * 3)
  g.scale(scale, scale)
  centerpiece(g, landmark.motif, c, night || dark)
  g.restore()

  // Soft grounding mist gently hugging the landmark base
  const baseMist = g.createRadialGradient(focus, y + scale * 10, 12, focus, y + scale * 10, 190 * scale)
  baseMist.addColorStop(0, rgba(c.mist, dark ? 0.12 : 0.22))
  baseMist.addColorStop(1, rgba(c.mist, 0))
  g.fillStyle = baseMist
  g.fillRect(focus - 200 * scale, y - 16 * scale, 400 * scale, 54 * scale)

  // 6. Asymmetric calligraphic edge framing (Fukinsei — pure Zen Ma, never floating cropped twin shrubs!)
  if (landmark.motif === 'bamboo') {
    reeds(g, w * .018, h * .89, scale * .92, c, landmark.seed + 40, true)
    reeds(g, w * .985, h * .88, -scale * .88, c, landmark.seed + 80, true)
  } else if (!tall) {
    // One graceful cantilevered calligraphic Kuromatsu branch reaching delicately from the far right margin (visible trunk + bough!)
    g.save()
    g.translate(w + 4, h * .77)
    g.scale(scale * .84, scale * .84)
    fill(g, 'M8 22Q-26 8-62-2Q-92-10-124-4Q-92-14-60-8Q-22-2 8 10Z', c.roof, .86)
    line(g, 'M-44-2Q-68 10-96 14', c.roof, 2.0, .82)
    sumiPineTuft(g, -64, -12, 34, 12, c, landmark.seed + 19)
    sumiPineTuft(g, -112, -8, 28, 10, c, landmark.seed + 47)
    sumiPineTuft(g, -92, 10, 22, 8.5, c, landmark.seed + 71)
    g.restore()
  }

  // Gentle lower vignette grounding the footer navigation without darkening the sand
  const near = g.createLinearGradient(0, h * .82, 0, h * 1.01)
  near.addColorStop(0, rgba(c.ground, 0))
  near.addColorStop(0.75, rgba(c.shade, dark ? 0.24 : 0.14))
  near.addColorStop(1, rgba(c.grove, dark ? 0.42 : 0.22))
  g.fillStyle = near
  g.fillRect(0, h * .82, w, h * .2)

  // Minimalist corner Zen basalt stone accents (replaces 9 scattered rocks + cartoon red-berry weeds!)
  const stoneL = w * (tall ? .09 : .055)
  const stoneR = w * (tall ? .91 : .945)
  const stoneY = h * (tall ? .915 : .885)
  if (dry) {
    // Whisper-soft concentric sand ring around corner basalt stones
    for (const sx of [stoneL, stoneR]) {
      g.strokeStyle = rgba(grooves, .16)
      g.lineWidth = .85
      g.beginPath()
      g.ellipse(sx, stoneY + 2, 34 * scale, 9.5 * scale, 0, 0, Math.PI * 2)
      g.stroke()
    }
  }
  stone(g, stoneL, stoneY, scale * .68, c, landmark.seed + 7)
  stone(g, stoneR, stoneY + 4, scale * .54, c, landmark.seed + 23)

  paperGrain(g, w, h, dark)
}

export function gardenScenery(part: number, region: number): HTMLElement {
  const canvas = h('canvas', { class: 'garden-scenery-art' })
  const layer = h('div', {
    class: 'garden-scenery', 'data-part': part, 'data-clearing': region,
    'data-terrain': dryClearings.has(region) ? 'sand' : 'water', 'aria-hidden': 'true',
  }, canvas, h('div', { class: 'garden-scenery-mist' }))
  if (part === 2) {
    for (let i = 0; i < 8; i++) {
      const start = (i < 4 ? 6 : 62) + 32 * rnd(region * 3 + i * 4.7)
      const height = 42 + 44 * rnd(region * 2 + i * 7.3)
      const size = (2.0 + rnd(region + i * 11) * 1.9).toFixed(1)
      const dur = (7.8 + rnd(i * 19 + region) * 4.6).toFixed(1)
      const dx = ((rnd(i * 23 + region) - .5) * 30).toFixed(0)
      const dy = (-12 - rnd(i * 29 + region) * 20).toFixed(0)
      layer.append(h('i', {
        class: 'garden-scenery-firefly',
        style: `left:${start}%;top:${height}%;--sz:${size}px;--dur:${dur}s;--dx:${dx}px;--dy:${dy}px;--phase:${(-i * 1.25).toFixed(2)}s`,
      }))
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const start = 10 + 80 * rnd(region * 5 + i * 7.1)
      const top = 14 + 40 * rnd(region * 3 + i * 5.3)
      const size = (4.6 + rnd(region + i * 13) * 2.8).toFixed(1)
      const dur = (12 + rnd(i * 17 + region) * 6.5).toFixed(1)
      const dx = (40 + rnd(i * 29 + region) * 50).toFixed(0)
      const dy = (50 + rnd(i * 31 + region) * 60).toFixed(0)
      const rot = (120 + rnd(i * 41 + region) * 180).toFixed(0)
      layer.append(h('i', {
        class: 'garden-scenery-petal',
        style: `left:${start}%;top:${top}%;--sz:${size}px;--dur:${dur}s;--dx:${dx}px;--dy:${dy}px;--rot:${rot}deg;--phase:${(-i * 1.9).toFixed(2)}s`,
      }))
    }
  }
  const context = canvas.getContext('2d')
  if (!context) return layer
  let width = 0
  let height = 0
  let dark = prefs.theme === 'dark'
  let densityQuery: MediaQueryList | undefined
  const draw = () => {
    if (!width || !height) return
    const density = Math.min(devicePixelRatio || 1, 4096 / Math.max(width, height))
    const pixelWidth = Math.round(width * density)
    const pixelHeight = Math.round(height * density)
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth
      canvas.height = pixelHeight
    } else {
      context.resetTransform()
      context.clearRect(0, 0, pixelWidth, pixelHeight)
    }
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    scene(context, width, height, part, region, dark)
  }
  const watchDensity = () => {
    densityQuery = matchMedia(`(resolution: ${devicePixelRatio || 1}dppx)`)
    densityQuery.addEventListener('change', watchDensity, { once: true })
    draw()
  }
  watchDensity()
  const observer = new ResizeObserver(([{ contentRect }]) => {
    width = contentRect.width
    height = contentRect.height
    draw()
  })
  observer.observe(layer)
  const unsubscribe = onPrefs(() => {
    const next = prefs.theme === 'dark'
    if (next === dark) return
    dark = next
    draw()
  })
  layer.addEventListener('garden:dispose', () => {
    observer.disconnect()
    densityQuery?.removeEventListener('change', watchDensity)
    unsubscribe()
    canvas.width = canvas.height = 0
  }, { once: true })
  return layer
}
