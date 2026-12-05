import { type Ink, type InkPage } from './station-ink-drawing'

/** Objects are drawn around a local origin, as if laid out on an illustrator's table.
 * Each small plate stages one new action from the corresponding lesson. */
function vessel(i: Ink, contour: string, tone: string, opacity = .35) {
  i.wash(contour,tone,opacity)
  i.brush(contour,i.c.ink,2.5)
}

function ring(i: Ink, x: number, y: number, r: number, tone = i.c.ink) {
  i.line(`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0`,tone,1.55)
}

function envelope(i: Ink, open: boolean) {
  const {c} = i
  const face = 'M-81-39L83-46L87 48L-77 51Z'
  vessel(i,face,c.gold,.2)
  i.surface(face,[-81,-46,168,98],'paper')
  i.line('M-77 50L-12 1M85 47L20-1',c.soft)
  if (open) {
    vessel(i,'M-81-39Q-18-103-4-104Q36-87 83-46L4 11Z',c.wash,.41)
    vessel(i,'M-61-62L57-67L63-23L3 14L-58-19Z',c.paper,.85)
    i.brush('M-44-43l78-5m-76 17l54-4',c.sage,2)
  } else {
    i.line('M-80-38L3 17L83-45',c.ink,2)
    i.oval(3,14,10,9,c.vermilion,.82)
    i.line('M-2 15l3 2 5-7',c.paper,1.2)
  }
}

function windingKey(i: Ink) {
  vessel(i,'M-12-15C-56-42-77-9-57 7C-42 17-24 12-9 6L64 19L69 3L49 1L48 8L36 5L37 0L-7-9Z',i.c.gold,.47)
  i.line('M-26-7C-57-26-63-2-49 3Q-38 6-26-7Z',i.c.ink,2)
}

function crane(i: Ink, bowed = false) {
  const {c} = i
  i.brush('M2-20L-4 61L-31 113L-53 116m22-4l7 3M16-27L-9 43L18 75L43 77m-26-1L5 90',c.ink,3.6)
  vessel(i,'M-95-17Q-52-58-14-61Q23-65 46-49L20-26L0-7Q-52 13-95-17Z',c.sage,.47)
  vessel(i,'M-101-12Q-38-51 10-45Q-18-6-102 4L-85-8Z',c.wash,.60)
  i.line('M-91-1q48-18 84-39m-70 37q37-11 58-27m-38 23q21-7 35-18',c.ink,1.3)
  const neck = bowed ? 'M27-39Q72-100 105-71Q130-51 114 3L144 21L114 15Q106 10 109-11Q117-73 89-70Q62-67 44-25Z'
    : 'M24-39Q67-80 58-129Q51-150 71-156L91-151L130-137L88-141Q71-141 75-123Q89-71 44-27Z'
  vessel(i,neck,c.gold,.23)
  if (bowed) i.oval(116,8,2.3,2.3,c.vermilion)
  else i.oval(79,-150,2.5,2.5,c.vermilion)
  for (const [x,y] of [[2,-20],[24,-43],[-4,61]]) { ring(i,x,y,6); i.oval(x,y,2,2,c.ink) }
}

function handwheel(i: Ink, spokes = 5) {
  const {c} = i
  ring(i,0,0,66); ring(i,0,0,59,c.soft)
  for(let n=0;n<spokes;n++) i.at(0,0,1,()=>i.brush('M4 2L58-2',c.ink,4),n*2*Math.PI/spokes)
  i.oval(0,0,10,10,c.gold); ring(i,0,0,10)
  i.brush('M-22 64l-8 78m55-80l15 80m-86 1h100',c.sage,4)
}

function joinery(i: Ink, socket: boolean) {
  const {c} = i
  const front = socket ? 'M-72-22L-36-7L-41 3L-20 12L-11 2L43 24L42 69L-73 24Z' : 'M-72-22L43 24L43 69L-70 24Z'
  vessel(i,front,c.gold,.48)
  i.surface(front,[-74,-23,119,94],'wood')
  const top = socket ? 'M-72-22L-20-52L91-5L43 24L-11 2L8-9L-17-20L-36-7Z'
    : 'M-72-22L-20-52L18-36L39-47L64-36L45-24L91-5L43 24Z'
  vessel(i,top,c.sage,.32)
  vessel(i,'M43 24L91-5L90 40L43 69Z',c.wash,.67)
  i.hatch(front,[-75,-26,126,98],c.ink,.42,7)
  i.line('M-58-12l56 22m-56-16l77 31m36 18l26-15m-27 22l26-15',c.soft,1.1)
}

function island(i: Ink, peak: number) {
  const {c} = i
  const hill = `M-81 21Q-58 8-45-5L-19-${peak}L-6-${peak-9}L8-${peak+19}Q29-${peak+6} 38-3Q69 7 82 20Q48 38-9 35Q-54 35-81 21Z`
  i.oval(0,33,89,12,c.indigo,.11)
  vessel(i,hill,c.sage,.57)
  i.hatch(hill,[-83,-peak-22,158,peak+59],c.ink,-1.44,8)
  i.brush(`M-19 ${-peak+5}l-7 26M8 ${-peak-12}q-5 27-23 49M15 ${-peak+12}l12 24`,c.soft,3,.8)
  i.line('M-89 35q31 11 64 10m16-1q53 4 81-10m-134 18q81 15 137-1',c.indigo,1.4,.64)
}

function drop(i: Ink) {
  vessel(i,'M0-55C-5-27-38-7-34 18C-27 54 19 54 32 24Q41 6 20-20Q6-40 0-55Z',i.c.indigo,.53)
  i.brush('M-23 13q-4 15 13 22',i.c.paper,3)
}

function measure(i: Ink) {
  const {c} = i
  vessel(i,'M-41-95Q-34-105-27-95L-28 70Q-31 85-43 90L-46 99L42 99L40 89Q28 86 26 72V-98Q33-101 35-106L-40-106Z',c.wash,.19)
  vessel(i,'M-27 9Q-3 18 26 9V70Q24 82 0 82Q-25 79-28 67Z',c.indigo,.57)
  for(let y=-76;y<=64;y+=14) i.line(`M26 ${y}h${(y+76)%28===0?-16:-9}`,c.ink,1.3)
  i.line('M-17-78v72M-17 24v36',c.paper,2.5)
}

function summit(i: Ink, high: number) {
  const {c} = i
  const path=`M-112 38Q-76 8-52-26L-23-${high-20}L-15-${high-15}L0-${high}L20-${high-28}L31-${high-19}Q64-1 108 38Q41 51-16 41Q-69 46-112 38Z`
  i.wash(path,c.indigo,.41);i.hatch(path,[-115,-high-1,226,high+53],c.ink,-1.32,8);i.brush(path)
  i.brush(`M0-${high}l-7 26 6-3-21 36m34-48l13 17 4-3 25 50`,c.paper,3.2,.82)
}

function compass(i: Ink) {
  const {c} = i
  vessel(i,'M-8-65L-61 82L-59 96L-49 84L4-50L53 73L62 80L62 67L10-65Z',c.gold,.54)
  i.brush('M-29-3l53 0m-29-5v15',c.ink,3)
  i.oval(0,-66,13,13,c.sage);ring(i,0,-66,13);ring(i,0,-66,5)
  i.brush('M0-80v-15',c.ink,5)
}

function folio(i: Ink, marker = false) {
  const {c} = i
  const spread = 'M-75-77Q-41-84-3-72Q31-82 78-80L85 60Q41 58 4 70Q-29 60-75 62Z'
  vessel(i,spread,c.paper,.85)
  i.surface(spread,[-76,-84,162,155],'paper')
  i.brush('M-3-72Q3-12 4 69m-77-2q44-2 77 9q43-13 79-11',c.sage,3,.8)
  for(const side of [-1,1]){
    for(let n=0;n<7;n++){
      const start = side < 0 ? -61 : 17
      const y = -49+n*14
      i.line(`M${start} ${y}q18 ${side<0?-3:-6} ${n%3===0?34:45} ${side<0?3:-4}`,c.soft,1.35)
    }
  }
  if(marker) i.fill('M27-76l12-1 4 53-7-5-4 7Z',c.vermilion)
}

function prism(i: Ink) {
  const {c} = i
  const facet = 'M-70 51L-8-85L80 63Z'
  vessel(i,facet,c.indigo,.21)
  i.surface(facet,[-70,-85,150,148],'glass')
  vessel(i,'M-8-85L19-102L108 43L80 63Z',c.wash,.43)
  vessel(i,'M-70 51L-42 31L108 43L80 63Z',c.sage,.30)
  i.line('M-57 44L-8-65L62 51',c.paper,2.4)
}

function weight(i: Ink, tall = false) {
  const {c} = i
  ring(i,0,-30,13);ring(i,0,-30,8,c.soft)
  const contour=tall?'M-15-19l-11 19-17 65q40 10 86 0L24-1L13-19Z':'M-17-17l-23 46q36 12 79 2L17-17Z'
  vessel(i,contour,c.indigo,.64)
  i.surface(contour,[-43,-20,87,tall?89:54],'metal')
  i.hatch(contour,[-45,-19,90,90],c.ink,-.73,8)
}

function scales(i: Ink, tip: number) {
  const {c} = i
  i.brush('M0-77L-3 85M-4 79l-51 18q53 8 104-1L2 80',c.ink,4)
  i.at(0,-54,1,()=>{
    i.brush('M-104-5Q-42 1 0-6Q57-13 101-5',c.gold,5)
    for(const x of [-96,95]){
      i.line(`M${x} 0l-39 73m39-73l40 73`,c.ink,1.55)
      vessel(i,`M${x-43} 73q40 55 85 0q-43 9-85 0z`,c.gold,.36)
    }
  },tip)
  ring(i,0,-56,7);i.oval(0,-81,6,5,c.vermilion)
}

function mask(i: Ink, profile: boolean) {
  const {c} = i
  if (profile) {
    vessel(i,'M-34-94Q17-108 40-68L41-44L63-11L48-7Q46 2 55 9L47 16L49 30L35 35Q35 60 14 69L1 96L-58 77Q-36 52-49 18Q-72-44-34-94Z',c.gold,.26)
    i.brush('M15-42q17-11 29 0m-18 7q7-2 13-1m13 43l-14 4m6 10l-9 2',c.ink,2)
  } else {
    vessel(i,'M-69-66Q-56-114 5-110Q69-109 75-62Q84-15 54 46Q24 96 0 100Q-40 90-65 40Q-85-12-69-66Z',c.gold,.29)
    i.brush('M-57-45q18-20 38-9m38-1q22-16 40 3m-99 19q10 4 22 1m42 0q12-3 24-1M0-34q-2 21-11 32q6 8 17 0',c.ink,2.8)
    i.fill('M-20 28Q-8 22 0 24Q9 20 21 25Q7 40-4 37Q-13 34-20 28Z',c.vermilion,.72)
    i.line('M-65-5q1 37 20 55m102-52q-3 27-17 48',c.soft,1.2)
  }
}

function lantern(i: Ink, hood = false) {
  const {c, g} = i
  const body = 'M-41-74Q-28-90 4-88Q34-86 47-70Q64-8 41 57Q12 77-33 64Q-58 17-48-39Z'
  // Soft luminous lantern aura behind the paper body
  g.save()
  const aura = g.createRadialGradient(4, -4, 8, 4, -4, 96)
  aura.addColorStop(0, c.gold + '44')
  aura.addColorStop(.52, c.gold + '16')
  aura.addColorStop(1, c.gold + '00')
  g.fillStyle = aura
  g.fillRect(-94, -104, 198, 200)
  g.restore()
  i.brush('M0-108v22m-11 5q11-20 22-1', c.ink, 3)
  i.fill(body, c.paper, .88)
  vessel(i, body, c.gold, .36)
  // Clip internal ribs, warm core glow, and optional indigo shadow hood cleanly inside the lantern contour
  g.save()
  g.clip(new Path2D(body))
  const core = g.createRadialGradient(6, -2, 3, 6, -2, 54)
  core.addColorStop(0, c.gold + '88')
  core.addColorStop(.58, c.gold + '26')
  core.addColorStop(1, c.gold + '00')
  g.fillStyle = core
  g.fillRect(-62, -92, 126, 174)
  for (let n = 0; n < 7; n++) i.line(`M-50 ${-56 + n * 17}q48 11 102 -2`, c.soft, 1.15, .72)
  if (hood) i.wash('M-56-88Q-22-90 2-88Q-24-6 8 74Q-42 82-58 34Q-66-24-56-88Z', c.indigo, .62)
  g.restore()
  // Lacquered wooden top & bottom caps + silk tassel
  i.fill('M-34-81Q4-73 41-79L36-71Q4-66-30-73Z', c.ink, .82)
  i.fill('M-31 58Q4 68 38 56L33 65Q4 73-27 65Z', c.ink, .82)
  i.brush('M3 67v18m-4 4q4 11 8 0', c.vermilion, 2.2, .75)
  // Tapered teardrop candle flame
  i.fill('M7-22C13-9 15 4 7 15C-1 4 1-9 7-22Z', c.gold, .86)
  i.oval(7, 2, 3.6, 8, c.paper, .52)
}

export function drawMoonInk(i: Ink, station: number, page: InkPage) {
  const {c} = i
  const entry = page === 'entry', quiz = page === 'quiz'
  switch (station) {
    case 14:
      if (entry) {
        i.oval(332,377,151,11,c.sage,.15)
        i.at(321,264,1.13,()=>crane(i))
        i.at(511,318,.66,()=>windingKey(i),-.58)
        i.thread('M543 330q41-70-27-114q-38-25-80-24')
      } else if (quiz) {
        i.at(273,223,1.04,()=>crane(i,true),.05)
        i.at(464,267,.78,()=>envelope(i,true),-.10)
        i.thread('M234 335q159 57 280-16q33-25 15-56')
        i.oval(533,249,5,5,c.vermilion)
      } else {
        i.at(209,255,.76,()=>windingKey(i),-.5)
        i.at(361,235,.82,()=>crane(i,true))
        i.at(515,298,.53,()=>envelope(i,false),.10)
        i.brush('M137 353q162-14 427-11',c.sage,3,.55)
      }
      break
    case 15:
      if (entry) {
        i.at(288,225,1.15,()=>handwheel(i))
        for(let n=0;n<4;n++) {
          const x=451+n*28
          i.line(`M${x} 320V${253-30*n}`,c.soft,2)
          i.oval(x,249-30*n,6,6,n===3?c.vermilion:c.gold,.8)
        }
        i.brush('M180 389q170-17 370-12',c.sage,2.5)
      } else if (quiz) {
        i.at(296,259,1.32,()=>envelope(i,false),-.12)
        i.thread('M412 265q69-39 125-20')
        i.brush('M496 163v162m10-155v157',c.vermilion,4.6)
        i.oval(497,169,9,4,c.gold,.8)
      } else {
        i.brush('M159 250h395m-365 8h329',c.soft,2)
        for(let n=0;n<5;n++) {
          const x=196+n*79
          i.brush(`M${x} 237v24`,c.ink,n===3?4:2)
          i.oval(x,283,4,4,n>2?c.gold:c.soft,.8)
        }
        i.at(414,227,.64,()=>handwheel(i),-.09)
        i.line('M143 309q139 37 345 26',c.sage,2,.6)
      }
      break
    case 16:
      if(entry) {
        i.at(248,235,1.10,()=>joinery(i,true))
        i.at(476,198,1.11,()=>joinery(i,false))
        i.thread('M279 206q59-55 163-50')
        i.line('M185 331q156 24 358-45',c.sage,2,.6)
      } else if(quiz) {
        i.at(285,242,1.23,()=>envelope(i,true),-.11)
        i.thread('M282 228q-23 51 61 56t107 21')
        i.at(474,298,.66,()=>joinery(i,true),.18)
        i.line('M454 181l22 12-20 13m17-6v35',c.vermilion,2.4)
      } else {
        i.at(292,237,1.0,()=>joinery(i,true))
        i.at(382,197,1.0,()=>joinery(i,false))
        i.at(438,272,.83,()=>joinery(i,true),.13)
        i.brush('M181 352q190 21 363-33',c.sage,2.8,.75)
        i.dust(401,322,133,22,c.gold,16,100)
      }
      break
    case 17:
      if(entry) {
        i.at(218,290,.75,()=>island(i,44))
        i.at(372,204,1.23,()=>island(i,71))
        i.at(523,300,.72,()=>island(i,30))
        i.thread('M204 317q48 31 99-16t99-29q48-7 91 28')
      } else if(quiz) {
        i.at(278,246,1.18,()=>island(i,74))
        i.at(474,307,.63,()=>island(i,36))
        i.at(460,170,.71,()=>windingKey(i),-.42)
        i.thread('M459 188q-21 55-94 85')
      } else {
        vessel(i,'M127 321L210 127L491 107L599 300L356 372Z',c.gold,.13)
        i.at(263,252,.76,()=>island(i,32));i.at(386,196,.70,()=>island(i,66));i.at(473,271,.59,()=>island(i,39))
        i.line('M160 321l20-14m311-25l18 7m-172 63l14-28',c.indigo,1.8)
        i.thread('M234 278q67 11 96-21t90-9t61 54')
      }
      break
    case 18:
      if (entry) {
        // Tsukubai stone water basin catching a single luminous drop, framed by bamboo and mossy river stones
        i.oval(312, 366, 168, 16, c.indigo, .13)
        // Sculpted stone basin body with thick lip and calm inner pool
        const basin = 'M152 292Q232 276 312 278Q392 276 462 294Q452 346 392 362Q312 374 222 360Q164 344 152 292Z'
        i.fill(basin, c.paper, .88)
        vessel(i, basin, c.sage, .42)
        i.hatch(basin, [150, 294, 314, 78], c.ink, -.68, 9)
        const pool = 'M166 293Q238 282 312 284Q384 282 448 294Q396 316 312 318Q226 316 166 293Z'
        i.wash(pool, c.indigo, .42)
        i.brush('M162 293Q238 281 312 283Q386 281 452 294', c.ink, 2.2)
        // Concentric water ripples inside the stone basin
        i.line('M224 298Q310 314 394 298M256 300Q310 310 364 300', c.paper, 1.5, .72)
        i.line('M204 295Q310 316 416 296', c.indigo, 1.25, .65)
        // Falling water drop with soft highlight & micro splash crown
        i.at(308, 198, 1.18, () => drop(i))
        i.line('M292 288q8-12 4-20m20 20q-8-11-3-19', c.indigo, 1.4, .58)
        i.oval(293, 265, 2.2, 2.2, c.indigo, .65)
        i.oval(324, 267, 2.0, 2.0, c.indigo, .6)
        // Graceful bamboo culm & layered ink-wash leaves leaning over the basin
        i.brush('M474 366Q492 298 504 202Q506 184 510 166', c.ink, 3.6, .88)
        i.line('M482 312l12 2M493 262l12 2M501 214l11 2', c.gold, 1.8, .75)
        i.wash('M498 222Q452 214 434 246Q472 248 498 222Z', c.sage, .66)
        i.wash('M504 204Q546 180 572 198Q542 222 504 204Z', c.sage, .58)
        i.wash('M492 268Q538 242 566 254Q536 286 492 268Z', c.sage, .62)
        i.brush('M498 222Q464 232 436 245M504 204Q538 196 568 198M492 268Q530 262 562 256', c.ink, 1.5, .78)
        // Small vermilion hanko-toned river pebble beside the basin
        vessel(i, 'M130 342Q148 328 170 338Q178 352 154 358Q126 356 130 342Z', c.vermilion, .34)
      } else if (quiz) {
        i.at(395, 245, 1.19, () => measure(i))
        i.at(254, 237, .64, () => drop(i))
        i.thread('M231 294q57 26 109-19')
        i.line('M326 377q92 8 156-4', c.soft, 1.7)
      } else {
        i.at(257, 245, .88, () => measure(i))
        i.at(403, 190, .52, () => drop(i))
        i.wash('M333 333q67-50 171-95q-28 94-171 95Z', c.sage, .66)
        i.brush('M318 340q110-25 193-108m-66 67l-6-20m-27 35q-11-5-12-14', c.ink, 2)
        i.line('M160 362q203 14 399-16', c.sage, 1.7)
      }
      break
    case 19:
      if(entry) {
        i.oval(469,144,42,41,c.gold,.46)
        i.at(244,280,.77,()=>summit(i,99));i.at(389,276,1.30,()=>summit(i,131));i.at(511,302,.61,()=>summit(i,66))
        i.brush('M163 345q109-12 175-6t191-2M262 355q93-6 143 0',c.indigo,2.3,.58)
      } else if(quiz) {
        i.at(274,271,1.04,()=>summit(i,110))
        i.at(468,244,1.12,()=>compass(i),.28)
        i.thread('M274 150q91 22 179 15M167 316q125 16 226-11')
      } else {
        i.at(220,262,.61,()=>summit(i,90));i.at(365,261,.74,()=>summit(i,118));i.at(516,259,.62,()=>summit(i,91))
        i.line('M148 332h419M218 293v45m147-48v49m151-50v48',c.ink,2)
        for(let n=0;n<21;n++) i.line(`M${160+n*19} 333v${n%5===0?12:6}`,c.soft,1.3)
        i.thread('M219 192q74-6 140-35t154 20')
      }
      break
    case 20:
      if(entry) {
        i.line('M158 321l109-161 166 147zM217 235l115 38m-65-113l8 157',c.indigo,2.2)
        i.line('M176 309a26 24 0 0 0 20-18m63-111a27 26 0 0 0 32 0',c.gold,2)
        i.at(443,237,1.11,()=>compass(i),.22)
        i.thread('M203 348q158 39 329-35')
      } else if(quiz) {
        i.at(262,255,1.0,()=>folio(i),-.12)
        i.at(464,227,.78,()=>folio(i,true),.12)
        i.line('M205 274l28-45 44 40zM418 238l25-41 39 43z',c.vermilion,2)
        i.thread('M319 327q61 34 132-24')
      } else {
        i.at(289,257,1.07,()=>folio(i,true))
        i.at(451,227,.81,()=>compass(i),-.33)
        i.brush('M420 332q18-11 26 5l10 13 25-35',c.sage,3.6)
        i.line('M174 355q134 17 222-4',c.soft,1.5)
      }
      break
    case 22:
      if(entry) {
        i.at(335,257,1.43,()=>folio(i,true),-.12)
        i.thread('M248 229q107-166 217-62m-178 79q55-100 178-79m-76 39q44-62 76-39')
        i.oval(466,167,5,5,c.vermilion)
      } else if(quiz) {
        for(let n=0;n<3;n++) i.at(223+n*129,264-n*10,.75,()=>folio(i,n!==1),-.08+n*.06)
        i.thread('M192 340q120-134 319-16')
        i.oval(190,340,4,4,c.vermilion);i.oval(513,325,4,4,c.vermilion)
      } else {
        i.at(266,270,.86,()=>folio(i,true))
        i.at(464,217,.90,()=>folio(i,false),.10)
        for(let n=0;n<4;n++) i.line(`M288 ${230+n*19}Q352 ${152+n*19} 425 ${197+n*10}`,n===2?c.vermilion:c.indigo,n===2?2.7:1.2,.8)
        i.brush('M194 351q178 18 338-30',c.sage,1.9)
      }
      break
    case 23:
      if(entry) {
        i.at(344,257,1.22,()=>prism(i))
        i.brush('M139 263l163-11',c.gold,5)
        for(let k=0;k<4;k++) i.line(`M370 249Q452 ${238+k*12} 566 ${181+k*39}`,[c.gold,c.sage,c.indigo,c.vermilion][k],2.6,.85)
      } else if(quiz) {
        i.at(245,213,.71,()=>prism(i));i.at(458,276,.81,()=>prism(i))
        i.thread('M192 294q117-117 225-26')
        i.brush('M483 277l82-30m-93 38l82 11',c.indigo,2.5)
        i.oval(317,252,7,7,c.vermilion)
      } else {
        i.at(343,234,1.17,()=>prism(i))
        i.line('M174 227q115-54 170 25t200 40M177 270q126-75 189-6t187-7',c.indigo,2)
        i.thread('M169 246q71 9 117-7q69-32 123 7t139-17')
        i.at(499,327,.32,()=>compass(i),-.5)
      }
      break
    case 24:
      if(entry) {
        i.at(348,247,1.21,()=>scales(i,-.13))
        i.at(465,237,.48,()=>weight(i))
        i.dust(226,245,26,8,c.gold,24,75)
      } else if(quiz) {
        i.at(297,249,1.0,()=>folio(i,true),-.12)
        i.at(479,262,.95,()=>weight(i,true))
        i.thread('M246 343q128 15 222-16')
        i.brush('M217 236l8 6 13-18m-19 48l9 6 12-18',c.sage,2.7)
      } else {
        i.at(339,235,.97,()=>scales(i,.05))
        i.at(247,237,.42,()=>weight(i));i.at(429,251,.36,()=>folio(i,false),-.08)
        i.line('M203 350q146 13 314-3',c.sage,1.8)
      }
      break
    case 25:
      if(entry) {
        i.at(330,240,1.15,()=>mask(i,false),-.10)
        i.thread('M403 211q53-65 91-14q38 50-18 99')
        i.line('M251 360q99 18 176-7',c.soft,2)
      } else if(quiz) {
        i.at(304,241,1.02,()=>mask(i,true),.07)
        i.line('M387 180v143m0-12h152',c.soft,1.5,.7)
        i.brush('M393 256l22 1 9-12 11 20 8-73 10 95 11-40 12 8 20-16 30 4',c.vermilion,2.4)
        i.brush('M396 274q47-6 121-3',c.indigo,2)
      } else {
        i.at(266,260,.84,()=>mask(i,true))
        i.at(471,224,.96,()=>mask(i,false),.13)
        i.thread('M291 325q57 32 96-12')
        i.line('M355 147l3 156',c.soft,1.2,.58)
      }
      break
    case 26:
      if(entry) {
        i.at(361,254,1.3,()=>lantern(i,true),-.05)
        i.brush('M174 135q112 8 205-21q87-32 165-18',c.ink,4)
        i.dust(364,255,103,105,c.gold,26,155)
      } else if(quiz) {
        i.at(432,240,1.02,()=>lantern(i))
        // Woven garden bamboo screen with nodes and twine ties instead of raw cross sticks
        i.brush('M206 146q6 92 8 188m32-196q5 96 7 196m30-191q4 94 6 190',c.sage,4.2,.86)
        i.brush('M178 190q62-10 132-8m-130 68q66-8 134-6',c.sage,3.8,.84)
        for (const [bx, by] of [[210,188],[242,185],[273,183],[213,254],[245,251],[276,249]]) {
          i.line(`M${bx-5} ${by-4}l10 8m0-8l-10 8`, c.ink, 1.5, .75)
        }
        i.thread('M216 198q78 15 138 4m-134 45q70 12 130-4m-118 50q62 10 116-10')
        i.line('M344 160l2 162',c.indigo,1.8,.7)
      } else {
        i.at(275,260,.84,()=>lantern(i,true))
        i.at(446,229,.92,()=>lantern(i))
        i.brush('M158 179q115-23 207-20q87 0 178-42',c.sage,3.4)
        i.line('M203 365q109 15 194-2m19-4q54 4 98-3',c.indigo,1.75)
      }
      break
  }
}
