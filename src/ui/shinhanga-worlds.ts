/**
 * Serene Japanese woodblock washi & bokashi atmosphere layer for AI Zen's interactive stations.
 * Pure procedural Canvas 2D — zero competing scenery, zero colliding horizons, generous Zen Ma (間).
 * Enhances each station's own native artwork and redrawn heroes with museum-grade pigment washes,
 * directional dawn/moonlit aura, and tactile hand-pressed washi paper grain.
 */
import { h } from '../core/dom'
import { onPrefs, prefs } from '../core/prefs'
import { drawWashiGrain, isDarkTheme } from './shinhanga'
import { partOfStation } from '../core/content'

interface AtmosphereMood {
  /** Subtle top-of-sheet bokashi pigment wash [r, g, b] */
  topLight: [number, number, number]
  /** Whisper-soft directional light aura [r, g, b] */
  auraLight: [number, number, number]
  /** Soft lower grounding tint [r, g, b] */
  botLight: [number, number, number]
  /** Deep Prussian/twilight upper wash for dark mode */
  topDark: [number, number, number]
  /** Soft moonlit / amber aura for dark mode */
  auraDark: [number, number, number]
  /** Lower floor depth for dark mode */
  botDark: [number, number, number]
  /** Top bokashi strength in light mode */
  topAlphaL: number
  /** Top bokashi strength in dark mode */
  topAlphaD: number
}

const MOODS: AtmosphereMood[] = [
  // 0 · Kyoto Dawn (warm peach-apricot mist / deep Prussian twilight)
  {
    topLight: [236, 198, 174],
    auraLight: [242, 168, 134],
    botLight: [216, 206, 188],
    topDark: [24, 48, 82],
    auraDark: [184, 154, 112],
    botDark: [6, 13, 24],
    topAlphaL: 0.24,
    topAlphaD: 0.42,
  },
  // 1 · Asagi Mist (pale Edo sky-blue wash / cobalt midnight)
  {
    topLight: [194, 212, 224],
    auraLight: [242, 196, 162],
    botLight: [212, 208, 194],
    topDark: [20, 44, 78],
    auraDark: [130, 166, 204],
    botDark: [7, 14, 26],
    topAlphaL: 0.22,
    topAlphaD: 0.44,
  },
  // 2 · Celadon Dew (delicate Seiji pine-mist / moonlit cedar-indigo)
  {
    topLight: [196, 214, 206],
    auraLight: [232, 212, 176],
    botLight: [214, 210, 196],
    topDark: [18, 46, 66],
    auraDark: [112, 176, 162],
    botDark: [6, 14, 24],
    topAlphaL: 0.22,
    topAlphaD: 0.4,
  },
  // 3 · Kuchinashi Gold (warm tea-room sunlight / lantern amber indigo)
  {
    topLight: [236, 212, 174],
    auraLight: [238, 184, 132],
    botLight: [218, 206, 184],
    topDark: [26, 44, 72],
    auraDark: [212, 160, 102],
    botDark: [7, 13, 22],
    topAlphaL: 0.23,
    topAlphaD: 0.4,
  },
  // 4 · Fuji Dusk (soft lilac-indigo horizon wash / deep moonlit blue)
  {
    topLight: [208, 206, 224],
    auraLight: [240, 182, 158],
    botLight: [214, 208, 196],
    topDark: [26, 42, 78],
    auraDark: [154, 176, 216],
    botDark: [6, 12, 24],
    topAlphaL: 0.21,
    topAlphaD: 0.44,
  },
  // 5 · Washi Sanctuary (pure calm parchment / serene starry Prussian depth)
  {
    topLight: [226, 214, 194],
    auraLight: [236, 198, 160],
    botLight: [216, 208, 192],
    topDark: [18, 38, 68],
    auraDark: [158, 184, 204],
    botDark: [5, 11, 22],
    topAlphaL: 0.19,
    topAlphaD: 0.42,
  },
]

// Part 3 · Dawn: lilac-to-peach akebono by light, the plum blue hour with a warm horizon by night
const DAWN: AtmosphereMood = {
  topLight: [214, 204, 228],
  auraLight: [246, 178, 138],
  botLight: [226, 208, 200],
  topDark: [52, 34, 66],
  auraDark: [226, 146, 112],
  botDark: [12, 8, 20],
  topAlphaL: 0.24,
  topAlphaD: 0.44,
}

const rgb = (c: [number, number, number], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`

/** Map each station to a calm, balanced mood (Part II leans cooler Prussian/Moonlit). */
function moodFor(stationId: number, sceneIndex: number): AtmosphereMood {
  if (partOfStation(stationId) === 3) return DAWN
  const part2 = stationId > 18
  const idx = part2
    ? [1, 2, 4, 5, 0, 3][(stationId + sceneIndex) % 6]
    : [0, 3, 5, 1, 2, 4][(stationId + sceneIndex) % 6]
  return MOODS[idx]
}

/** Paint a pure, serene Shin-hanga bokashi & washi atmospheric backdrop with zero competing props. */
export function paintWorldBackdrop(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  stationId: number,
  sceneIndex: number,
  dark: boolean,
) {
  const part = partOfStation(stationId)
  const m = moodFor(stationId, sceneIndex)

  // 1. Calm base ground matching the garden's authentic paper/night palette
  g.fillStyle = dark
    ? ['#0f1922', '#0a1526', '#17121f'][part - 1]
    : ['#f5f0e5', '#eceee7', '#f5ebe6'][part - 1]
  g.fillRect(0, 0, W, H)

  // 2. Hand-rubbed top bokashi pigment gradient (dissolves cleanly before the interactive zone)
  const topG = g.createLinearGradient(0, 0, 0, H * 0.44)
  if (dark) {
    topG.addColorStop(0, rgb(m.topDark, m.topAlphaD))
    topG.addColorStop(0.55, rgb(m.topDark, m.topAlphaD * 0.38))
    topG.addColorStop(1, rgb(m.topDark, 0))
  } else {
    topG.addColorStop(0, rgb(m.topLight, m.topAlphaL))
    topG.addColorStop(0.58, rgb(m.topLight, m.topAlphaL * 0.32))
    topG.addColorStop(1, rgb(m.topLight, 0))
  }
  g.fillStyle = topG
  g.fillRect(0, 0, W, H * 0.46)

  // 3. Soft directional corner breath of dawn or moonlight (subtle, never a duplicate celestial disc)
  const ax = W * ((stationId + sceneIndex) % 2 === 0 ? 0.82 : 0.18)
  const ay = H * 0.14
  const ar = Math.min(W, H) * 0.62
  const aura = g.createRadialGradient(ax, ay, 8, ax, ay, ar)
  const ac = dark ? m.auraDark : m.auraLight
  aura.addColorStop(0, rgb(ac, dark ? 0.11 : 0.14))
  aura.addColorStop(0.5, rgb(ac, dark ? 0.04 : 0.05))
  aura.addColorStop(1, rgb(ac, 0))
  g.fillStyle = aura
  g.fillRect(0, 0, W, H * 0.72)

  // 4. Delicate lower grounding shade (subtle woodblock framing along the bottom edge)
  const botG = g.createLinearGradient(0, H * 0.74, 0, H)
  if (dark) {
    botG.addColorStop(0, rgb(m.botDark, 0))
    botG.addColorStop(1, rgb(m.botDark, 0.48))
  } else {
    botG.addColorStop(0, rgb(m.botLight, 0))
    botG.addColorStop(1, rgb(m.botLight, 0.24))
  }
  g.fillStyle = botG
  g.fillRect(0, H * 0.74, W, H * 0.26)

  // 5. Gentle edge vignette in Dark mode so interactive art glows from a calm museum sanctuary
  if (dark) {
    const vig = g.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.24, W * 0.5, H * 0.5, Math.max(W, H) * 0.74)
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(3,7,14,0.34)')
    g.fillStyle = vig
    g.fillRect(0, 0, W, H)
  }

  // 6. Tactile hand-pressed washi & baren woodblock paper grain
  drawWashiGrain(g, W, H, dark, dark ? 0.34 : 0.42)
}

/**
 * Mount a serene, reactive Shin-hanga bokashi & washi atmosphere canvas behind a station scene's
 * interactive art & footer without touching .scene-art layout geometry or adding busy scenery.
 */
export function mountWorldBackdrop(sceneEl: HTMLElement, stationId: number, sceneIndex: number): () => void {
  // Bespoke stations t24 & t29 already paint their own scene-specific Shin-hanga rooms
  if (stationId === 24 || stationId === 29) return () => {}
  const canvas = h('canvas', { class: 'sh-world-canvas', 'aria-hidden': 'true' })
  sceneEl.prepend(canvas)
  const g = canvas.getContext('2d')
  if (!g) return () => canvas.remove()

  let raf = 0
  let lastW = 0
  let lastH = 0
  let lastDark = !isDarkTheme()
  const draw = () => {
    raf = 0
    if (!canvas.isConnected) return
    const W = sceneEl.clientWidth
    const H = sceneEl.clientHeight
    const dark = isDarkTheme()
    if (W < 20 || H < 20) return
    if (W === lastW && H === lastH && dark === lastDark) return
    lastW = W
    lastH = H
    lastDark = dark
    const dpr = Math.min(devicePixelRatio || 1, prefs.quality === 'high' ? 2 : 1)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    paintWorldBackdrop(g, W, H, stationId, sceneIndex, dark)
  }
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(draw)
  }
  const ro = new ResizeObserver(schedule)
  ro.observe(sceneEl)
  const offPrefs = onPrefs(() => {
    lastDark = !isDarkTheme()
    schedule()
  })
  schedule()
  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    offPrefs()
    canvas.width = canvas.height = 0
    canvas.remove()
  }
}
