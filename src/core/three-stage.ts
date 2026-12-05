import * as THREE from 'three'
import { onPrefs, prefs } from './prefs'
import { counters } from './perf'
import { createLoop } from './loop'
import { registerStageFlush } from './stage-pool'

export interface Stage {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  canvas: HTMLCanvasElement
  readonly width: number
  readonly height: number
  /** Per-frame callback; t = seconds since start, dt = frame delta (0 on on-demand renders). */
  onFrame(fn: (t: number, dt: number) => void): void
  onResize(fn: (w: number, h: number) => void): void
  /** Request one frame — use after interaction when the loop is paused (reduced motion / offscreen). */
  render(): void
  dispose(): void
}

/**
 * Single warm WebGLRenderer handoff pool:
 * Switching between consecutive 3D scenes (e.g. t09/1→4 or rapid 3D station transitions) reuses the live
 * WebGL context without paying OS context creation / Metal shader cache teardown (~150-350ms).
 * Moving to any 2D scene, garden map, or after POOL_IDLE_MS releases the context back to the OS (glAlive = 0).
 */
interface PooledRenderer {
  renderer: THREE.WebGLRenderer
  antialias: boolean
  origCompileAsync: THREE.WebGLRenderer['compileAsync']
  origSetSize: THREE.WebGLRenderer['setSize']
  timer: number
}
const POOL_IDLE_MS = 120
let pooled: PooledRenderer | null = null
let pendingClaims = 0
const origMethods = new WeakMap<
  THREE.WebGLRenderer,
  { compileAsync: THREE.WebGLRenderer['compileAsync']; setSize: THREE.WebGLRenderer['setSize'] }
>()

function destroyRenderer(r: THREE.WebGLRenderer) {
  r.dispose()
  r.forceContextLoss() // return the WebGL context immediately instead of waiting for GC (spec A.9)
}

function resetRenderer(r: THREE.WebGLRenderer) {
  // Restore original instance methods if a runtime audit test monkey-patched them
  const orig = origMethods.get(r)
  if (orig) {
    r.compileAsync = orig.compileAsync
    r.setSize = orig.setSize
  }
  r.setRenderTarget(null)
  r.setScissorTest(false)
  r.autoClear = true
  r.shadowMap.enabled = false
  r.toneMapping = THREE.NoToneMapping
  r.toneMappingExposure = 1
  r.outputColorSpace = THREE.SRGBColorSpace
  r.setClearColor(0x000000, 0)
  r.clear(true, true, true)
  r.renderLists.dispose()
  r.info.reset()
  r.info.render.frame = 0
}

/** Reserve the warm pooled WebGL context across an async sliced build (e.g. inkStage). */
export function holdStagePool(): () => void {
  pendingClaims++
  let dropped = false
  return () => {
    if (dropped) return
    dropped = true
    pendingClaims = Math.max(0, pendingClaims - 1)
  }
}

/** Flush any idle pooled WebGL context immediately when entering a 2D scene or map. */
export function releasePooledStage() {
  if (!pooled || counters.stages > 0 || pendingClaims > 0) return
  clearTimeout(pooled.timer)
  const r = pooled.renderer
  pooled = null
  destroyRenderer(r)
}
registerStageFlush(releasePooledStage)

function acquireRenderer(antialias: boolean): THREE.WebGLRenderer | null {
  if (pooled) {
    clearTimeout(pooled.timer)
    const entry = pooled
    pooled = null
    const gl = entry.renderer.getContext()
    if (entry.antialias === antialias && !gl.isContextLost()) {
      resetRenderer(entry.renderer)
      return entry.renderer
    }
    destroyRenderer(entry.renderer)
  }
  try {
    const r = new THREE.WebGLRenderer({ antialias, alpha: true, powerPreference: 'high-performance' })
    origMethods.set(r, { compileAsync: r.compileAsync, setSize: r.setSize })
    return r
  } catch {
    return null
  }
}

function parkRenderer(renderer: THREE.WebGLRenderer, antialias: boolean) {
  const gl = renderer.getContext()
  if (gl.isContextLost() || counters.stages > 0) {
    destroyRenderer(renderer)
    return
  }
  resetRenderer(renderer)
  if (pooled) {
    clearTimeout(pooled.timer)
    destroyRenderer(pooled.renderer)
  }
  const orig = origMethods.get(renderer)
  const timer = window.setTimeout(() => {
    if (pooled?.renderer === renderer) releasePooledStage()
  }, POOL_IDLE_MS)
  pooled = {
    renderer,
    antialias,
    origCompileAsync: orig?.compileAsync ?? renderer.compileAsync,
    origSetSize: orig?.setSize ?? renderer.setSize,
    timer,
  }
}

/**
 * Three.js canvas that fills `host`, follows its size, pauses when offscreen or the tab is hidden,
 * and under reduced motion only renders on demand. Returns null when WebGL is unavailable.
 */
export function createStage(host: HTMLElement, opts: { fov?: number; animate?: boolean; dpr?: readonly [number, number] } = {}): Stage | null {
  const antialias = prefs.quality === 'high'
  const acquired = acquireRenderer(antialias)
  if (!acquired) return null
  const renderer = acquired
  counters.stages++
  const pixelRatio = () => Math.min(devicePixelRatio || 1, prefs.quality === 'high' ? opts.dpr?.[0] ?? 2 : opts.dpr?.[1] ?? 1.25)
  renderer.setPixelRatio(pixelRatio())
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const canvas = renderer.domElement
  canvas.className = 'stage-canvas'
  host.append(canvas)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 45, 1, 0.1, 200)
  const frames = new Set<(t: number, dt: number) => void>()
  const resizers = new Set<(w: number, h: number) => void>()
  let w = 0, h = 0, disposed = false
  const animated = opts.animate !== false

  // createLoop pauses offscreen / hidden tab / reduced motion; render() = one frame on demand (dt 0).
  // First frame: compile every shader the scene needs without blocking (KHR_parallel_shader_compile where the
  // browser has it) and draw once they are ready, instead of stalling on the first render (spec A.7).
  let shaders: 'todo' | 'compiling' | 'ready' = 'todo'
  const loop = createLoop(host, (t, dt) => {
    if (shaders === 'compiling') return
    frames.forEach((f) => f(t, dt))
    if (shaders === 'ready') return void renderer.render(scene, camera)
    shaders = 'compiling'
    // No visible frames can be produced yet. Let compilation finish instead of running scene physics,
    // DOM updates and a second rAF chain while the GPU is still preparing its first frame.
    loop.stop()
    renderer
      .compileAsync(scene, camera)
      .catch(() => {})
      .then(() => {
        if (disposed) return
        shaders = 'ready'
        if (animated) loop.start()
        loop.wake()
      })
  }, { essential: opts.animate === true })
  const render = () => {
    if (!disposed && shaders !== 'compiling') loop.wake()
  }
  const resize = (width: number, height: number) => {
    if (disposed) return
    const nextW = Math.max(1, Math.round(width))
    const nextH = Math.max(1, Math.round(height))
    // ResizeObserver always reports once after observe(). Reallocating the same drawing buffer both
    // here and at mount discards GPU work, especially on dense mobile/Retina displays.
    if (nextW === w && nextH === h) return
    w = nextW
    h = nextH
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    resizers.forEach((f) => f(w, h))
    render()
  }

  const ro = new ResizeObserver(([entry]) => resize(entry.contentRect.width, entry.contentRect.height))
  ro.observe(host)
  const initial = host.getBoundingClientRect()
  resize(initial.width, initial.height)
  const offPrefs = onPrefs(() => {
    const dpr = pixelRatio()
    if (disposed || renderer.getPixelRatio() === dpr) return
    renderer.setPixelRatio(dpr)
    // Point sprites and scissored views derive their pixel scale from the drawing buffer too.
    resizers.forEach((f) => f(w, h))
    render()
  })
  const onLost = (e: Event) => {
    e.preventDefault()
    loop.stop()
  }
  const onRestored = () => {
    if (disposed) return
    shaders = 'todo'
    if (animated) loop.start()
    render()
  }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  // Keep the intent to animate even if reduced motion is enabled at mount. createLoop pauses it and
  // resumes if the viewer later changes the OS preference.
  if (animated) loop.start()

  return {
    scene, camera, renderer, canvas,
    get width() { return w },
    get height() { return h },
    onFrame: (fn) => void frames.add(fn),
    onResize: (fn) => void resizers.add(fn),
    render,
    dispose() {
      if (disposed) return
      counters.stages--
      disposed = true
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      loop.dispose()
      ro.disconnect()
      offPrefs()
      // Hundreds of ink objects may share one geometry/material. Release each resource once, not
      // once per object, so leaving a dense scene does not repeat the same teardown work.
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      const textures = new Set<THREE.Texture>()
      const releaseTexture = (value: unknown) => {
        if (!(value instanceof THREE.Texture) || textures.has(value)) return
        textures.add(value)
        value.dispose()
      }
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry && !geometries.has(m.geometry)) {
          geometries.add(m.geometry)
          m.geometry.dispose()
        }
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
        mats.forEach((mat) => {
          if (materials.has(mat)) return
          materials.add(mat)
          Object.values(mat).forEach(releaseTexture)
          const uniforms = (mat as THREE.ShaderMaterial).uniforms
          if (uniforms) for (const uniform of Object.values(uniforms)) {
            if (Array.isArray(uniform.value)) uniform.value.forEach(releaseTexture)
            else releaseTexture(uniform.value)
          }
          mat.dispose()
        })
      })
      frames.clear()
      resizers.clear()
      canvas.remove()
      parkRenderer(renderer, antialias)
    },
  }
}
