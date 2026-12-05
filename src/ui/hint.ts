import { h } from '../core/dom'
import { L, stationsOfPart } from '../core/content'
import { progress } from '../core/progress'

/**
 * The first time the Moon Garden map opens while fewer than 12 Day Garden stations are visited,
 * a light card suggests the Day Garden first. Shown once; any navigation, Esc or either button dismisses it.
 */
export function partTwoAdvice() {
  const KEY = 'part2-advice'
  if (progress.hintSeen(KEY) || stationsOfPart(1).filter((st) => progress.isVisited(st.id)).length >= 12) return
  progress.markHint(KEY)
  const go = h('button', { class: 'btn primary', type: 'button' }, L.partTwoAdviceGo)
  const back = h('a', { class: 'btn ghost', href: '#/vuon' }, L.partTwoAdviceBack)
  const card = h('div', { class: 'toast part-advice', role: 'dialog', 'aria-labelledby': 'part-advice-t' },
    h('span', { id: 'part-advice-t' }, L.partTwoAdvice), go, back)
  const prev = document.activeElement as HTMLElement | null
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
  const close = () => {
    // give focus back, not to <body>: prev is gone when the card opened right after a route change
    if (card.contains(document.activeElement))
      (prev?.isConnected && prev !== document.body ? prev : document.querySelector<HTMLElement>('.garden-continue') ?? document.getElementById('main'))?.focus({ preventScroll: true })
    card.remove()
    removeEventListener('keydown', onKey)
    removeEventListener('hashchange', close)
  }
  go.addEventListener('click', close)
  addEventListener('keydown', onKey)
  addEventListener('hashchange', close) // "Về Vườn Ngày", a stone, the I · II switch…
  document.body.append(card)
  go.focus({ preventScroll: true })
}
