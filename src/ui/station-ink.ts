import { Ink, stationPalette, type InkPage } from './station-ink-drawing'
import { drawRobotInk } from './station-ink-robot'
import { drawPracticeInk } from './station-ink-practice'
import { drawDayInk } from './station-ink-day'
import { drawMoonInk } from './station-ink-moon'

/** Use a fixed composition, centered in the responsive drawing area.
 * The caller sets the backing surface to the display's pixel density. */
export function drawStationInk(
  context: CanvasRenderingContext2D, width: number, height: number,
  station: number, page: InkPage, dark: boolean,
) {
  const ink = new Ink(context, stationPalette(dark, station > 18))
  const scale = Math.min(width / 720, height / 480)
  context.translate((width - 720 * scale) / 2, (height - 480 * scale) / 2)
  context.scale(scale, scale)
  if (station >= 27) drawPracticeInk(ink, station, page)
  else if (station === 21) drawRobotInk(ink, page)
  else if (station >= 14) drawMoonInk(ink, station, page)
  else drawDayInk(ink, station, page)
}
