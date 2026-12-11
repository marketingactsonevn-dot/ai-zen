import { fill, h } from '../core/dom'
import { L, PARTS, SITE, stationsOfPart } from '../core/content'
import { onMotionPreference, onPrefs, prefs, setQuality, setReduceMotion, setSound, setTheme } from '../core/prefs'
import { progress } from '../core/progress'
import { chime } from '../core/sound'
import { icon } from './icons'
import { brandMark } from './brush'
import { crossBridge } from './moon-garden'

const crumb = h('a', { class: 'crumb', href: '#/vuon' })
let part = 1 // the part being viewed: its map is the crumb target and the counter counts its stations
let syncPart = () => {}

/** Set by the router: Part 2 map / stations 19–39 = 2, everything else (intro, glossary, exam…) = 1. */
export function setPart(p: number) {
  part = p
  crumb.href = PARTS.find((x) => x.id === p)?.route ?? '#/vuon'
  syncPart()
}

/** Station label next to the brand ("01  AI là gì?"); null on the map. */
export function setCrumb(text: string | null) {
  crumb.textContent = text ?? ''
  crumb.hidden = !text
  crumb.title = L.backToMap
}

export function topbar(): HTMLElement {
  const en = __LOCALE__ === 'en'
  const themeBtn = h('button', { class: 'settings-option', type: 'button', onClick: () => setTheme(prefs.theme === 'dark' ? 'light' : 'dark') })
  const soundBtn = h('button', { class: 'settings-option', type: 'button', onClick: () => (setSound(!prefs.sound), chime('soft')) })
  const qualityBtn = h('button', { class: 'settings-option', type: 'button', onClick: () => setQuality(prefs.quality === 'high' ? 'low' : 'high') })
  const menu = SITE.settings
  const motionBtn = h('button', { class: 'settings-option settings-motion', 'aria-label': menu.motionToggle,
    type: 'button', onClick: () => setReduceMotion(!prefs.motionReducedByUser) })
  const settingsTitle = menu.title
  const settingsBtn = h('button', { class: 'settings-trigger', type: 'button', 'aria-label': settingsTitle, 'aria-expanded': 'false', 'aria-controls': 'zen-settings' })
  const settingsPanel = h('div', { class: 'settings-panel', id: 'zen-settings', role: 'group', 'aria-label': settingsTitle, hidden: true })
  const settings = h('div', { class: 'settings' }, settingsBtn, settingsPanel)
  const closeSettings = (restoreFocus = false) => {
    settingsPanel.hidden = true
    settingsBtn.setAttribute('aria-expanded', 'false')
    if (restoreFocus) settingsBtn.focus()
  }
  settingsBtn.addEventListener('click', () => {
    const open = settingsPanel.hidden
    settingsPanel.hidden = !open
    if (open) settingsBtn.focus({ preventScroll: true })
    settingsBtn.setAttribute('aria-expanded', String(open))
  })
  // The panel is non-modal: Tab follows the normal order; Escape and a click elsewhere dismiss it.
  settings.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !settingsPanel.hidden) {
      e.preventDefault()
      e.stopPropagation()
      closeSettings(true)
    }
    if (!settingsPanel.hidden) e.stopPropagation()
  })
  // On touch Safari, tapping an option can leave focus on the document.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || settingsPanel.hidden) return
    e.preventDefault()
    closeSettings(true)
  })
  settings.addEventListener('focusout', (e) => {
    if (e.relatedTarget instanceof Node && !settings.contains(e.relatedTarget)) closeSettings()
  })
  document.addEventListener('pointerdown', (e) => {
    if (!settingsPanel.hidden && e.target instanceof Node && !settings.contains(e.target)) closeSettings()
  })
  addEventListener('hashchange', () => closeSettings())
  const count = h('span', { class: 'pcount', role: 'status' })
  // "I · II · III": the gardens, the one being viewed marked aria-current
  const partNames = [menu.dayGarden, menu.moonGarden, menu.dawnGarden]
  const partLinks = PARTS.map((pt, i) => {
    const no = 'I'.repeat(i + 1)
    const a = h('a', { class: 'icon-btn lang part-link', href: pt.route, 'aria-label': `${no} · ${pt.name}`, title: pt.name }, no, h('span', { class: 'part-name' }, ` · ${partNames[i]}`))
    // to the other garden: the same "trăng lên" crossing as the bridge
    a.addEventListener('click', (e) => {
      if (pt.id === part || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      crossBridge(pt.route, pt.id as 1 | 2 | 3, document.activeElement === a)
    })
    return a
  })
  const partSwitch = h('nav', { class: 'part-switch', 'aria-label': L.part },
    ...partLinks.flatMap((a, i) => (i ? [h('span', { 'aria-hidden': 'true' }, '·'), a] : [a])))

  const syncCount = () => {
    const sts = stationsOfPart(part)
    const progressLabel = part >= 2 ? menu.visited : L.progress
    const visited = sts.filter((st) => progress.isVisited(st.id)).length
    count.textContent = fill(progressLabel, { n: visited, total: sts.length })
    count.style.setProperty('--route-progress', String(sts.length ? visited / sts.length : 0))
    partLinks.forEach((a, i) => (PARTS[i].id === part ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
  }
  const label = (b: HTMLElement, text: string) => (b.setAttribute('aria-label', text), (b.title = text))
  const option = (b: HTMLElement, glyph: string, name: string, value: string) => {
    b.replaceChildren(icon(glyph), h('span', { class: 'settings-option-name' }, name), h('span', { class: 'settings-option-value' }, value))
  }
  const syncMotion = () => {
    option(motionBtn, 'motion', menu.motion, prefs.motionReducedByUser ? menu.motionReduced : menu.motionDevice)
    motionBtn.setAttribute('aria-pressed', String(prefs.motionReducedByUser))
  }
  const sync = () => {
    const dark = prefs.theme === 'dark'
    option(themeBtn, dark ? 'moon' : 'sun', menu.appearance, dark ? menu.night : menu.day)
    label(themeBtn, dark ? L.themeToLight : L.themeToDark)
    option(soundBtn, prefs.sound ? 'soundOn' : 'soundOff', menu.sound, prefs.sound ? menu.on : menu.off)
    soundBtn.setAttribute('aria-pressed', String(prefs.sound))
    label(soundBtn, prefs.sound ? L.soundOff : L.soundOn)
    const high = prefs.quality === 'high'
    option(qualityBtn, high ? 'leafHigh' : 'leafLow', menu.graphics, high ? menu.detailed : menu.light)
    label(qualityBtn, high ? L.qualityHigh : L.qualityLow)
    settingsBtn.replaceChildren(icon(high ? 'leafHigh' : 'leafLow'), h('span', { class: 'settings-trigger-label' }, settingsTitle), h('span', { class: 'settings-quality' }, high ? L.qualityShortHigh : L.qualityShortLow))
    syncCount()
  }
  syncPart = syncCount
  progress.onChange(syncCount)
  onPrefs(sync)
  onMotionPreference(syncMotion)
  sync()
  syncMotion()
  setCrumb(null)

  // Offline editions live side by side. The English web build lives in /en/.
  const otherBase = import.meta.env.MODE === 'offline'
    ? (en ? './AI-Zen.html' : './AI-Zen-English.html')
    : import.meta.env.DEV ? (en ? 'http://localhost:5179/' : 'http://localhost:5180/') : en ? '../' : './en/'
  const otherName = menu.otherLanguage
  const lang = h('a', { class: 'settings-option settings-language', href: otherBase + location.hash, hreflang: en ? 'vi' : 'en', lang: en ? 'vi' : 'en', 'aria-label': otherName, title: otherName }, h('span', { class: 'settings-lang-code', 'aria-hidden': 'true' }, en ? 'VI' : 'EN'), h('span', { class: 'settings-option-name' }, menu.language), h('span', { class: 'settings-option-value' }, otherName))
  const syncLanguage = () => { lang.href = otherBase + location.hash }
  addEventListener('hashchange', syncLanguage)
  // Scene navigation uses replaceState, so refresh for context-menu / modified clicks too.
  lang.addEventListener('pointerdown', syncLanguage)
  lang.addEventListener('focus', syncLanguage)
  lang.addEventListener('click', (e) => {
    syncLanguage()
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    location.href = otherBase + location.hash
  })
  settingsPanel.append(
    h('p', { class: 'settings-heading' }, settingsTitle),
    themeBtn, soundBtn, motionBtn, qualityBtn,
    h('p', { class: 'settings-note' }, menu.graphicsHint),
    lang)

  return h('header', { class: 'topbar' },
    h('a', { class: 'brand', href: '#/', 'aria-label': `${SITE.title} — ${L.home}` }, brandMark(), h('span', { class: 'brand-name' }, SITE.title)),
    crumb,
    h('div', { class: 'tools' }, count, partSwitch, settings))
}
