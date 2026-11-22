import './popover.css'
import { h } from '../../core/dom'

let closeActive: (() => void) | null = null

/** Keep source cards above the clipped paper and projected labels in either garden. */
export function sourcePopover(btn: HTMLElement, pop: HTMLElement): HTMLElement {
  const wrap = h('span', { class: 'src p2-source' }, btn, pop)
  const native = typeof pop.showPopover === 'function'
  pop.classList.add('p2-source-pop')
  if (native) pop.setAttribute('popover', 'manual')
  pop.tabIndex = -1
  let opened = false
  let pinned = false
  let frame = 0
  let leaveTimer = 0
  let unwatch: (() => void) | null = null

  const inside = (node: EventTarget | null) => node instanceof Node && (wrap.contains(node) || pop.contains(node))
  const schedulePlace = () => {
    if (opened && !frame) frame = requestAnimationFrame(place)
  }
  function place() {
    frame = 0
    if (!opened) return
    const anchor = btn.getBoundingClientRect()
    if (!btn.isConnected || btn.closest('[inert]') || !anchor.width || !anchor.height) return close()
    const viewport = window.visualViewport
    const x = viewport?.offsetLeft ?? 0, y = viewport?.offsetTop ?? 0
    const w = viewport?.width ?? innerWidth, height = viewport?.height ?? innerHeight
    if (anchor.bottom < y || anchor.top > y + height) return close()
    const inset = 12, gap = 10
    const minX = x + inset, minY = y + inset
    const maxX = x + w - inset, maxY = y + height - inset
    const maxWidth = `${Math.max(0, maxX - minX)}px`
    if (pop.style.maxWidth !== maxWidth) pop.style.maxWidth = maxWidth
    const card = pop.getBoundingClientRect()
    const naturalHeight = pop.scrollHeight + pop.offsetHeight - pop.clientHeight
    const roomAbove = anchor.top - gap - minY, roomBelow = maxY - anchor.bottom - gap
    const fitsRight = anchor.right + gap + card.width <= maxX
    const fitsLeft = anchor.left - gap - card.width >= minX
    const sideways = naturalHeight > Math.max(roomAbove, roomBelow) && (fitsRight || fitsLeft)
    const above = naturalHeight <= roomAbove || (naturalHeight > roomBelow && roomAbove >= roomBelow)
    pop.dataset.side = sideways ? fitsRight ? 'right' : 'left' : above ? 'above' : 'below'
    const limit = Math.max(1, Math.floor(sideways ? maxY - minY : above ? roomAbove : roomBelow))
    const maxHeight = `${limit}px`
    if (pop.style.maxHeight !== maxHeight) pop.style.maxHeight = maxHeight
    const shownHeight = Math.min(limit, naturalHeight)
    const left = sideways ? (fitsRight ? anchor.right + gap : anchor.left - gap - card.width)
      : Math.max(minX, Math.min(anchor.left + (anchor.width - card.width) / 2, maxX - card.width))
    const top = sideways ? Math.max(minY, Math.min(anchor.top + (anchor.height - shownHeight) / 2, maxY - shownHeight))
      : above ? anchor.top - gap - shownHeight : anchor.bottom + gap
    const l = `${Math.round(left)}px`, t = `${Math.round(top)}px`
    if (pop.style.left !== l) pop.style.left = l
    if (pop.style.top !== t) pop.style.top = t
  }
  function watch() {
    // Projected labels move by inline transforms. Observe those changes instead
    // of measuring two elements on every frame while someone reads a still card.
    const motion = new MutationObserver(schedulePlace)
    for (let node: Element | null = btn; node; node = node.parentElement) {
      motion.observe(node, { attributes: true, attributeFilter: ['style', 'class', 'inert', 'hidden'] })
    }
    const removed = new MutationObserver(() => { if (!btn.isConnected) close() })
    removed.observe(document.body, { childList: true, subtree: true })
    const resized = new ResizeObserver(schedulePlace)
    resized.observe(btn)
    resized.observe(pop)
    document.addEventListener('scroll', schedulePlace, true)
    document.addEventListener('transitionend', schedulePlace, true)
    window.addEventListener('resize', schedulePlace)
    const viewport = window.visualViewport
    viewport?.addEventListener('resize', schedulePlace)
    viewport?.addEventListener('scroll', schedulePlace)
    unwatch = () => {
      motion.disconnect()
      removed.disconnect()
      resized.disconnect()
      document.removeEventListener('scroll', schedulePlace, true)
      document.removeEventListener('transitionend', schedulePlace, true)
      window.removeEventListener('resize', schedulePlace)
      viewport?.removeEventListener('resize', schedulePlace)
      viewport?.removeEventListener('scroll', schedulePlace)
    }
  }
  function outside(e: PointerEvent) {
    if (!inside(e.target)) close()
  }
  function escape(e: KeyboardEvent) {
    if (e.key !== 'Escape') return
    e.preventDefault()
    e.stopPropagation()
    if (pop.contains(document.activeElement)) btn.focus({ preventScroll: true })
    close()
  }
  function close() {
    if (!opened) return
    opened = false
    pinned = false
    cancelAnimationFrame(frame)
    frame = 0
    unwatch?.()
    unwatch = null
    clearTimeout(leaveTimer)
    delete pop.dataset.open
    wrap.classList.remove('open')
    btn.setAttribute('aria-expanded', 'false')
    if (native && pop.matches(':popover-open')) pop.hidePopover()
    if (!native) {
      if (wrap.isConnected) wrap.append(pop)
      else pop.remove()
    }
    document.removeEventListener('pointerdown', outside, true)
    document.removeEventListener('keydown', escape, true)
    if (closeActive === close) closeActive = null
  }
  function open() {
    clearTimeout(leaveTimer)
    if (opened || !btn.isConnected) return
    closeActive?.()
    closeActive = close
    opened = true
    wrap.classList.add('open')
    btn.setAttribute('aria-expanded', 'true')
    pop.dataset.open = ''
    if (native) pop.showPopover()
    else document.body.append(pop)
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', escape, true)
    place()
    if (opened) watch()
  }
  function leave() {
    clearTimeout(leaveTimer)
    leaveTimer = window.setTimeout(() => {
      if (!pinned && !inside(document.activeElement) && !wrap.matches(':hover') && !pop.matches(':hover')) close()
    }, 250)
  }
  wrap.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open() })
  wrap.addEventListener('pointerleave', leave)
  wrap.addEventListener('focusout', e => { if (e.relatedTarget && !inside(e.relatedTarget)) close(); else leave() })
  btn.addEventListener('focus', open)
  btn.addEventListener('click', e => {
    e.stopPropagation()
    if (pinned) close()
    else { open(); pinned = true }
  })
  pop.addEventListener('pointerenter', () => clearTimeout(leaveTimer))
  pop.addEventListener('pointerleave', leave)
  pop.addEventListener('focusout', e => { if (e.relatedTarget && !inside(e.relatedTarget)) close(); else leave() })
  pop.addEventListener('pointerdown', e => {
    e.stopPropagation()
    if (!(e.target as Element).closest('a, button, input, select, textarea')) pop.focus({ preventScroll: true })
  })
  pop.addEventListener('click', e => e.stopPropagation())
  pop.addEventListener('toggle', () => { if (native && opened && !pop.matches(':popover-open')) close() })
  return wrap
}
