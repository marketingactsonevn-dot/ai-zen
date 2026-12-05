/**
 * Zero-dependency bridge so main.ts and station.ts can flush an idle pooled WebGLRenderer
 * on route / non-3D scene changes without statically pulling Three.js into the entry bundle.
 */

let flusher: (() => void) | null = null

export function registerStageFlush(fn: () => void) {
  flusher = fn
}

export function releasePooledStage() {
  flusher?.()
}
