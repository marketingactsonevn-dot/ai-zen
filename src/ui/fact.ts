import { h, nextId, viDate } from '../core/dom'
import { getSource, L, type Fact, type FactKind } from '../core/content'
import { confidenceMark } from './part2/marks'
import { sourcePopover } from './part2/popover'

export type TagKind = Exclude<FactKind, 'fact'> | 'verify'

export function tag(kind: TagKind): HTMLElement {
  return h('span', { class: `tag tag-${kind}` }, L.kinds[kind])
}

/** Small ⓘ button; hover / focus / tap reveals the source card. */
export function sourceButton(sourceId: string, asOf?: string): HTMLElement {
  const src = getSource(sourceId)
  const id = nextId('src')
  const btn = h('button', { class: 'src-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': L.openSource }, 'i')
  const title = src?.url
    ? h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer' }, src.title)
    : h('span', { class: 'src-title' }, src?.title ?? sourceId)
  const meta = [src?.publisher, viDate(src?.date)].filter(Boolean).join(' · ')
  const pop = h('span', { class: 'src-pop', id },
    h('span', { class: 'src-label' }, L.source),
    title,
    meta ? h('span', { class: 'src-meta' }, meta) : null,
    src?.note ? h('span', { class: 'src-note' }, src.note) : null,
    asOf ? h('span', { class: 'src-meta' }, `${L.asOf}: ${viDate(asOf)}`) : null,
  )
  return sourcePopover(btn, pop)
}

/** A sentence that is either plain copy (string) or a sourced Fact (adds tags + ⓘ). */
export function fact(f: Fact | string, as: 'p' | 'span' | 'li' | 'div' = 'p', cls = ''): HTMLElement {
  const el = h(as, { class: `fact ${cls}`.trim() })
  if (typeof f === 'string') {
    el.textContent = f
    return el
  }
  el.append(h('span', { class: 'fact-text' }, f.text))
  // Part 2 (B.7.3): an ink confidence mark replaces the kind tag; Part 1 keeps its tags exactly as before
  const mark = document.documentElement.dataset.part === '2' ? confidenceMark(f) : null
  if (mark) el.append(' ', sourcePopover(...mark))
  else if (f.kind && f.kind !== 'fact') el.append(' ', tag(f.kind))
  if (f.verify) el.append(' ', tag('verify'))
  el.append(' ', sourceButton(f.source, f.asOf))
  return el
}
