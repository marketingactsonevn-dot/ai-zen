import { h } from '../core/dom'
import { L } from '../core/content'
import { prefs } from '../core/prefs'
import { icon } from './icons'
import { stationDrawing } from './station-print'
import './chapter.css'

export function stationThreshold(player: HTMLElement, station: number, garden: string, no: string, title: string, kicker: string, onEnter: () => void) {
  const drawing = stationDrawing(station, 'entry')
  const heading = h('h1', { id: 'station-threshold-title', class: 'chapter-title', tabindex: '-1' }, title)
  const enter = h('button', { class: 'chapter-skip', type: 'button', 'aria-describedby': heading.id }, L.openStation, icon('arrowR'))
  const card = h('section', { class: 'chapter', 'aria-labelledby': heading.id },
    h('div', { class: 'chapter-folio' },
      h('figure', { class: 'chapter-land station-art-stage', 'aria-hidden': 'true' }, drawing.canvas),
      h('div', { class: 'chapter-script' },
        h('div', { class: 'chapter-heading' },
          h('p', { class: 'chapter-locator' }, h('span', { class: 'chapter-num' }, no), h('span', { class: 'chapter-garden' }, garden)),
          heading),
        h('div', { class: 'chapter-invitation' }, h('p', { class: 'chapter-kicker' }, kicker), enter))))
  player.append(card)
  const surfaces = player.querySelectorAll<HTMLElement>('.scenes, .rail')
  surfaces.forEach(surface => { surface.inert = true })
  enter.focus({ preventScroll: true })
  let leaving: Animation | undefined
  let closed = false
  function removeChapter() {
    drawing.dispose()
    card.remove()
  }
  function close() {
    if (closed) return
    closed = true
    onEnter()
    surfaces.forEach(surface => { surface.inert = false })
    if (card.contains(document.activeElement)) player.querySelector<HTMLElement>('.scene')?.focus({ preventScroll: true })
    card.inert = true
    if (prefs.reduced) removeChapter()
    else {
      leaving = card.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-out', fill: 'both' })
      leaving.onfinish = removeChapter
    }
  }
  const key = (e: KeyboardEvent) => {
    if (!closed && card.contains(document.activeElement) && ['Enter', ' ', 'Escape', 'ArrowRight','PageDown'].includes(e.key)) {
      e.preventDefault()
      e.stopPropagation()
      close()
    }
  }
  enter.addEventListener('click', close)
  card.addEventListener('keydown', key)
  return () => {
    leaving?.cancel()
    removeChapter()
    surfaces.forEach(surface => { surface.inert = false })
  }
}
