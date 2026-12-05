/**
 * Pre-baked seamless PNG material grain tiles (washi paper, dark ink, moon mist, cedar wood, fibers).
 * Synthesized once on a tiny offscreen 2D canvas (< 3 ms at boot) and exposed as CSS custom properties
 * (`--grain-ink`, `--grain-moon`, `--grain-warm`, `--grain-wood-h`, `--grain-wood-v`, `--grain-fibre-moon`).
 * Replaces 78 inline `data:image/svg+xml` `<feTurbulence>` CSS filters with native decoded GPU bitmaps.
 */

function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeTile(
  w: number,
  h: number,
  seed: number,
  rgb: readonly [number, number, number],
  maxAlpha: number,
  mode: 'speckle' | 'woodH' | 'woodV',
): string {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const g = cv.getContext('2d')
  if (!g) return 'none'

  const img = g.createImageData(w, h)
  const d = img.data
  const rand = mulberry(seed)
  const [r, gr, b] = rgb

  if (mode === 'speckle') {
    for (let i = 0; i < w * h; i++) {
      const n = (rand() + rand()) * 0.5
      if (n < 0.56) continue
      const a = Math.round(((n - 0.56) / 0.44) * maxAlpha * 255)
      const p = i * 4
      d[p] = r
      d[p + 1] = gr
      d[p + 2] = b
      d[p + 3] = a
    }
  } else if (mode === 'woodH') {
    // Seamless horizontal washi / cedar grain bands
    for (let y = 0; y < h; y++) {
      const rowBias = (rand() + rand()) * 0.5
      const streak = rowBias > 0.52 ? (rowBias - 0.52) / 0.48 : 0
      for (let x = 0; x < w; x++) {
        const wave = 0.65 + 0.35 * Math.sin((x / w) * Math.PI * 2 * 3 + y * 0.27)
        const v = streak * wave * 0.78 + rand() * 0.22
        if (v < 0.34) continue
        const a = Math.round(((v - 0.34) / 0.66) * maxAlpha * 255)
        const p = (y * w + x) * 4
        d[p] = r
        d[p + 1] = gr
        d[p + 2] = b
        d[p + 3] = a
      }
    }
  } else {
    // Seamless vertical dry-brush / paper fiber streaks
    for (let x = 0; x < w; x++) {
      const colBias = (rand() + rand()) * 0.5
      const streak = colBias > 0.52 ? (colBias - 0.52) / 0.48 : 0
      for (let y = 0; y < h; y++) {
        const wave = 0.65 + 0.35 * Math.sin((y / h) * Math.PI * 2 * 3 + x * 0.25)
        const v = streak * wave * 0.78 + rand() * 0.22
        if (v < 0.34) continue
        const a = Math.round(((v - 0.34) / 0.66) * maxAlpha * 255)
        const p = (y * w + x) * 4
        d[p] = r
        d[p + 1] = gr
        d[p + 2] = b
        d[p + 3] = a
      }
    }
  }

  g.putImageData(img, 0, 0)
  return `url("${cv.toDataURL('image/png')}")`
}

let ready = false

export function initGrain() {
  if (ready || typeof document === 'undefined') return
  ready = true
  const s = document.documentElement.style
  s.setProperty('--grain-ink', makeTile(128, 128, 101, [26, 33, 56], 0.22, 'speckle'))
  s.setProperty('--grain-moon', makeTile(128, 128, 202, [218, 224, 242], 0.16, 'speckle'))
  s.setProperty('--grain-warm', makeTile(128, 128, 303, [122, 92, 48], 0.20, 'speckle'))
  s.setProperty('--grain-wood-h', makeTile(160, 96, 404, [66, 52, 36], 0.20, 'woodH'))
  s.setProperty('--grain-wood-v', makeTile(96, 160, 505, [38, 42, 58], 0.20, 'woodV'))
  s.setProperty('--grain-fibre-moon', makeTile(160, 96, 606, [212, 220, 240], 0.15, 'woodH'))
}
