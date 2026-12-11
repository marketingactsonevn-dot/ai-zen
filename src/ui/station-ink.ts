import { Ink, grain, stationPalette, type InkPage } from './station-ink-drawing'
import { drawRobotInk } from './station-ink-robot'
import { drawPracticeInk } from './station-ink-practice'
import { drawDayInk } from './station-ink-day'
import { drawMoonInk } from './station-ink-moon'
import { drawDawnInk } from './station-ink-dawn'
import { partOfStation } from '../core/content'

/**
 * Paint a completely borderless, feather-soft radial ambient glow behind each station's
 * Entry, Quiz, and Recap drawing — zero box, zero frame, zero hard edges — so every
 * Shin-hanga motif floats freely in open Zen Ma (間) space.
 */
function paintOpenAtmosphere(
  g: CanvasRenderingContext2D,
  station: number,
  page: InkPage,
  dark: boolean,
  moon: boolean,
  dawn: boolean,
) {
  const seed = station * 37 + (page === 'entry' ? 3 : page === 'quiz' ? 11 : 23)
  g.save()

  // Soft elliptical radial glow fading completely to 0 well before the canvas bounds
  g.save()
  g.translate(360, 232)
  g.scale(1.22, 0.88)
  const halo = g.createRadialGradient(0, 0, 12, 0, 0, 238)
  if (dawn) {
    halo.addColorStop(0, dark ? 'rgba(242, 162, 115, 0.14)' : 'rgba(246, 186, 146, 0.3)')
    halo.addColorStop(0.48, dark ? 'rgba(120, 84, 150, 0.08)' : 'rgba(206, 190, 222, 0.12)')
    halo.addColorStop(1, dark ? 'rgba(23, 18, 31, 0)' : 'rgba(245, 235, 230, 0)')
  } else if (dark) {
    if (moon) {
      halo.addColorStop(0, 'rgba(255, 220, 148, 0.11)')
      halo.addColorStop(0.42, 'rgba(66, 118, 184, 0.09)')
      halo.addColorStop(0.76, 'rgba(24, 52, 92, 0.03)')
      halo.addColorStop(1, 'rgba(10, 21, 38, 0)')
    } else {
      halo.addColorStop(0, 'rgba(244, 198, 132, 0.1)')
      halo.addColorStop(0.45, 'rgba(72, 124, 118, 0.08)')
      halo.addColorStop(1, 'rgba(15, 25, 34, 0)')
    }
  } else {
    if (moon) {
      halo.addColorStop(0, 'rgba(255, 234, 184, 0.28)')
      halo.addColorStop(0.48, 'rgba(162, 188, 214, 0.1)')
      halo.addColorStop(1, 'rgba(236, 238, 231, 0)')
    } else {
      halo.addColorStop(0, 'rgba(248, 214, 168, 0.24)')
      halo.addColorStop(0.5, 'rgba(218, 192, 158, 0.08)')
      halo.addColorStop(1, 'rgba(245, 240, 229, 0)')
    }
  }
  g.fillStyle = halo
  g.beginPath()
  g.arc(0, 0, 240, 0, Math.PI * 2)
  g.fill()
  g.restore()

  // Whisper-delicate starlight dust scattered organically near the motif at night (Moon Dark)
  if (dark && moon) {
    for (let i = 0; i < 14; i++) {
      const ang = grain(seed + i * 19) * Math.PI * 2
      const dist = 54 + grain(seed + i * 41) * 190
      const sx = 360 + Math.cos(ang) * dist * 1.2
      const sy = 228 + Math.sin(ang) * dist * 0.78
      const fade = Math.max(0, 1 - dist / 250)
      g.fillStyle = `rgba(255, 238, 198, ${(0.34 * fade).toFixed(3)})`
      g.beginPath()
      g.arc(sx, sy, 0.65 + grain(seed + i * 7) * 0.85, 0, Math.PI * 2)
      g.fill()
    }
  }

  g.restore()
}

/** Use a fixed composition, centered in the responsive drawing area.
 * The caller sets the backing surface to the display's pixel density. */
export function drawStationInk(
  context: CanvasRenderingContext2D, width: number, height: number,
  station: number, page: InkPage, dark: boolean,
) {
  const part = partOfStation(station)
  const moon = part === 2, dawn = part === 3
  const ink = new Ink(context, stationPalette(dark, moon, dawn))
  const scale = Math.min(width / 720, height / 480)
  context.translate((width - 720 * scale) / 2, (height - 480 * scale) / 2)
  context.scale(scale, scale)
  paintOpenAtmosphere(context, station, page, dark, moon, dawn)
  if (dawn) drawDawnInk(ink, station, page)
  else if (station >= 27) drawPracticeInk(ink, station, page)
  else if (station === 21) drawRobotInk(ink, page)
  else if (station >= 14) drawMoonInk(ink, station, page)
  else drawDayInk(ink, station, page)
}
