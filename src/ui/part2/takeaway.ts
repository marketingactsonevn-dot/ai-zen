import './part2.css'
import toolkit from '../../content/toolkit.json'
import { h, s, viDate } from '../../core/dom'
import { L, addSources } from '../../core/content'
import { sourceButton } from '../fact'
import type { Takeaway, ToolkitFile } from './types'
import { copyText } from './ink'

/** Every take-away card of Part 2 (toolkit.json); its sources resolve wherever a card is shown. */
export const TOOLKIT = toolkit as ToolkitFile
addSources(TOOLKIT.sources)

export const findTakeaway = (id?: string) => TOOLKIT.cards.find((c) => c.id === id)

/** "[TÊN SẢN PHẨM]": square brackets around upper-case words (any script) — the parts the reader replaces. */
const PH = /\[[^\]\n]{1,60}\]/g
const isPlaceholder = (t: string) => /\p{L}/u.test(t) && t === t.toLocaleUpperCase('vi')

/** The body with its placeholders wrapped in <mark>. */
function bodyNodes(text: string): (Node | string)[] {
  const out: (Node | string)[] = []
  let last = 0
  for (const m of text.matchAll(PH)) {
    if (!isPlaceholder(m[0])) continue
    out.push(text.slice(last, m.index), h('mark', { class: 'p2k-ph' }, m[0]))
    last = m.index + m[0].length
  }
  out.push(text.slice(last))
  return out
}

const COPY_ICON = 'M8 8h9.5a1.5 1.5 0 0 1 1.5 1.5V19a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V9.5A1.5 1.5 0 0 1 8 8zM4.5 15.5V5A1.5 1.5 0 0 1 6 3.5h9.5'
const DONE_ICON = 'M5 12.5l4.5 4.5L19 7.5'
const glyph = (d: string) => s('svg', { class: 'p2k-ico', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d }))

/**
 * B.7.5 Thẻ mang về: a paper card whose body copies with one button (Clipboard API; else the text is selected for
 * Ctrl+C). Placeholders [IN HOA] are tinted. Plain DOM, no timers that outlive it: use it in a scene or on a page.
 */
export function takeaway(card: Takeaway, extra?: Node | null, onCleanup?: (fn: () => void) => void, copyPlacement: 'footer' | 'below-title' = 'footer'): HTMLElement {
  const body = h('pre', { class: 'p2k-body', tabindex: '0' }, ...bodyNodes(card.body))
  const hasPh = body.querySelector('.p2k-ph') != null
  const label = h('span', null, L.copy)
  const btn = h('button', { class: 'btn p2k-copy', type: 'button' }, glyph(COPY_ICON), label)
  const status = h('span', { class: 'p2k-status', role: 'status' })
  let timer = 0
  let attempt = 0
  onCleanup?.(() => {
    attempt++
    clearTimeout(timer)
  })
  btn.addEventListener('click', async () => {
    const current = ++attempt
    const how = await copyText(card.body, body)
    if (current !== attempt || !body.isConnected) return
    clearTimeout(timer)
    btn.classList.toggle('done', how === 'copied')
    btn.replaceChildren(glyph(how === 'copied' ? DONE_ICON : COPY_ICON), label)
    label.textContent = how === 'copied' ? L.copied : L.copy
    status.textContent = how === 'copied' ? L.copied : L.copySelected
    status.classList.toggle('visually-hidden', how === 'copied') // the button already says it
    timer = window.setTimeout(() => {
      btn.classList.remove('done')
      btn.replaceChildren(glyph(COPY_ICON), label)
      label.textContent = L.copy
      status.textContent = ''
    }, 2400)
  })
  return h('article', { class: 'p2k', 'data-type': card.type },
    h('span', { class: 'p2k-seal', 'aria-hidden': 'true' }),
    h('p', { class: 'p2-eyebrow' }, `${L.takeaway} · ${L.takeawayTypes[card.type]}`),
    h('h3', { class: 'p2k-title' }, card.title),
    copyPlacement === 'below-title' ? h('div', { class: 'tk-copy-row' }, btn, status) : null,
    body,
    card.note ? h('p', { class: 'p2k-note' }, card.note) : null,
    h('div', { class: 'p2k-foot' },
      hasPh ? h('span', { class: 'p2k-hint' }, h('mark', { class: 'p2k-ph', 'aria-hidden': 'true' }, '[ ]'), L.placeholderHint) : null,
      card.source || card.asOf
        ? h('span', { class: 'p2k-meta' }, card.asOf ? `${L.asOf} ${viDate(card.asOf)}` : null, card.source ? sourceButton(card.source, card.asOf) : null)
        : null,
      extra ?? null,
      copyPlacement === 'footer' ? btn : null,
      copyPlacement === 'footer' ? status : null))
}

/**
 * A take-away folded into a small paper slip with a red seal (audit v3 F: no card opening over a third of the scene by
 * itself). Touching the slip unfolds the card(s) in a serene, viewport-centred Washi paper modal mounted on document.body
 * so no scene container, transform, header or footer can ever clip the top or bottom of the card on any screen size.
 * ×, Esc, or tapping the mist backdrop folds it back and returns focus to the slip.
 */
export function foldedTakeaway(cards: Takeaway[], onCleanup: (fn: () => void) => void): HTMLElement {
  const title = cards.length > 1 ? `${cards[0].title} +${cards.length - 1}` : (cards[0]?.title ?? '')
  const closeBtn = h('button', { class: 'p2k-modal-x', type: 'button', 'aria-label': L.close, onClick: () => toggle(false) }, '×')
  const panel = h('div', { class: 'p2k-panel p2k-modal-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'p2k-modal-bar' },
      h('span', { class: 'p2-eyebrow p2k-modal-eyebrow' }, cards.length > 1 ? `${L.takeaway} (${cards.length})` : L.takeaway),
      closeBtn),
    h('div', { class: 'p2k-modal-cards' }, ...cards.map((c) => takeaway(c, null, onCleanup))))
  const modal = h('div', { class: 'p2k-modal', hidden: true }, panel)
  modal.addEventListener('click', (e) => {
    if (e.target === modal) toggle(false)
  })
  const slip = h('button', { class: 'p2k-slip', type: 'button', 'aria-expanded': 'false' },
    s('svg', { class: 'p2k-slip-art', viewBox: '0 0 44 34', 'aria-hidden': 'true' },
      s('path', { class: 'p2k-slip-paper', d: 'M4 6.5L35.5 3.5L40 27L8 30.5Z' }),
      s('path', { class: 'p2k-slip-fold', d: 'M6.2 18.4L37.6 15.2' }),
      s('rect', { class: 'p2k-slip-seal', x: 27, y: 19, width: 7, height: 8.5, rx: 0.8, transform: 'rotate(-6 30.5 23)' })),
    h('span', { class: 'p2k-slip-text' }, h('span', { class: 'p2-eyebrow' }, L.takeaway), h('span', { class: 'p2k-slip-title' }, title)))
  const root = h('div', { class: 'p2k-fold' }, slip)
  let isOpen = false
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && isOpen && (e.preventDefault(), toggle(false))
  addEventListener('keydown', onKey)
  onCleanup(() => {
    removeEventListener('keydown', onKey)
    modal.remove()
  })
  function toggle(open = !isOpen) {
    if (open === isOpen) return
    isOpen = open
    modal.hidden = !open
    root.classList.toggle('is-open', open)
    slip.setAttribute('aria-expanded', String(open))
    if (open) {
      if (!modal.isConnected) document.body.append(modal)
      ;(panel.querySelector('.p2k-modal-cards') as HTMLElement | null)?.scrollTo(0, 0)
      ;(panel.querySelector('.p2k-copy') as HTMLElement | null)?.focus({ preventScroll: true })
    } else {
      modal.remove()
      slip.focus({ preventScroll: true })
    }
  }
  slip.addEventListener('click', () => toggle())
  return root
}
