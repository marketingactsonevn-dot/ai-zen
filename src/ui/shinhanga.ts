/**
 * Shared washi paper grain tile and color/theme helpers for Canvas 2D scenes.
 */
import { rng } from './part2/ink'

export function isDarkTheme(): boolean {
  return document.documentElement.dataset.theme === 'dark'
}

export function shRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha.toFixed(3)})`
}

let grainLight: HTMLCanvasElement | null = null
let grainDark: HTMLCanvasElement | null = null

function getGrainTile(dark: boolean): HTMLCanvasElement {
  const cached = dark ? grainDark : grainLight
  if (cached) return cached
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const r = rng(dark ? 9103 : 9101)
  g.lineWidth = 0.6
  for (let i = 0; i < 165; i++) {
    const x = r() * 256, y = r() * 256
    const len = 6 + r() * 16
    const ang = r() * Math.PI * 2
    g.strokeStyle = dark
      ? `rgba(182,210,238,${(0.01 + r() * 0.015).toFixed(3)})`
      : `rgba(116,96,70,${(0.014 + r() * 0.022).toFixed(3)})`
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(
      x + Math.cos(ang) * len * 0.5 + (r() - 0.5) * 3,
      y + Math.sin(ang) * len * 0.5 + (r() - 0.5) * 3,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len,
    )
    g.stroke()
  }
  for (let i = 0; i < 520; i++) {
    const x = r() * 256, y = r() * 256
    const lightBit = r() > 0.48
    g.fillStyle = dark
      ? (lightBit ? 'rgba(205,224,246,0.014)' : 'rgba(3,7,14,0.022)')
      : (lightBit ? 'rgba(255,252,244,0.026)' : 'rgba(94,76,54,0.018)')
    g.fillRect(x, y, 1 + r() * 1.1, 1 + r() * 1.1)
  }
  if (dark) grainDark = c
  else grainLight = c
  return c
}

export function drawWashiGrain(g: CanvasRenderingContext2D, W: number, H: number, dark: boolean, alpha = 0.85) {
  const pat = g.createPattern(getGrainTile(dark), 'repeat')
  if (!pat) return
  g.save()
  g.globalAlpha = alpha
  g.fillStyle = pat
  g.fillRect(0, 0, W, H)
  g.restore()
}
