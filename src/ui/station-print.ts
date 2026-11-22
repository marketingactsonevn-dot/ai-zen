import { h } from '../core/dom'
import { onPrefs, prefs } from '../core/prefs'
import { drawStationInk } from './station-ink'
import './station-print.css'

export type IllustratedPage = 'entry' | 'quiz' | 'recap'

/** The paint surface has the exact pixel density of the current display.
 * Its surrounding space is the page itself, including in the Moon Garden. */
export function stationDrawing(station: number, page: IllustratedPage) {
  const canvas = h('canvas', {
    class: 'station-ink', width: 720, height: 480,
    'data-illustration': String(station).padStart(2, '0') + '-' + page,
    'aria-hidden': 'true',
  })
  let frame = 0
  let disposed = false
  let density: MediaQueryList | undefined
  let lastWidth = 0
  let lastHeight = 0
  let lastTheme: string | undefined

  function paint() {
    frame = 0
    if (disposed || !canvas.isConnected) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return
    const ratio = window.devicePixelRatio || 1
    const width = Math.round(rect.width * ratio)
    const height = Math.round(rect.height * ratio)
    const theme = prefs.theme
    if (width === lastWidth && height === lastHeight && theme === lastTheme) return
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) return
    context.setTransform(width / rect.width, 0, 0, height / rect.height, 0, 0)
    context.clearRect(0, 0, rect.width, rect.height)
    context.save()
    try {
      drawStationInk(context, rect.width, rect.height, station, page, theme === 'dark')
    } finally {
      context.restore()
    }
    lastWidth = width
    lastHeight = height
    lastTheme = theme
  }

  function schedule() {
    if (!disposed && !frame) frame = requestAnimationFrame(paint)
  }
  function watchDensity() {
    density = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
    density.addEventListener('change', watchDensity, { once: true })
    schedule()
  }
  const observer = new ResizeObserver(schedule)
  observer.observe(canvas)
  const unsubscribe = onPrefs(schedule)
  watchDensity()

  function dispose() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frame)
    observer.disconnect()
    unsubscribe()
    density?.removeEventListener('change', watchDensity)
    canvas.width = canvas.height = 1
  }
  return { canvas, dispose }
}
