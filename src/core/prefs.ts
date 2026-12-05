import { load, save } from './store'

export type Theme = 'light' | 'dark'
export type Quality = 'high' | 'low'

const mqDark = matchMedia('(prefers-color-scheme: dark)')
const mqReduce = matchMedia('(prefers-reduced-motion: reduce)')
// Read the live query on change. Frame loops can read this snapshot without polling MediaQueryList.
let systemReduced = mqReduce.matches
const coarse = matchMedia('(pointer: coarse)').matches
const weakDevice = coarse || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) < 4

// Saved preferences can outlive older versions or contain manually edited/invalid JSON values.
const storedTheme = load<unknown>('theme', 'auto')
const storedQuality = load<unknown>('quality', null)
const state = {
  theme: (storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : 'auto') as Theme | 'auto',
  sound: load<unknown>('sound', false) === true, // muted by default
  reduceMotion: load<unknown>('reduceMotion', false) === true,
  /** null = the viewer never chose; the device decides, and auto-low (spec A.8) may lower it for this session */
  quality: (storedQuality === 'high' || storedQuality === 'low' ? storedQuality : null) as Quality | null,
}
let autoLow = (() => {
  try {
    return sessionStorage.getItem('aizen:autoLow') === '1'
  } catch {
    return false
  }
})()

const listeners = new Set<() => void>()
const motionListeners = new Set<() => void>()

export const prefs = {
  get theme(): Theme {
    return state.theme === 'auto' ? (mqDark.matches ? 'dark' : 'light') : state.theme
  },
  get sound() {
    return state.sound
  },
  get quality(): Quality {
    return state.quality ?? (weakDevice || autoLow ? 'low' : 'high')
  },
  /** The viewer picked a quality themselves (it wins over auto-low). */
  get qualityChosen() {
    return state.quality != null
  },
  get reduced() {
    return state.reduceMotion || systemReduced
  },
  get motionReducedByUser() {
    return state.reduceMotion
  },
  /** Calm motion (touch screens, quality=low): transitions use opacity + transform only, never filters. */
  get calm() {
    return coarse || prefs.quality === 'low'
  },
}

export function setTheme(t: Theme) {
  state.theme = t
  save('theme', t)
  apply()
}
export function setSound(on: boolean) {
  state.sound = on
  save('sound', on)
  apply()
}
export function setReduceMotion(on: boolean) {
  state.reduceMotion = on
  save('reduceMotion', on)
  syncMotion()
}

export function onMotionPreference(fn: () => void) {
  motionListeners.add(fn)
  return () => void motionListeners.delete(fn)
}

function syncMotion() {
  document.documentElement.dataset.motion = prefs.reduced ? 'reduced' : 'standard'
  motionListeners.forEach(fn => fn())
}
const choiceListeners = new Set<() => void>()
export function setQuality(q: Quality) {
  state.quality = q
  save('quality', q)
  apply()
  choiceListeners.forEach((f) => f())
}
/** The viewer changed quality themselves (main re-mounts the scene for it; auto-low does not). */
export function onQualityChoice(fn: () => void) {
  choiceListeners.add(fn)
  return () => void choiceListeners.delete(fn)
}
/** The device struggled: lower CSS effects and active canvas DPR now; rebuild lighter geometry on the next scene. */
export function setAutoLow(): boolean {
  if (state.quality != null || autoLow) return false
  autoLow = true
  try {
    sessionStorage.setItem('aizen:autoLow', '1')
  } catch {
    /* lasts until reload */
  }
  apply()
  return true
}

/** Subscribe to theme/sound/quality changes (canvas scenes re-read CSS colours here). */
export function onPrefs(fn: () => void) {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

export function apply() {
  const d = document.documentElement.dataset
  d.theme = prefs.theme
  d.quality = prefs.quality
  d.motion = prefs.reduced ? 'reduced' : 'standard'
  listeners.forEach((f) => f())
}

mqDark.addEventListener('change', apply)
mqReduce.addEventListener('change', event => {
  systemReduced = event.matches
  syncMotion()
})

/** Read a design token, e.g. cssVar('--moss'). */
export function cssVar(name: string, el: Element = document.documentElement): string {
  return getComputedStyle(el).getPropertyValue(name).trim()
}
