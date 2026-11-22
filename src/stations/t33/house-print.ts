import { h, s } from '../../core/dom'

const rooms = [
  { x: 20.75, y: 69.78, width: 16, lampX: 15.57, lampY: 69.23 },
  { x: 36.78, y: 64.84, width: 15.6, lampX: 31.83, lampY: 64.26 },
  { x: 52.11, y: 60.11, width: 15, lampX: 47.36, lampY: 59.51 },
  { x: 66.79, y: 55.58, width: 14.2, lampX: 62.26, lampY: 54.97 },
  { x: 80.85, y: 51.25, width: 13.7, lampX: 76.5, lampY: 50.61 },
]

const path = (d: string, className: string) => s('path', { d, class: className })
const chamber = (x: number, y: number, w: number) =>
  `M${x-w/2} ${y}l${w} -35v-116l${-w} 35Z`

function houseArt() {
  const shadows = s('g', null,
    path('M45 500L187 574L954 372L805 314Z','t33-flat-plinth'),
    path('M45 500L187 574L954 372V392L187 595L45 523Z','t33-flat-foundation'))
  for(let i=0;i<12;i++) {
    const x = 83 + i*64, y = 532-i*17.5
    shadows.append(path(`M${x} ${y}l118 15m-127 -4l74 17`,'t33-flat-grain'))
  }
  const interior = s('g', null,
    path('M114 481L859 298V166L114 357Z','t33-flat-wall'),
    path('M111 495L860 311L900 338L144 528Z','t33-flat-floor'))
  rooms.forEach((r,i) => {
    const x = r.x * 10
    const y = r.y * 7.2 + 6
    const w = r.width*9.25
    interior.append(path(chamber(x,y,w),'t33-flat-chamber'),
      path(`M${x-w/2} ${y}v-118m${w} -35v117 M${x-w/2} ${y-18}l${w} -35`,'t33-flat-beam'))
    const furnishing = i === 0
      ? 'M-38-40q25-9 54-8v41l-54 8Z M-19-44v39M-29-20l7-3'
      : i === 1 ? 'M-27-21Q-43-54-18-53l58-13v28Z M-22-58q-20-23 3-35m27 34q6-14 12-22'
      : i === 2 ? 'M-39-15l62-16v-19l-62 16Z M-27-40l53-15m-38 1l36-25'
      : i === 3 ? 'M-43-12v-72l84-22v74Z M-42-62l82-22m-82 47l82-22m-57-22l0 64m27-70v65'
      : 'M-38-14l80-19v-15l-80 19Z M-21-40l35-11m-37-10l35-11M32-50l12-38'
    const detail = path(furnishing,'t33-flat-furniture')
    detail.setAttribute('transform',`translate(${x} ${y-16})`)
    interior.append(detail)
  })
  const roof = s('g', null,
    path('M66 398L168 293L830 128L934 201L831 248L156 430Z','t33-flat-roof'),
    path('M66 398L156 430L831 248L934 201','t33-flat-eave'))
  for(let i=0;i<25;i++){
    const x=83+i*31, y=399-i*8
    roof.append(path(`M${x} ${y}l67 -101q24 13 58 48`,'t33-flat-grain'))
  }
  return s('svg',{class:'t33h-flat-art', viewBox:'0 0 1000 720', 'aria-hidden':'true'},shadows,interior,roof)
}

/** Draw the fixed camera view with the same five room targets at every size. */
export function mountHousePrint(stage: HTMLElement, bays: HTMLElement[], names: string[]): HTMLElement[] {
  const print = h('div', { class: 't33h-print' }, houseArt())
  const lamps = rooms.map((room, i) => {
    const light = s('svg', { class: 't33h-print-light t33h-b' + i, viewBox: '0 0 1000 720', 'aria-hidden': 'true' },
      path(chamber(room.x*10,room.y*7.2+6,room.width*9.25),'t33-flat-lit'),
      s('ellipse',{cx:room.lampX*10,cy:room.lampY*7.2-28,rx:6.5,ry:10,class:'t33-flat-glow'}))
    const bay = bays[i]
    bay.style.left = room.x + '%'
    bay.style.top = room.y + '%'
    bay.style.width = room.width + '%'
    bay.append(h('span', { class: 't33h-print-name', 'aria-hidden': 'true' }, names[i]))
    const lamp = h('i', { class: 't33h-print-lamp', 'aria-hidden': 'true' })
    lamp.style.left = room.lampX + '%'
    lamp.style.top = room.lampY + '%'
    print.append(light, lamp, bay)
    return lamp
  })
  print.append(s('svg', { class: 't33h-print-thread', viewBox: '0 0 100 72', 'aria-hidden': 'true' },
    s('path', { d: 'M82 40 C73 46 44 48 23 56 C14 59 14 54 26 49 S46 44 52 43 S66 43 73 42 Q80 41 82 40' })))
  stage.replaceChildren(print)
  return lamps
}
