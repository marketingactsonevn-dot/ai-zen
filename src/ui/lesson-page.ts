import { h } from '../core/dom'
import type { SceneCtx } from '../stations/types'
import { stationDrawing, type IllustratedPage } from './station-print'
import './lesson-pages.css'

type Landscape = Exclude<IllustratedPage, 'entry'>

/** Copy and painting share one scroll surface between the top bar and the scene controls. */
export function mountLessonPage(ctx: SceneCtx, page: HTMLElement, kind: Landscape) {
  ctx.el.classList.add('is-reading-page')
  ctx.el.dataset.reading = kind
  const station = Number(ctx.el.dataset.station)
  const drawing = stationDrawing(station, kind)
  ctx.onCleanup(drawing.dispose)
  const illustration = h('figure', { class: 'lesson-landscape station-art-stage', 'aria-hidden': 'true' }, drawing.canvas)
  const spread = h('div', { class: 'reading-spread', 'data-layout': kind }, page, illustration)
  ctx.art.append(spread)
  const sync = () => { ctx.art.tabIndex = ctx.art.scrollHeight > ctx.art.clientHeight + 2 ? 0 : -1 }
  const resize = new ResizeObserver(sync)
  resize.observe(ctx.art)
  resize.observe(spread)
  ctx.onCleanup(() => resize.disconnect())
  ctx.art.addEventListener('keydown', event => {
    if (ctx.art.tabIndex !== 0 || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      event.stopPropagation()
      event.preventDefault()
      ctx.art.scrollBy({ top: (event.key === 'PageDown' ? 1 : -1) * ctx.art.clientHeight * .85, behavior: 'instant' })
    }
  })
}
