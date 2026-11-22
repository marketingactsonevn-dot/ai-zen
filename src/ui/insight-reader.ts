import { h } from '../core/dom'
import { L } from '../core/content'

/** A short screen can keep the illustration visible and still offer the entire reading. */
export function insightReader(box: HTMLElement, foot: HTMLElement, content: () => HTMLElement[]) {
  const open = h('button', { class: 'insight-read-on', type: 'button', hidden: true, 'aria-haspopup': 'dialog' }, L.readFull)
  foot.insertBefore(open, foot.querySelector('.scene-prompt'))
  let dialog: HTMLDialogElement | undefined
  open.addEventListener('click', () => {
    const close = h('button', { type: 'button', class: 'insight-reader-close', autofocus: true }, L.close)
    dialog = h('dialog', { class: 'insight-reader', 'aria-label': L.readFull },
      h('div', { class: 'insight-reader-bar' }, h('span', null, L.moreP2), close), ...content())
    const sheet = dialog
    close.addEventListener('click', () => sheet.close())
    sheet.addEventListener('close', () => { sheet.remove(); dialog = undefined }, { once: true })
    document.body.append(sheet)
    sheet.showModal()
  })
  const update = () => {
    const inFooter = box.parentElement === foot
    const clipped = inFooter && box.scrollHeight > box.clientHeight + 3
    open.hidden = !clipped
    if (inFooter) box.tabIndex = clipped ? 0 : -1
  }
  const observer = new ResizeObserver(update)
  observer.observe(box)
  Array.from(box.children).forEach(child => observer.observe(child))
  update()
  return () => {
    observer.disconnect()
    dialog?.remove()
    open.remove()
  }
}
