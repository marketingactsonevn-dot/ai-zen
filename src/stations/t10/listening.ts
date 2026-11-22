import labels from '../../content/audio-ui.json'
import { h } from '../../core/dom'
import { prefs, onPrefs, setSound } from '../../core/prefs'
import { playLesson, releaseLesson } from '../../core/sound'
import type { SceneCtx } from '../types'

export function listeningDesk(ctx: SceneCtx, art: HTMLElement, credit: string, pickFirst: () => void) {
  const track = new Audio()
  track.preload = 'none'
  const button = h('button', { class: 'listen-play', type: 'button' })
  const status = h('span', { class: 'listen-status', role: 'status' })
  const panel = h('div', { class: 'listen-controls' }, button,
    h('div', { class: 'listen-caption' }, status, h('span', { class: 'listen-credit' }, credit)))
  const layout = h('div', { class: 'listen-layout' }, h('div', { class: 'listen-art' }, art), panel)
  ctx.art.append(layout)
  let name = ''
  let alive = true
  let active = false
  let seq = 0
  let unavailable = false
  function sync() {
    button.textContent = !prefs.sound ? labels.enable : active ? labels.stop : name ? labels.replay : labels.play
    status.textContent = unavailable ? labels.unavailable : active ? labels.playing + ' · ' + name : name
  }
  function stop() {
    seq++
    active = false
    track.pause()
    sync()
  }
  function play() {
    const ticket = ++seq
    unavailable = false
    active = true
    sync()
    track.currentTime = 0
    void playLesson(track).catch(() => {
      if (alive && ticket === seq) { active = false; unavailable = true; sync() }
    })
  }
  button.addEventListener('click', () => {
    if (active) return stop()
    if (!prefs.sound) setSound(true)
    if (!name) pickFirst()
    else play()
  })
  track.addEventListener('ended', stop)
  const unsub = onPrefs(() => { if (!prefs.sound) stop(); else sync() })
  ctx.onCleanup(() => {
    alive = false
    seq++
    unsub()
    track.removeEventListener('ended', stop)
    releaseLesson(track)
    track.removeAttribute('src')
    track.load()
  })
  sync()
  return (src: string, title: string) => {
    stop()
    name = title
    unavailable = false
    if (track.getAttribute('src') !== src) track.src = src
    if (prefs.sound) play()
    else sync()
  }
}
