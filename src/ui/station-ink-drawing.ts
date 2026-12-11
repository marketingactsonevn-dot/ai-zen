export type InkPage = 'entry' | 'quiz' | 'recap'
type Palette = { ink: string; soft: string; wash: string; sage: string; indigo: string; vermilion: string; gold: string; paper: string }
type Draw = () => void
type Bounds = readonly [number, number, number, number]

export function grain(seed: number) {
  const value = Math.sin(78.23 + seed * 126.13) * 47521.253
  return value - Math.floor(value)
}

/** Brushes share the app's warm ink, blue-grey washes and a single seal color.
 * The design space stays fixed so the same original strokes resolve at every DPR. */
export class Ink {
  constructor(readonly g: CanvasRenderingContext2D, readonly c: Palette) {}
  at(x: number, y: number, scale: number, draw: Draw, angle = 0) {
    this.g.save()
    this.g.translate(x, y)
    this.g.rotate(angle)
    this.g.scale(scale, scale)
    draw()
    this.g.restore()
  }
  fill(path: string, color = this.c.wash, opacity = 1) {
    this.g.save()
    this.g.globalAlpha *= opacity
    this.g.fillStyle = color
    this.g.fill(new Path2D(path))
    this.g.restore()
  }
  line(path: string, color = this.c.ink, width = 1.65, opacity = 1) {
    this.g.save()
    this.g.globalAlpha *= opacity
    this.g.strokeStyle = color
    this.g.lineWidth = width
    this.g.lineJoin = 'round'
    this.g.lineCap = 'round'
    this.g.stroke(new Path2D(path))
    this.g.restore()
  }
  oval(x: number, y: number, rx: number, ry: number, color: string, opacity = 1) {
    this.g.save()
    this.g.globalAlpha *= opacity
    this.g.fillStyle = color
    this.g.beginPath()
    this.g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    this.g.fill()
    this.g.restore()
  }
  brush(path: string, color = this.c.ink, width = 3, opacity = 1) {
    const g = this.g
    const shape = new Path2D(path)
    g.save()
    g.lineJoin = g.lineCap = 'round'
    g.strokeStyle = color
    const alpha = g.globalAlpha * opacity
    g.lineWidth = width + 1.8
    g.globalAlpha = alpha * .13
    g.stroke(shape)
    g.lineWidth = width * .9
    g.globalAlpha = alpha * .70
    g.stroke(shape)
    // A few longer hairs keep their ink after the body of the brush has lifted.
    g.translate(width * .18, -width * .16)
    g.lineWidth = Math.max(.36, width * .3)
    g.setLineDash([4 * width, .55 * width, 1.6 * width, .36 * width])
    g.globalAlpha = alpha * .79
    g.stroke(shape)
    g.restore()
  }
  wash(path: string, color: string, opacity = .32) {
    const shape = new Path2D(path), g = this.g
    g.save()
    const alpha = g.globalAlpha * opacity
    g.fillStyle = g.strokeStyle = color
    g.globalAlpha = alpha * .94
    g.fill(shape)
    g.translate(.72, 1.04)
    g.globalAlpha = alpha * .48
    g.fill(shape)
    // Pigment gathers against the lower edge of a drying wash.
    g.clip(shape)
    g.translate(-.9, -1.45)
    g.lineWidth = 2.15
    g.lineJoin = 'round'
    g.globalAlpha = alpha * .60
    g.stroke(shape)
    g.restore()
  }
  /** Directional fibres and grain stay inside the material, at the scale of the object. */
  surface(path: string, bounds: Bounds, material: 'wood' | 'paper' | 'glaze' | 'metal' | 'glass') {
    const g = this.g, c = this.c
    const [x, y, w, h] = bounds
    g.save()
    g.clip(new Path2D(path), 'evenodd')
    g.translate(x, y)
    g.scale(w / 100, h / 100)
    const light = '#fff1d9', shade = '#253642'
    const gloss = material === 'glass' || material === 'metal' || material === 'glaze'
    const wash = g.createLinearGradient(0, 4, 97, 75)
    wash.addColorStop(0, light + (gloss ? '55' : '28'))
    wash.addColorStop(.32, light + '08')
    wash.addColorStop(.76, shade + (gloss ? '30' : '21'))
    wash.addColorStop(1, shade + '0d')
    g.fillStyle = wash
    g.fillRect(-1, -1, 102, 102)
    if (material === 'wood') {
      g.strokeStyle = c.ink
      g.lineWidth = .38
      g.globalAlpha *= .28
      g.beginPath()
      for (let j = 0; j < 14; j++) {
        const yy = j * 8 - 8
        const bend = Math.max(0, 13 - Math.abs(yy - 48) * .36)
        g.moveTo(-3, yy + 8)
        g.bezierCurveTo(26, yy + 4, 39, yy - bend - 2, 54, yy - bend)
        g.bezierCurveTo(69, yy - bend, 78, yy + 4, 103, yy - 6)
      }
      g.stroke()
      this.line('M35 43q13-12 24-7q-12 13-24 7Z', c.ink, .75, .82)
    } else if (material === 'paper') {
      g.beginPath()
      g.strokeStyle = c.soft
      g.globalAlpha *= .27
      g.lineWidth = .36
      for (let n = 1; n < 82; n++) {
        const xx = 100 * grain(n * 16.1), yy = 100 * grain(n * 3.72)
        g.moveTo(xx, yy)
        g.quadraticCurveTo(xx + 1.4, yy - 1.2, xx + 2 + 2.7 * grain(n), yy - .5)
      }
      g.stroke()
    } else if (material === 'glaze') {
      const sheen = g.createRadialGradient(28, 32, 1, 28, 34, 49)
      sheen.addColorStop(0, light + '63')
      sheen.addColorStop(.34, light + '20')
      sheen.addColorStop(1, light + '00')
      g.fillStyle = sheen
      g.fillRect(0, 0, 100, 100)
      this.line('M11 47Q15 30 28 23', light, 1.5, .57)
      this.line('M33 21l4-1', light, .85, .47)
    } else if (material === 'metal') {
      const glint = g.createLinearGradient(0, 8, 34, 100)
      glint.addColorStop(0, light + '05')
      glint.addColorStop(.36, light + '0b')
      glint.addColorStop(.42, light + '72')
      glint.addColorStop(.49, light + '00')
      glint.addColorStop(.7, shade + '2c')
      glint.addColorStop(1, light + '13')
      g.fillStyle = glint
      g.fillRect(0, 0, 100, 100)
      this.line('M-4 56l108-23M-3 58l55-12', light, .54, .43)
    } else {
      this.fill('M15 0H29L0 76V43ZM37 0H41L0 100V91Z', light, .37)
      this.line('M0 95L40 0', light, .72, .46)
    }
    g.restore()
  }
  hatch(shape: string, bounds: [number, number, number, number], color: string, slope = .75, spacing = 6) {
    this.g.save()
    this.g.clip(new Path2D(shape))
    const [x,y,w,h] = bounds
    for (let row = y - w * Math.abs(slope); row < y+h+w*Math.abs(slope); row += spacing) {
      this.line(`M${x} ${row}l${w} ${w*slope}`,color, .8, .23+grain(row*4)*.16)
    }
    this.g.restore()
  }
  dust(x: number, y: number, rx: number, ry: number, color = this.c.soft, seed = 1, count = 85) {
    for (let i=0;i<count;i++) {
      const angle = grain(seed + i*13) * Math.PI*2
      const d = Math.sqrt(grain(seed + i*7.4))
      const dot = .38 + grain(i*4.2+seed) * .96
      this.oval(x+rx*d*Math.cos(angle),y+ry*d*Math.sin(angle),dot,dot*.87,color,.12+grain(i*5)*.28)
    }
  }
  thread(path: string, color = this.c.vermilion) {
    this.line(path,color,1.44,.85)
    this.g.save()
    this.g.translate(0,1.23)
    this.line(path,color,.7,.31)
    this.g.restore()
  }
}

export function stationPalette(dark: boolean, moon: boolean, dawn = false): Palette {
  // Part 3 · Dawn: plum ink, lilac washes, a peach sun
  if (dawn) return dark
    ? { ink: '#f4e6e0', soft: '#c2a9c4', wash: '#6a4c78', sage: '#7fa08a', indigo: '#a08ccc', vermilion: '#ec7455', gold: '#f6b989', paper: '#17121f' }
    : { ink: '#2c2230', soft: '#7a6886', wash: '#a593b4', sage: '#5b7a62', indigo: '#5a4f86', vermilion: '#c4462e', gold: '#e48f5e', paper: '#f5ebe6' }
  if (dark) return {
    ink: '#f3e8ce', soft: moon ? '#9cb6d6' : '#9eb89e', wash: moon ? '#3b5f8c' : '#4a6b5f',
    sage: '#6fa07e', indigo: '#6c98cc', vermilion: '#e87052', gold: '#ffd682', paper: moon ? '#0d1b33' : '#112025',
  }
  return {
    ink: '#1f2b29', soft: moon ? '#5c7696' : '#617260', wash: moon ? '#6d8bad' : '#7f9b83',
    sage: '#4d7758', indigo: '#385c82', vermilion: '#c4462e', gold: '#d89b3c', paper: '#f5eee0',
  }
}
