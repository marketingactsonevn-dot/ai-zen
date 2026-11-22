import { h } from '../core/dom'
import { onPrefs, prefs } from '../core/prefs'
import './garden-scenery.css'

type Context = CanvasRenderingContext2D
type Colors = {
  distant: string; hill: string; shade: string; ground: string; grove: string;
  stroke: string; roof: string; wood: string; wall: string; water: string; gleam: string; leaf: string; petal: string
}

const day: Colors = {
  distant: '#b9c3af', hill: '#8d9c83', shade: '#637b65', ground: '#d6cdb3', grove: '#465e4c', stroke: '#35443d',
  roof: '#444f43', wood: '#81654b', wall: '#e1c89e', water: '#8eaca7', gleam: '#f8e7b7', leaf: '#8f9d62', petal: '#ba7058',
}
const darkDay: Colors = {
  distant: '#414f43', hill: '#344a3a', shade: '#253e32', ground: '#354038', grove: '#1b392d', stroke: '#75826a',
  roof: '#20312c', wood: '#8d7660', wall: '#a48a65', water: '#364f4e', gleam: '#e2bb78', leaf: '#75865c', petal: '#be7659',
}
const moon: Colors = {
  distant: '#a5afbd', hill: '#899cae', shade: '#657c92', ground: '#b8bec5', grove: '#4f657b', stroke: '#3b4e65',
  roof: '#34475f', wood: '#74697b', wall: '#c0b5a2', water: '#7899af', gleam: '#fff1bf', leaf: '#778d8e', petal: '#a86665',
}
const darkMoon: Colors = {
  distant: '#3b4560', hill: '#283956', shade: '#182a49', ground: '#273347', grove: '#172840', stroke: '#677d96',
  roof: '#12223c', wood: '#917780', wall: '#a2998d', water: '#233e5e', gleam: '#f1ce8f', leaf: '#496b68', petal: '#956673',
}

// Each clearing has a different horizon, shoreline and subject.
const clearings = [
  { motif: 'gate', bend: .56, water: .75, hill: .26, seed: 11 },
  { motif: 'pagoda', bend: .68, water: .37, hill: .42, seed: 16 },
  { motif: 'workshop', bend: .72, water: .82, hill: .5, seed: 52 },
  { motif: 'bamboo', bend: .63, water: .55, hill: .32, seed: 19 },
  { motif: 'bridge', bend: .67, water: .68, hill: .33, seed: 10 },
  { motif: 'terrace', bend: .75, water: .42, hill: .51, seed: 83 },
  { motif: 'observatory', bend: .75, water: .3, hill: .66, seed: 24 },
  { motif: 'cave', bend: .72, water: .8, hill: .57, seed: 77 },
  { motif: 'islet', bend: .72, water: .29, hill: .38, seed: 35 },
  { motif: 'mill', bend: .69, water: .72, hill: .58, seed: 61 },
  { motif: 'pavilion', bend: .66, water: .5, hill: .45, seed: 96 },
  { motif: 'atelier', bend: .72, water: .32, hill: .5, seed: 59 },
  { motif: 'summit', bend: .61, water: .66, hill: .46, seed: 82 },
] as const
const dryClearings = new Set([1, 2, 4, 6, 7, 11, 13])

const rnd = (seed: number) => {
  const value = Math.sin(seed * 12.9898 + 7.27) * 43758.5453
  return value - Math.floor(value)
}

function fill(g: Context, path: string, color: string, alpha = 1) {
  const previous = g.globalAlpha
  g.globalAlpha = previous * alpha
  g.fillStyle = color
  g.fill(new Path2D(path))
  g.globalAlpha = previous
}

function line(g: Context, path: string, color: string, width = 1, alpha = 1) {
  const previous = g.globalAlpha
  g.globalAlpha = previous * alpha
  g.strokeStyle = color
  g.lineWidth = width
  g.stroke(new Path2D(path))
  g.globalAlpha = previous
}

function oval(g: Context, x: number, y: number, rx: number, ry: number, color: string, opacity = 1, angle = 0) {
  const previous = g.globalAlpha
  g.globalAlpha = previous * opacity
  g.beginPath()
  g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  g.fillStyle = color
  g.fill()
  g.globalAlpha = previous
}

function ridge(g: Context, w: number, y: number, height: number, peak: number, seed: number, color: string) {
  const samples = Array.from({ length: 25 }, (_, i) => {
    const x = i / 24
    const backbone = Math.exp(-Math.abs(x - peak) * 6) * .95 + Math.exp(-Math.abs(x - (peak - .39)) * 10) * .42
    const edge = .13 * Math.cos(i * .94 + seed) + .115 * rnd(seed + i * 59)
    return [x * w, y - height * (backbone + edge)]
  })
  const path = samples.reduce((d, p, i) => {
    if (!i) return `M0 ${p[1]}`
    const [x, y] = samples[i - 1]
    return d + `Q${x} ${y} ${(x + p[0]) / 2} ${(y + p[1]) / 2}`
  }, '')
  const gradient = g.createLinearGradient(0, y - height, 0, y + height * .32)
  gradient.addColorStop(0, color)
  gradient.addColorStop(.52, color + 'b1')
  gradient.addColorStop(1, color + '00')
  const silhouette = new Path2D(path + `L${w} ${samples.at(-1)![1]} V${y + height} H0Z`)
  g.fillStyle = gradient
  g.fill(silhouette)
  line(g, path, color, .6, .43)
  g.save()
  g.clip(silhouette)
  for (let i = 0; i < 13; i++) {
    const start = rnd(seed + i * 42)
    const x = w * start
    const edge = samples[Math.round(start * 24)][1]
    const direction = start > peak ? 1 : -1
    const len = w * (.024 + rnd(seed - i * 31) * .045) * direction
    const dy = height * (.06 + rnd(seed + i * 39) * .45)
    line(g,`M${x} ${edge - 2}q${len * .71} ${dy * .35} ${len} ${dy}t${len * .44} ${dy * .43}`,color,.55,.26)
  }
  g.restore()
}

function pine(g: Context, x: number, y: number, scale: number, c: Colors, seed: number, opacity = 1) {
  g.save()
  g.translate(x, y)
  g.scale(scale, Math.abs(scale))
  g.globalAlpha *= opacity
  fill(g, 'M-9 5Q3-20 2-45Q-8-69-41-89Q-15-80 6-62Q8-95 68-131Q36-104 25-80Q15-42 20-3L0 7Z', c.roof)
  line(g, 'M1 4Q15-30 10-65Q8-83 29-103M11-57Q-2-78-36-86M11-70Q32-110 87-111M18-87Q32-112 63-123', c.wood, 1.7, .86)
  const fans = [[-39,-88,57,14], [25,-105,48,12], [58,-124,45,10], [78,-111,51,13], [-10,-73,44,12], [43,-86,39,11], [21,-117,30,8]]
  fans.forEach(([baseX, baseY, sx, sy], i) => {
    for (let n = 0; n < 19; n++) {
      const x0 = baseX + (rnd(seed + i * 90 + n) - .5) * sx * 2
      const y0 = baseY + (rnd(seed + i * 290 + n * 5) - .5) * sy * 2
      const rx = 4 + rnd(seed + n * 21) * 13
      oval(g, x0, y0, rx, 1.5 + rnd(seed - n) * 3, n % 5 ? c.grove : c.leaf, .52 + rnd(n + seed) * .37, -.11)
      if (!(n % 3)) {
        line(g, `M${x0-rx} ${y0}q${rx} -4 ${rx*2} -2`, c.leaf, .58, .68)
        const tip = x0+rx*.6
        line(g, `M${tip-9} ${y0}l8 -6m-7 6l12-5m-13 5l10 1`, c.grove, .72, .67)
      }
    }
  })
  g.restore()
}

function reeds(g: Context, x: number, y: number, scale: number, c: Colors, seed: number, bamboo = false) {
  g.save()
  g.translate(x, y)
  g.scale(scale, Math.abs(scale))
  const count = bamboo ? 9 : 14
  for (let i = 0; i < count; i++) {
    const base = (rnd(seed + i) - .5) * 66
    const end = base + (rnd(seed - i * 7) - .5) * 66
    const height = (bamboo ? 80 : 32) + rnd(seed + i * 13) * (bamboo ? 104 : 46)
    line(g, `M${base} 0Q${base - 2} ${-height * .7} ${end} ${-height}`, i % 3 ? c.grove : c.leaf, bamboo ? 1.45 : .94, .58)
    for (let j = 1; j < 5; j++) {
      const xx = base + (end - base) * Math.pow(j / 5, 2)
      const yy = -height * j / 5
      const sign = (i + j) % 2 ? -1 : 1
      fill(g, `M${xx} ${yy}q${sign * 9} -14 ${sign * (bamboo ? 29 : 20)} -10q${sign * -14} -2 ${sign * (bamboo ? -29 : -20)} 10z`, c.leaf, .71)
    }
  }
  g.restore()
}

function lantern(g: Context, x: number, y: number, c: Colors, lit: boolean, scale = 1) {
  g.save()
  g.translate(x,y)
  g.scale(scale,scale)
  if (lit) {
    const light = g.createRadialGradient(0,-27,1,0,-27,43)
    light.addColorStop(0, c.gleam + '85')
    light.addColorStop(.35, c.gleam + '29')
    light.addColorStop(1, c.gleam + '00')
    g.fillStyle = light
    g.fillRect(-45,-70,90,90)
  }
  oval(g, 0, 1, 17, 4, c.roof, .35)
  fill(g, 'M-7 0L-5-5H-2V-18H2V-5H5L7 0ZM-10-16L-7-21V-31H7V-21L10-16Z M-13-31Q-4-33 0-41Q4-33 13-31Z', c.roof)
  fill(g, 'M-4-29H4V-21H-4Z', c.gleam, lit ? 1 : .75)
  line(g, 'M0-29V-21M-4-25H4', c.wood, .7)
  g.restore()
}

function shrine(g: Context, c: Colors, span: number, open = false, high = false) {
  g.scale(span, span)
  oval(g, 0, 1, 146, 13, c.shade, .44)
  fill(g, 'M-101-54H102V-6H-101Z', c.wall, open ? .41 : .87)
  fill(g, 'M-117-8H115L130 1H-133Z', c.wood)
  fill(g, 'M-136 0H132L122 9H-125Z', c.roof, .76)
  for (let i = 0; i < 6; i++) {
    const x = -98 + i * 39
    if (i !== 5) {
      fill(g, `M${x + 6} -45h27v30h-27z`, i % 3 || !open ? c.gleam : c.shade, .37 + (i % 2) * .21)
      line(g, `M${x + 19} -45V-15M${x + 6} -34h27M${x + 6} -24h27`, c.wood, .8, .65)
    }
    fill(g, `M${x - 3} -55h6v48h-6z`, c.wood)
  }
  fill(g, 'M-148-53Q-70-58-37-85Q0-78 36-85Q69-60 149-54Q112-46 73-49L-81-48Q-124-46-148-53Z', c.roof)
  line(g, 'M-148-53Q-104-57-70-67Q-56-71-37-85Q0-78 36-85Q69-60 149-54M-123-52Q-66-47 0-51Q68-46 124-52', c.stroke, 1.3, .8)
  for (let x = -121; x <= 120; x += 8) {
    const reach = Math.max(4, 24 - Math.abs(x) * .18)
    line(g, `M${x} -52l${-x * .16} ${-reach}`, c.stroke, .71, .52)
  }
  if (high) {
    fill(g, 'M-43-88H43V-115H-43Z', c.wall)
    line(g, 'M-42-87V-114M-18-86V-113M19-86V-113M44-87V-115', c.wood, 4)
    fill(g, 'M-82-112Q-41-121-12-148Q0-145 13-148Q46-117 83-111Q38-103 0-107Q-54-103-82-112Z', c.roof)
    line(g, 'M0-147V-169m-5 12h10M-76-112Q0-102 78-112', c.stroke, 1.2, .87)
  }
}

function gate(g: Context, c: Colors, color: string) {
  oval(g,0,2,72,9,c.shade,.35)
  fill(g, 'M-53 2L-48-110H-39L-43 2ZM43 2L39-111H48L53 2Z', color)
  fill(g, 'M-63-95Q0-91 64-95L64-87Q0-87-64-89ZM-76-122Q0-111 76-122L72-114Q0-105-72-114Z', color)
  fill(g, 'M-78-124Q0-114 78-124L76-120Q0-110-76-120Z', c.roof)
  fill(g, 'M-8-112H8V-94H-8Z', c.wood)
  line(g, 'M-44-93L-47-7M44-92L48-7M-61-90Q0-88 61-91', c.gleam, .9, .43)
}

function stone(g: Context, x: number, y: number, scale: number, c: Colors, seed: number) {
  g.save()
  g.translate(x,y)
  g.scale(scale,scale)
  oval(g,0,2,32,8,c.roof,.26)
  const side = rnd(seed) > .45 ? -1 : 1
  g.scale(side, 1)
  fill(g, 'M-32 2Q-36-6-25-14L-12-26Q-3-29 12-21L25-13Q34-4 28 1Z', c.shade)
  fill(g, 'M-30-3Q-30-9-12-25Q-2-30 12-21L25-13Q10-9-30-3Z', c.hill)
  line(g, 'M-30-3Q-6-7 14-13M-20-8Q-6-11 1-17', c.stroke, .8, .55)
  line(g, 'M-4-23l-3 5 3 2-7 6m17-10l5 4-1 4 7 1', c.stroke, .74, .58)
  for (let j=0;j<11;j++) {
    const x = -19 + rnd(seed+j*27)*30
    const y = -3+Math.sin(x*.18)*1.2
    oval(g, x, y, 1+rnd(seed+j)*2.4, .75+rnd(j*44), c.leaf, .67)
  }
  g.restore()
}

function shorelineSprig(g: Context, x: number, y: number, scale: number, c: Colors, seed: number, wet: boolean) {
  g.save()
  g.translate(x, y)
  g.scale(scale, Math.abs(scale))
  for (let stem = 0; stem < 4; stem++) {
    const dx = (rnd(seed+stem*41)-.53)*78
    const height = 32+rnd(seed+stem*10)*48
    line(g, `M0 0Q${dx*.58} ${-height*.2} ${dx} ${-height}`, c.grove, 1.2, .9)
    for (let node=1;node<6;node++) {
      const t = node/6, vx=dx*t, vy=-height*(t*.3+t*t*.7)
      const side = node % 2 ? 1 : -1
      if (wet) {
        // Each plume is made of tapered seed heads that turn toward the water.
        if (node<3) continue
        line(g, `M${vx} ${vy}q${side*4} -6 ${side*12} -12`, c.wood, .74, .77)
        oval(g, vx+side*7.4, vy-7.3, 5.7, 1.25, c.wall, .85, -side*.72)
        oval(g, vx+side*8.5, vy-8.7, 2.8, .58, c.gleam, .7, -side*.72)
      } else {
        fill(g, `M${vx} ${vy}q${side*7} -10 ${side*15} -10q${side*-3} 7 ${side*-15} 10Z`, node%3 ? c.leaf : c.grove, .67)
        if (stem%2===1 && node>3) {
          oval(g,vx+side*3,vy,1.95,2.35,c.petal,.92)
          oval(g,vx+side*3-.6,vy-.7,.6,.6,c.gleam,.88)
        }
      }
    }
  }
  g.restore()
}

let grainTile: HTMLCanvasElement | undefined
function paperGrain(g: Context, w: number, h: number, dark: boolean) {
  if (!grainTile) {
    grainTile = document.createElement('canvas')
    grainTile.width = grainTile.height = 192
    const ink = grainTile.getContext('2d')!
    const texture = ink.createImageData(192,192)
    for (let i=0;i<texture.data.length;i+=4) {
      const value = rnd(i * 29.6)
      texture.data[i] = texture.data[i+1] = texture.data[i+2] = value < .5 ? 10 : 249
      texture.data[i+3] = 11 * Math.pow(2 * Math.abs(value-.5), 2)
    }
    ink.putImageData(texture,0,0)
  }
  const pigment = g.createPattern(grainTile,'repeat')
  if (!pigment) return
  g.globalAlpha = dark ? .7 : 1
  g.fillStyle = pigment
  g.fillRect(0,0,w,h)
  g.globalAlpha = 1
}

function centerpiece(g: Context, motif: typeof clearings[number]['motif'], c: Colors, lit: boolean, width: number) {
  switch (motif) {
    case 'gate':
      gate(g, c, lit ? '#946454' : '#aa634b')
      lantern(g,76,13,c,lit,.8)
      break
    case 'pagoda':
      shrine(g,c,.83,false,true)
      break
    case 'workshop':
      shrine(g,c,.93,true)
      for (let i=0;i<3;i++) lantern(g,(i-1)*48,-23,c,true,.47)
      break
    case 'bamboo':
      reeds(g,-38,8,1.09,c,289,true)
      reeds(g,38,8,.87,c,44,true)
      lantern(g,36,13,c,lit,1.1)
      break
    case 'bridge':
      fill(g,'M-143 8Q-46-84 135 1L122 10Q-17-66-122 13Z',c.wood)
      line(g,'M-143-7Q-42-107 135-15M-140 3Q-34-96 135-5M-143-9V8m23-36v20m25-38v22m30-38v23m33-30v22m35-21v22m33-16v22m32-12v22m33-5v20m30-2v15', c.roof,2.8,.94)
      break
    case 'terrace':
      fill(g,'M-154 10Q-125-24-98-61Q-53-120 5-111Q57-108 104-73L151 9Z',c.shade,.95)
      for (let i = 5; i >= 0; i--) {
        const level = -92 + i * 17
        const reach = 62 + i * 16
        const lip = `M${-reach} ${level+4}Q${-reach*.35} ${level-25} ${reach} ${level}`
        fill(g,lip+`l-11 13q${-reach} -17 ${15-reach*2} 4Z`,i%2?c.hill:c.leaf,.91)
        line(g,lip,c.gleam,1,.57)
        for(let j=0;j<14;j++){
          const x = (j / 13 - .49) * reach * 1.78
          const dy = 17 * (x/reach) ** 2
          line(g,`M${x} ${level+dy-8}l2 -4m-2 3l-1 -5`,c.grove,.8,.48)
        }
      }
      pine(g,43,-101,.61,c,89,.85)
      break
    case 'observatory':
      shrine(g,c,.75)
      fill(g,'M-45-68C-45-122 45-122 45-68Z',c.roof)
      line(g,'M-45-69C-45-121 45-121 45-69M-17-70Q-16-109 11-109M7-71L21-100',c.stroke,1.6)
      line(g,'M18-92l32-35m-4-2l14 11',c.wall,4)
      break
    case 'cave':
      fill(g,'M-130 10Q-103-29-95-49Q-78-96-27-119Q41-140 97-89Q120-46 137 11Z',c.hill)
      fill(g,'M-110 12L-89-37L-45-89Q-18-104 22-113Q-32-69-35 9Z',c.shade)
      fill(g,'M-50 10Q-43-57-21-66Q9-93 36-57Q48-35 59 10Z',c.roof)
      line(g,'M-100-29l24-18l18-37m100-18l-19 30m63-9l-9 34l31 24',c.stroke,1.5,.7)
      lantern(g,-53,21,c,true,1.15)
      lantern(g,67,21,c,true,.8)
      break
    case 'islet':
      oval(g,0,-1,127,23,c.shade,.8)
      oval(g,-8,-11,101,13,c.hill,.71)
      pine(g,-31,-11,1.05,c,164)
      stone(g,71,-8,.78,c,2)
      break
    case 'mill':
      shrine(g,c,.79,true)
      g.save();g.translate(-91,-15)
      g.beginPath();g.arc(0,0,36,0,Math.PI*2);g.strokeStyle=c.wood;g.lineWidth=4;g.stroke()
      for (let i=0;i<10;i++){g.rotate(Math.PI/5);line(g,'M0 0V-36m-8 8h16',c.wood,2.6)}
      g.restore()
      break
    case 'pavilion':
      shrine(g,c,.86,true,true)
      lantern(g,-111,10,c,true,1)
      lantern(g,126,13,c,true,.78)
      break
    case 'atelier':
      shrine(g,c,1.04,true)
      line(g,'M-130 9V-59M126 9V-57M-132-26Q-7 1 129-24',c.wood,1.7)
      for(let i=0;i<4;i++) {
        const x = -87+i*55
        fill(g,`M${x} -20v35h28v-34z`,i%2?c.grove:c.petal,.68)
        line(g,`M${x+4} -5q14-17 21 -6m-19 8q12-8 16-5`,c.wall,.9,.77)
      }
      break
    case 'summit':
      gate(g,c,lit?c.wood:c.petal)
      pine(g,82,9,-.8,c,74)
      lantern(g,-76,12,c,true,.83)
      break
  }
  if (width > 1100) {
    stone(g,-179,12,.64,c,11)
    stone(g,154,16,.45,c,24)
  }
}

function floorPath(w: number, h: number, y: number, water: number, dry: boolean) {
  return dry
    ? new Path2D(`M0 ${y*.96}Q${w*.24} ${y*.88} ${w*.44} ${y*1.05}Q${w*.8} ${y*1.3} ${w} ${y*.99}V${h}H0Z`)
    : new Path2D(`M${w*.02} ${y*1.02}Q${w*.28} ${y*.94} ${water} ${y*1.12}Q${w*.89} ${y*1.30} ${w} ${y*1.098}V${h*.81}Q${w*.97} ${h*.96} ${w*.52} ${h*.99}Q${water*.91} ${h*.84} ${w*.3} ${h*.77}Q${w*.04} ${h*.69} ${w*.02} ${y*1.02}Z`)
}

/** Test the same shoreline the painter used, including creeks and dry banks. */
export function touchedGround(canvas: HTMLCanvasElement, region: number, x: number, y: number) {
  const w = canvas.clientWidth, h = canvas.clientHeight
  const horizon = h * (w < 720 && h > w ? .46 : .49)
  if (y < horizon * .96) return 'sky'
  if (dryClearings.has(region)) return 'sand'
  const ground = canvas.getContext('2d')
  if (!ground) return 'sand'
  const shape = floorPath(w, h, horizon, w*clearings[region-1].water, false)
  ground.save()
  ground.resetTransform()
  const wet = ground.isPointInPath(shape, x, y)
  ground.restore()
  return wet ? 'water' : 'sand'
}

function scene(g: Context, w: number, h: number, part: number, region: number, dark: boolean) {
  const night = part === 2
  const c = night ? dark ? darkMoon : moon : dark ? darkDay : day
  const landmark = clearings[region - 1]
  const tall = w < 720 && h > w
  const y = h * (tall ? .46 : .49)
  const scale = tall ? Math.min(.9, w / 430) : Math.min(1.8, Math.max(.66, Math.min(w / 1120, h / 710)))
  const focus = w * (tall ? .65 : landmark.bend)
  const water = w * landmark.water
  const dry = dryClearings.has(region)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const sunX = w * (tall ? .86 : .84)
  // Low landscape screens put the tools near the usual moonrise position.
  const sunY = tall ? h * .306 : Math.max(164, h * .21)
  const radius = Math.min(w, h) * (night ? .054 : .064)
  if (night || !dark) {
    const halo = g.createRadialGradient(sunX,sunY,radius*.14,sunX,sunY,radius*3.3)
    halo.addColorStop(0,c.gleam+'80')
    halo.addColorStop(.45,c.gleam+'20')
    halo.addColorStop(1,c.gleam+'00')
    g.fillStyle=halo
    g.fillRect(sunX-radius*4,sunY-radius*4,radius*8,radius*8)
    oval(g,sunX,sunY,radius,radius,c.gleam,night ? dark ? .93 : .69 : .84)
    if (night) {
      oval(g,sunX+radius*.23,sunY+radius*.22,radius*.28,radius*.18,c.wood,.17,-.63)
      oval(g,sunX-radius*.28,sunY-radius*.04,radius*.20,radius*.26,c.wood,.14,.4)
      oval(g,sunX-radius*.11,sunY-radius*.37,radius*.07,radius*.1,c.wood,.14,-.5)
      oval(g,sunX-radius*.29,sunY+radius*.44,radius*.09,radius*.065,c.wall,.12,-.3)
    }
  }
  if (night && dark) {
    for (let j=0;j<68;j++) {
      const xx = w * rnd(j * 10 + 55)
      const yy = y * rnd(j * 550 + 10)
      if (Math.hypot(xx-sunX,yy-sunY) > radius * 1.5) oval(g,xx,yy,.5+rnd(j*10),.5+rnd(j*10),c.gleam,.12+rnd(j*91)*.35)
    }
  }
  ridge(g,w,y*.91,y*.47,landmark.hill,landmark.seed,c.distant)
  ridge(g,w,y*1.04,y*.4,landmark.hill-.14,landmark.seed+17,c.hill)
  ridge(g,w,y*1.13,y*.26,landmark.hill+.14,landmark.seed+42,c.shade)
  for (let n=0;n<6;n++) {
    const start = rnd(landmark.seed + n * 16) * w
    const yy = y * (.51 + .085 * n)
    const spread = (.12 + rnd(n * 3.2) * .27) * w
    const breeze = g.createLinearGradient(start-spread,0,start+spread,0)
    breeze.addColorStop(0,c.gleam+'00')
    breeze.addColorStop(.45,c.gleam+(dark ? '18' : '25'))
    breeze.addColorStop(1,c.gleam+'00')
    g.fillStyle=breeze
    g.fill(new Path2D(`M${start-spread} ${yy+3}q${spread} -19 ${spread*2} -3q${-spread} 5 ${-spread*2} 3Z`))
  }
  fill(g,`M0 ${y*.98}Q${w*.24} ${y*.88} ${w*.44} ${y*1.04}Q${w*.78} ${y*1.25} ${w} ${y*.99}V${h}H0Z`,c.ground)
  const pool = floorPath(w,h,y,water,dry)
  g.save()
  g.clip(pool)
  const floor = g.createLinearGradient(0, y*.88, 0, h)
  floor.addColorStop(0, dry ? c.hill : c.water)
  floor.addColorStop(.53, dry ? c.ground : c.water)
  floor.addColorStop(1, dry ? c.shade : c.shade + 'e3')
  g.fillStyle = floor
  g.fillRect(0,y*.88,w,h)
  const grooves = dark ? c.stroke : c.shade
  if (dry) {
    for (let j=0;j<29;j++){
      const depth = j / 28
      const yy = y + (.09 + Math.pow(depth,1.4)*1.08)*y
      const slope = (region % 2 ? 1 : -1) * (16 + depth*30)
      line(g,`M-30 ${yy + slope*.61}Q${w*.3} ${yy - slope*1.8} ${w*.62} ${yy + slope*.47}Q${w*.83} ${yy + slope*1.73} ${w+25} ${yy-slope*.6}`,grooves,.45+depth*.68,.08+depth*.14)
    }
  }
  for(let j=0;j<(dry?70:155);j++) {
    const yy=y*.99+rnd(landmark.seed+j*17) * y*1.24
    const xx=w*rnd(landmark.seed+j*54)
    const len = (.005+rnd(j*37)*(dry?.014:.036)) * w
    line(g,`M${xx} ${yy}q${len*.3} -1 ${len} -1`,j % 4 ? c.shade : c.gleam,.55+rnd(j)*1.15,.10+rnd(j*19)*(dry?.1:.33))
  }
  if (night && !dry) {
    for(let j=0;j<32;j++) {
      const yy = y + j*h*.011
      const xx = sunX + (rnd(j * 83) - .5)* radius*1.15
      const len=(.16+rnd(j*8))*radius*(1+j/25)
      line(g,`M${xx-len} ${yy}h${len*2}`,c.gleam,.7+rnd(j*43),.085+rnd(j*25)*.4)
    }
  }
  g.restore()
  // Tiny distant cedars are clustered between the folds of the shore.
  for(let j=0;j<41;j++) {
    const xx=w * rnd(landmark.seed+j*51)
    if(Math.abs(xx-focus)<120*scale || (xx < w*.2 && tall)) continue
    const yy=y*(.975+ .07*rnd(j*32 + landmark.seed))
    const tallness=scale*(11+rnd(j*16)*39)
    const half=tallness*.19
    fill(g,`M${xx-half} ${yy}Q${xx-half*.45} ${yy-tallness*.53} ${xx} ${yy-tallness}Q${xx+half*.15} ${yy-tallness*.56} ${xx+half} ${yy}Z`,j%3?c.shade:c.grove,.24+rnd(j*34)*.38)
  }
  g.save()
  g.translate(focus,y+scale*3)
  g.scale(scale,scale)
  centerpiece(g,landmark.motif,c,night || dark,w)
  g.restore()
  for(let i=0;i<5;i++) {
    const side=i<3?1:-1
    const xx = side===1 ? -w*.057+w*.07*i : w * (.99 + (i-3)*.052)
    const yy = h * ((dry ? .69 : .81)+(i%3)*.073)
    const local=scale*(1.28-rnd(landmark.seed+i)*.58)
    if (i%3 === 1 || landmark.motif==='bamboo') reeds(g,xx,yy,local*side,c,landmark.seed + i *40,true)
    else pine(g,xx,yy,local*1.32*side,c,landmark.seed+i*15,i===2?.54:.9)
  }
  const near = g.createLinearGradient(0,h*.75,0,h*1.027)
  near.addColorStop(0,c.shade+'00')
  near.addColorStop(.72,c.shade+'4f')
  near.addColorStop(1,c.grove+'d6')
  g.fillStyle=near
  g.fillRect(0,h*.75,w,h*.26)
  for(let i=0;i<9;i++) {
    const x = w * (i<5 ? rnd(i*83)*.19 : .81+rnd(i*49)*.19)
    const y = h * (.84+.15*rnd(i*51+12))
    stone(g,x,y,scale*(.29+rnd(i*100+region)*.83),c,landmark.seed+i)
    if(i%2) reeds(g,x+15*scale,y,scale*.73,c,i+landmark.seed)
  }
  shorelineSprig(g,w*(tall?.052:.084),h*(tall?.76:.84), scale*.85,c,landmark.seed,!dry)
  shorelineSprig(g,w*(tall?.971:.947),h*(tall?.83:.80), -scale*1.09,c,landmark.seed+52,!dry)
  paperGrain(g,w,h,dark)
}

export function gardenScenery(part: number, region: number): HTMLElement {
  const canvas = h('canvas', { class: 'garden-scenery-art' })
  const layer = h('div', {
    class: 'garden-scenery', 'data-part': part, 'data-clearing': region,
    'data-terrain': dryClearings.has(region) ? 'sand' : 'water', 'aria-hidden': 'true',
  }, canvas, h('div', { class: 'garden-scenery-mist' }))
  if (part === 2) {
    for (let i = 0; i < 6; i++) {
      const start = (i < 3 ? 10 : 68) + 22 * rnd(region * 2 + i * 4)
      const height = 48 + 39 * rnd(region + i * 7)
      layer.append(h('i', {
        class: 'garden-scenery-firefly',
        style: `left:${start}%;top:${height}%;--phase:${-i * 1.55}s`,
      }))
    }
  }
  const context = canvas.getContext('2d')
  if (!context) return layer
  let width = 0
  let height = 0
  let dark = prefs.theme === 'dark'
  let densityQuery: MediaQueryList | undefined
  const draw = () => {
    if (!width || !height) return
    const density = Math.min(devicePixelRatio || 1, 4096 / Math.max(width, height))
    const pixelWidth = Math.round(width * density)
    const pixelHeight = Math.round(height * density)
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth
      canvas.height = pixelHeight
    } else {
      context.resetTransform()
      context.clearRect(0, 0, pixelWidth, pixelHeight)
    }
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    scene(context, width, height, part, region, dark)
  }
  const watchDensity = () => {
    densityQuery = matchMedia(`(resolution: ${devicePixelRatio || 1}dppx)`)
    densityQuery.addEventListener('change', watchDensity, { once: true })
    draw()
  }
  watchDensity()
  const observer = new ResizeObserver(([{ contentRect }]) => {
    width = contentRect.width
    height = contentRect.height
    draw()
  })
  observer.observe(layer)
  const unsubscribe = onPrefs(() => {
    const next = prefs.theme === 'dark'
    if (next === dark) return
    dark = next
    draw()
  })
  // The walking view dispatches this event when it leaves a clearing.
  layer.addEventListener('garden:dispose', () => {
    observer.disconnect()
    densityQuery?.removeEventListener('change', watchDensity)
    unsubscribe()
    canvas.width = canvas.height = 0
  }, { once: true })
  return layer
}
