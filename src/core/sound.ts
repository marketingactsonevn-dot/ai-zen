import { prefs, onPrefs } from './prefs'
import tap from '../assets/audio/touch.mp3'
import soft from '../assets/audio/paper.mp3'
import ok from '../assets/audio/right.mp3'
import low from '../assets/audio/retry.mp3'
import finish from '../assets/audio/end.mp3'

const cues = { tap, soft, ok, low, finish }
let cue: HTMLAudioElement | undefined
let lesson: HTMLAudioElement | undefined

export function stopCue() {
  cue?.pause()
}

/** A single interface channel keeps repeated clicks from stacking up. */
export function chime(kind: keyof typeof cues = 'soft') {
  if (!prefs.sound) return
  cue ??= new Audio()
  stopCue()
  cue.src = cues[kind]
  cue.volume = lesson && !lesson.paused ? 0.12 : 0.40
  void cue.play().catch(() => {})
}

export function playLesson(track: HTMLAudioElement) {
  if (!prefs.sound) return Promise.resolve()
  if (lesson !== track) lesson?.pause()
  lesson = track
  stopCue()
  return track.play()
}

export function releaseLesson(track: HTMLAudioElement) {
  track.pause()
  if (lesson === track) lesson = undefined
}

onPrefs(() => {
  if (!prefs.sound) {
    stopCue()
    lesson?.pause()
  }
})
