import { grain, type Ink, type InkPage } from './station-ink-drawing'

function cup(ink: Ink, scale = 1) {
  const { c } = ink
  ink.at(0,0,scale,() => {
    const foot = 'M-55-38Q-47 15-24 27Q0 35 25 27Q49 17 57-38Z'
    ink.oval(0,36,70,12,c.ink,.08)
    ink.wash(foot,c.sage,.39)
    ink.surface(foot,[-55,-39,113,71],'glaze')
    ink.line(foot)
    ink.oval(0,-39,56,14,c.indigo,.19)
    ink.line('M-56-38C-57-58 56-58 57-38C56-23-55-23-56-38Z',c.ink,1.9)
    ink.brush('M-42-37Q-4-27 38-38M-25 28q25 7 51-1',c.sage,3,.66)
    ink.line('M-8-62Q16-81-4-92Q-20-107-3-124',c.soft,1.25,.65)
  })
}

function letter(ink: Ink, sealed: boolean) {
  const { c } = ink
  const envelope = 'M-82-47L79-56L91 46L-79 50Z'
  ink.wash(envelope,c.gold,.25)
  ink.surface(envelope,[-82,-56,174,108],'paper')
  ink.line('M-82-47L79-56L91 46L-79 50Z M-82-47Q6 21 79-56 M-79 50l61-41m27-1l82 38')
  if (!sealed) return
  ink.oval(5,3,17,16,c.vermilion,.82)
  ink.line('M-3-2Q7-9 14-1Q16 8 8 10Q-1 12-6 4',c.paper,1.2,.8)
}

function phone(ink: Ink, awake: boolean) {
  const { c } = ink
  ink.wash('M-41-94Q-46-94-46-85V90Q-47 101-37 101H39Q44 101 44 93V-86Q43-95 35-95Z',c.indigo,.32)
  ink.line('M-41-94Q-46-94-46-85V90Q-47 101-37 101H39Q44 101 44 93V-86Q43-95 35-95Z')
  ink.surface('M-34-77H34V76H-34Z',[-34,-77,68,153],'glass')
  ink.line('M-34-77H34V76H-34ZM-11-85H12')
  ink.oval(0,88,7,3,c.soft,.8)
  if (!awake) { ink.brush('M-26 64Q5 33 26-4M-18 70L25 25',c.soft,1,.35); return }
  ink.wash('M-28-61H24V-22H-11L-27-13ZM-18-1H28V32L19 43L14 32H-18Z',c.sage,.55)
  ink.line('M-20-49l30 1m-29 9l36 1m-29 20h32m-23 10h20',c.ink,1,.76)
}

function chip(ink: Ink, seed = 1) {
  const { c } = ink
  const plate = 'M-108-55L60-81L118-23L-53 12Z'
  ink.wash('M-108-49L-53 19L118-14V-23L60-81Z',c.indigo,.47)
  ink.fill(plate,c.paper,.48)
  ink.surface(plate,[-108,-81,226,94],'metal')
  ink.line(plate+'M-108-55v8l55 66l171-33v-9M-53 12v7',c.ink,1.75)
  ink.wash('M-62-44L39-60L78-30L-25-10Z',c.gold,.49)
  ink.line('M-62-44L39-60L78-30L-25-10Z',c.ink,1.1)
  for (let j=0;j<12;j++) {
    const x = -94+j*13.6
    const y = -48-j*2.04
    ink.line(`M${x} ${y}l8 10m47 53l${grain(j+seed)*8+2} -1`,c.ink,.77,.67)
    ink.line(`M${x+12} ${y+21}l${8+grain(j)*9} 11l8 -2`,c.gold,1.16,.75)
  }
}

function wafer(ink: Ink) {
  const { c, g } = ink
  ink.oval(0,0,124,120,c.indigo,.12)
  ink.oval(-17,-23,101,91,c.indigo,.16)
  g.save()
  g.beginPath();g.ellipse(0,0,123,118,0,0,Math.PI*2);g.clip()
  for(let j=-10;j<12;j++){
    ink.line(`M-160 ${j*15}h320M${j*15} -150v290`,j%4===0?c.ink:c.indigo,j%4===0?1.1:.67,.6)
  }
  for (let n=0;n<41;n++) {
    const i=Math.floor(grain(n*37)*15)-7,j=Math.floor(grain(n*57)*15)-7
    ink.fill(`M${i*15} ${j*15}h15v15h-15z`,n%6?c.wash:c.vermilion,.21)
  }
  g.restore()
  ink.line('M-123 0a123 118 0 1 1 246 0a123 118 0 1 1-246 0z M-22 116q19-12 36 1',c.ink,2)
  ink.brush('M-117 1Q-112-84-43-104M58 99Q108 63 116 31',c.indigo,3.6,.61)
}

function drawer(ink: Ink, open = false) {
  const { c } = ink
  const box = 'M-88-49L39-70L84-37V43L-43 68L-88 37Z'
  ink.fill(box,c.paper,.94)
  ink.wash(box,c.sage,.33)
  ink.line('M-88-49L39-70L84-37V43L-43 68L-88 37ZM-88-49l45 32L84-37M-43-17v85')
  if (open) {
    ink.fill('M-42-14L84-35V-7L-42 18Z',c.ink,.38)
    const tray = 'M-42 4L85-19L131 5L2 32Z M2 32L131 5V18L2 46Z'
    ink.fill(tray,c.paper,.95)
    ink.wash(tray,c.gold,.46)
    ink.line(tray)
  }
  for(let j=0;j<3;j++){
    const dy=j*19+3
    ink.line(`M-33 ${dy}l109 -21m-58 3q13 -6 13 2`,c.ink,1.24,.78)
  }
  ink.hatch('M-87-47L-45-16V65L-87 36Z',[-90,-54,48,130],c.soft,.82,5)
}

function key(ink: Ink, stop = false) {
  const { c } = ink
  ink.wash('M-110 0Q-109-33-76-35Q-45-34-42-9L81-9V38H64V19H47V36H24V10H-42Q-54 34-79 35Q-107 30-110 0Z',c.gold,.55)
  ink.line('M-110 0Q-109-33-76-35Q-45-34-42-9L81-9V38H64V19H47V36H24V10H-42Q-54 34-79 35Q-107 30-110 0Z M-91 0a13 12 0 1 1 26 0a13 12 0 1 1-26 0z')
  ink.brush('M-111-3Q-108-31-79-35M-40-7H77',c.gold,3.5,.59)
  if (stop) ink.thread('M-80-2q-47-15-46-60q0-38 75-50q44-7 57-57')
}

function bowl(ink: Ink, x: number, y: number, scale: number) {
  ink.at(x,y,scale,()=>cup(ink))
}

function laptop(ink: Ink, art: Draw | null = null) {
  const { c } = ink
  const screen = 'M-140-120Q-144-122-144-115V48H143V-115Q143-121 139-120Z'
  ink.wash(screen,c.indigo,.35)
  ink.fill('M-131-108H131V36H-131Z',c.paper,.72)
  ink.surface('M-131-108H131V36H-131Z',[-131,-108,262,144],'glass')
  ink.line(screen+'M-132-108H131V36H-132Z M-145 48L-187 104Q-167 114-140 115H139Q169 113 190 103L142 48Z')
  ink.hatch('M-132 53H132L156 81H-156Z',[-157,52,314,30],c.soft,.42,4)
  ink.line('M-136 57H134L153 82H-155Z M-34 86H34l12 15h-90Z',c.ink,1,.9)
  ink.brush('M-186 104Q-7 114 188 104',c.ink,3,.67)
  art?.()
}

type Draw = () => void
function mark(ink: Ink, x: number, y: number) {
  ink.at(x,y,.78,() => {
    ink.line('M-29-30L29-32L32 31L-28 28Z M-17 10L-6 18L19-18',ink.c.vermilion,2.2,.83)
    ink.hatch('M-29-30L29-32L32 31L-28 28Z',[-30,-33,62,65],ink.c.vermilion,.86,8)
  },-.11)
}

function scroll(ink: Ink, content = true) {
  const { c } = ink
  const page = 'M-135-66Q-77-95-35-80Q37-53 135-66V60Q34 85-31 67Q-84 51-135 71Z'
  ink.fill(page,c.paper,.93)
  ink.wash(page,c.gold,.3)
  ink.surface(page,[-135,-90,270,170],'paper')
  ink.line(page+'M-131-63q18 61-1 126M132-62q-16 61-1 118',c.ink,1.75,.88)
  if (!content) return
  for(let i=0;i<6;i++) {
    const y=-39+i*14
    const left=-101+grain(i+5)*16
    const near=150+grain(i*32)*37
    ink.brush(`M${left} ${y}q47 -8 63 -2t${near-64} -1`,c.soft,1.8,.74)
    for(let j=0;j<3;j++) ink.oval(left+j*30,y-3,1.35,1.04,c.ink,.6)
  }
}

function wave(ink: Ink, x: number, y: number, scale = 1) {
  const { c } = ink
  ink.at(x,y,scale,()=> {
    ink.brush('M-165 0C-140-19-126 15-96 0S-54 21-35 0S-11 30 0-15S22-38 38 1S68-27 83-3S120 16 165 0',c.indigo,3,.88)
    ink.line('M-153 1H155',c.soft,.8,.34)
  })
}

function basin(ink: Ink, swim: boolean) {
  const { c } = ink
  const rim = 'M-158-56Q-62-99 86-67Q170-47 172 20Q119 85-39 71Q-142 62-165 13Q-174-24-158-56Z'
  ink.wash('M-170-61Q-66-111 90-78Q180-53 182 28Q115 95-43 82Q-145 74-177 19Q-185-21-170-61Z',c.ink,.31)
  ink.wash(rim,c.indigo,.47)
  ink.line(rim)
  // Soft concentric pond ripples around the swimming koi
  ink.line('M-98-10Q-14-44 82-18M-84 36Q6 58 96 28',c.paper,1.15,.26)
  for(let i=0;i<18;i++){
    const x=grain(i*15)*251-126,y=grain(i*39+5)*100-50
    ink.brush(`M${x} ${y}q12 -2 ${10+14*grain(i)} 1`,c.indigo,1.1,.41)
  }
  // Graceful koi silhouette: soft shadow underneath, pectoral fins, arched body, flowing forked tail, kohaku markings
  ink.oval(-8,16,54,18,c.ink,.14)
  ink.fill('M14-14Q26-34 40-26Q32-12 24-6Z M8 20Q20 40 34 32Q26 20 18 14Z',c.vermilion,.48)
  ink.fill('M-50 8Q-68-4-86-16Q-76 4-62 10Q-78 20-86 35Q-65 26-50 14Z',c.vermilion,.56)
  ink.fill('M-52 10Q-24-28 24-22Q56-16 68 4Q56 26 22 28Q-22 30-52 10Z',c.paper,.88)
  ink.wash('M-52 10Q-24-28 24-22Q56-16 68 4Q56 26 22 28Q-22 30-52 10Z',c.vermilion,.62)
  ink.fill('M-22-14Q4-22 28-14Q14 4-16 2Z M38-12Q52-8 58 0Q46 6 34-2Z',c.vermilion,.74)
  ink.brush('M-34 4Q2-12 38-4',c.paper,2.1,.56)
  ink.line('M-52 10Q-24-28 24-22Q56-16 68 4Q56 26 22 28Q-22 30-52 10Z',c.ink,1.35,.72)
  ink.line('M-64 6l-16-14m16 20l-14 14M20-16l14-10m-18 36l14 10',c.soft,1,.45)
  ink.oval(50,-2,2.4,2.4,c.ink,.9)
  ink.oval(51,-3,.8,.8,c.paper,.85)
  if (swim) ink.thread('M-124 24Q-93-33-26-35Q99-57 134 3Q116 45 61 44Q13 42 13 35',c.gold)
}

function ridge(ink: Ink, x: number, y: number, span = 1) {
  const {c}=ink
  ink.at(x,y,span,()=>{
    const hills = 'M-258 111Q-205 88-151 28L-68-69Q-53-85-38-58L8-7L99-117Q113-135 131-106L201-27Q229 5 261 77L261 113Z'
    ink.wash(hills,c.indigo,.48)
    ink.brush('M-258 111Q-205 88-151 28L-68-69Q-53-85-38-58L8-7L99-117Q113-135 131-106L201-27Q229 5 261 77',c.ink,2.5,.75)
    ink.hatch('M-152 28L-68-69Q-53-85-38-58L8-7L-57 63Z',[-155,-81,165,150],c.indigo,.71,8)
    ink.brush('M-101 28q54-17 99-42t103-21m-190 63q33-5 94-38m70-24l41-23m-136 122q106-6 183 32',c.indigo,2.3,.65)
  })
}

function scope(ink: Ink) {
  const {c}=ink
  ink.wash('M-109-25L62-25L69 26H-108Z',c.gold,.5)
  ink.line('M-109-25L62-25L69 26H-108Z M-92-25v51m118-51v51M65-30l39-7q17 5 17 47q-3 27-17 29l-39-7Z')
  ink.line('M103-32q-18 18-14 43q3 23 17 24M-111-10h-18v24h18',c.indigo,2)
  ink.brush('M-80-17L56-19m-138 34h105',c.gold,2)
}

function workspace(ink: Ink, open: boolean) {
  const { c } = ink
  // Oblique angles keep the composition like a garden pavilion.
  const cladding='M-164-64L-106-38L154-85V58L-107 119L-164 83Z'
  const opening = open ? 'M-70-11L61-37V65L-69 95Z' : 'M-100-16L134-62V-11L-98 38Z'
  ink.wash(cladding,c.sage,.31)
  ink.surface(cladding+opening,[-164,-85,318,204],'wood')
  ink.line('M-164-64L-106-38L154-85V58L-107 119L-164 83ZM-109-38v157')
  ink.fill('M-184-63L-107-27L163-77L146-101L-118-56Z',c.indigo,.24)
  ink.line('M-184-63L-107-27L163-77L146-101L-118-56Z')
  for(let i=0;i<6;i++){
    const x=-94+i*42,y=-22-i*8
    ink.line(`M${x} ${y}v${126-i*2}`,c.ink,i%2?1:2.2,.72)
  }
  if(open){
    ink.fill(opening,c.paper,.95)
    ink.fill('M-70-11L61-37L53-28L-60-5L-59 82L-69 95Z',c.ink,.22)
    ink.line('M-70-11L61-37V65L-69 95Z M-71 24L61-4M-71 57l132-28',c.ink,1.8)
    ink.oval(16,32,19,10,c.gold,.71)
  }else{
    ink.fill(opening,c.paper,.8)
    ink.wash(opening,c.indigo,.58)
    ink.surface(opening,[-100,-62,234,101],'glass')
    ink.line('M-22-31v51M55-46V6',c.soft,1.5,.82)
    ink.line('M-100-16L134-62V-11L-98 38Z')
    ink.oval(17,37,7,7,c.vermilion,.83)
  }
}

function spool(ink: Ink, x: number, y: number, scale: number, color: string, angle: number) {
  ink.at(x,y,scale,()=>{
    const {c}=ink
    ink.wash('M-31-81Q0-98 31-81L26 77Q0 95-28 77Z',color,.42)
    ink.line('M-31-81Q0-98 31-81L26 77Q0 95-28 77Z M-31-81Q0-65 31-81M-27 73Q0 89 26 73')
    for(let i=0;i<26;i++) ink.line(`M-27 ${-65+i*5}q27 12 54 0`,c.ink,.73,.44)
  },angle)
}

function chest(ink: Ink, open: boolean) {
  const {c}=ink
  const bottom='M-146-14L-62 29L153-16V63L-58 110L-145 68Z'
  const face = 'M-62 29L153-16V63L-58 110Z'
  const lid = open ? 'M-148-20L-91-127L100-156L153-18L-61 33Z' : 'M-146-16L42-55L153-16L-62 29Z'
  ink.fill(bottom,c.paper,.94)
  ink.wash(bottom,c.gold,.38)
  ink.wash(face,c.sage,.21)
  ink.surface(face,[-63,-16,216,126],'wood')
  ink.hatch(face,[-60,-18,216,131],c.soft,-.22,7)
  ink.line(bottom+'M-63 29v80')
  ink.wash(lid,c.sage,.28)
  ink.surface(lid,[-148,-156,301,190],'wood')
  ink.hatch(lid,[-155,-165,308,198],c.soft,-.18,5.5)
  ink.line(lid)
  ink.brush('M-146-13L-64 28L153-17m-193 87q72-15 159-32',c.gold,2.4,.6)
  if (open) ink.line('M-148-20L153-18 M-88-114L94-143 M-101-94l191-38',c.soft,1.1,.84)
  ink.fill('M48 9l25-5l1 32l-24 6Z',c.gold,.84)
  ink.line('M48 9l25-5l1 32l-24 6Z M60 13q-9 8 2 14',c.ink,1.4)
}

function study(ink: Ink, station: number, page: InkPage) {
  const { c } = ink
  const lift = page === 'entry' ? 0 : page === 'quiz' ? -16 : 7
  // The object sits on the surface of its lesson: a pond, a bench or the reading table.
  ink.at(0, lift, 1, () => {
    if (station === 27 || station === 36 || station === 38) {
      ink.wash('M73 347Q155 325 267 342T515 342Q573 324 649 325Q560 343 481 359T245 355Q161 341 73 347Z',c.indigo,.19)
      ink.brush('M86 363q52-7 101-2m36 3q91 17 173 0m24-3q65-11 142-13m-135 28q43-7 76-8',c.soft,1.6,.67)
      ink.line('M122 372q28-2 54 1m118 2q44 5 85-1m154-23q33-5 60-6',c.soft,1.04,.65)
    } else if (station === 28 || station === 29 || station === 32 || station === 37) {
      ink.wash('M81 370L462 332L646 334L578 351L207 384Z',c.indigo,.14)
      ink.line('M88 376l516-49m-419 54l278-26m63-6l66-7',c.soft,1.6,.53)
      for (let j = 0; j < 12; j++) {
        const x = 112 + 8 * j, y = 374 - .095 * (x - 88)
        ink.line(`M${x} ${y}l${j % 4 === 0 ? -8 : -4} 6`,c.indigo,.95,.68)
      }
    } else {
      ink.wash('M77 352Q232 360 355 342Q486 326 635 330L610 343Q477 341 362 357T92 365Z',c.sage,.16)
      ink.brush('M80 368q82 7 145 0m20-2q73-8 120-13m69-9q99-11 200-9',c.soft,1.65,.58)
      ink.line('M118 378q85 4 137-6m64-4q61-6 98-15m105-11q27-2 59-1',c.gold,1.25,.52)
    }
    ink.dust(376,355,224,15,c.soft,station*17+lift,48)
  })
}

export function drawPracticeInk(ink: Ink, station: number, page: InkPage) {
  const { c } = ink
  const entry = page === 'entry', quiz = page === 'quiz'
  study(ink,station,page)
  switch (station) {
    case 27:
      if (entry) {
        ink.line('M108 310H600M121 302V113H583v189M254 114v117m183-117v117M121 187h462',c.soft,2,.7)
        for(let i=0;i<17;i++) ink.line(`M${139+i*26} ${127+grain(i)*55}l-6 30`,c.indigo,.9,.31)
        ink.at(341,289,1,()=>phone(ink,true),-.34)
        ink.at(469,320,.8,()=>letter(ink,true),.2)
      } else if (quiz) {
        ink.at(352,285,1,()=>phone(ink,false),-.81)
        bowl(ink,180,280,.93)
        bowl(ink,554,244,.83)
      } else {
        bowl(ink,242,292,1)
        bowl(ink,466,288,1)
        ink.at(369,354,.56,()=>letter(ink,false),.06)
        ink.brush('M211 165q-31-38 11-68m233 74q-21-35 19-68',c.gold,2,.72)
      }
      break
    case 28:
      if (entry) {
        ink.at(335,225,1.2,()=>wafer(ink),-.19)
        ink.brush('M307 349L264 391H410L378 347',c.ink,3)
        ink.at(542,328,.84,()=>chip(ink,13),.03)
      } else if (quiz) {
        for(let j=0;j<4;j++) ink.at(209+j*115,202+j*29,.68,()=>chip(ink,j),-.04)
        ink.thread('M174 269Q289 340 460 334Q527 333 565 304',c.indigo)
      } else {
        ink.at(408,225,1.18,()=>workspace(ink,true),-.08)
        ink.at(190,290,.67,()=>wafer(ink),.26)
        ink.thread('M184 354q44 42 117-8t217-27',c.vermilion)
      }
      break
    case 29:
      if (entry) {
        ink.at(207,275,1.14,()=>cup(ink))
        for(let i=0;i<4;i++) ink.at(460,299-i*30,.8,()=>chip(ink,i))
        ink.thread('M269 257Q314 257 328 286Q346 315 380 307',c.indigo)
      } else if (quiz) {
        for(let j=0;j<3;j++) for(let k=0;k<=j;k++) ink.at(191+j*145,329-k*44,.66,()=>chip(ink,k+j))
        ink.brush('M117 358H588',c.indigo,3,.64)
      } else {
        for(let j=0;j<6;j++) ink.at(374,326-j*24,1.17,()=>chip(ink,j))
        ink.thread('M282 277q26 58 141 65m-98-159q40 40 155 35',c.gold)
      }
      break
    case 30:
      if (entry) {
        ink.at(226,234,.83,()=>workspace(ink,true))
        ink.at(516,302,.74,()=>workspace(ink,false))
        ink.brush('M100 397Q312 343 624 385',c.soft,2,.55)
      } else if (quiz) {
        ink.at(271,255,.91,()=>chest(ink,true))
        ink.at(511,268,.78,()=>key(ink,false),-.35)
        ink.at(462,360,.53,()=>scroll(ink,false),.11)
      } else {
        ink.at(235,292,.83,()=>drawer(ink,true))
        ink.at(498,223,.81,()=>chest(ink,false))
        ink.at(442,339,.5,()=>key(ink,true),.21)
      }
      break
    case 31:
      if (entry) {
        for(let i=0;i<5;i++) ink.at(214+(i%2)*157,320-Math.floor(i/2)*88,.94,()=>drawer(ink,i===1))
        ink.at(552,291,.72,()=>scroll(ink,true),-.21)
      } else if (quiz) {
        ink.at(214,220,.88,()=>drawer(ink,true))
        ink.at(486,297,.82,()=>scroll(ink,true),-.27)
        mark(ink,505,230)
      } else {
        ink.at(324,252,1.12,()=>scroll(ink,true),-.1)
        ink.at(511,326,.64,()=>drawer(ink,false),.05)
        mark(ink,192,292)
      }
      break
    case 32:
      if (entry) {
        ink.at(350,242,1.17,()=>laptop(ink,()=> {ink.at(0,-26,.52,()=>chip(ink)); wave(ink,0,8,.53)}))
        ink.thread('M520 360q111-46 99-72t-39-31',c.soft)
      } else if (quiz) {
        ink.brush('M355 128v215m-112 12q108-30 222 0m-255-191l298-10',c.ink,4,.86)
        ink.line('M215 169l-44 110h98l-54-110M507 159l-55 110h110l-55-110',c.ink,1.1)
        ink.at(223,281,.65,()=>chip(ink,3))
        ink.at(498,259,.6,()=>chip(ink,6))
        ink.at(497,232,.57,()=>chip(ink,7))
      } else {
        ridge(ink,383,212,.77)
        ink.at(341,277,.88,()=>laptop(ink,()=>{ink.at(8,-20,.48,()=>scroll(ink,true))}))
        ink.thread('M460 360q74 11 97-21l35-15',c.ink)
        ink.line('M587 321l25 2m-13-8l7-6',c.vermilion,2)
      }
      break
    case 33:
      if (entry) {
        ink.at(344,225,1.08,()=>workspace(ink,true))
        ink.at(266,332,.86,()=>key(ink,true),.08)
        ink.oval(240,205,26,26,c.gold,.37)
        ink.oval(240,205,14,14,c.gold,.81)
      } else if (quiz) {
        ink.at(316,253,1.24,()=>letter(ink,true),-.083)
        ink.brush('M436 150L421 348m64-198l19 191M428 188l56-8',c.ink,5)
        ink.thread('M231 263q121 29 196-4q38-20 63 4q26 17 68-4')
      } else {
        ink.at(225,234,.84,()=>scroll(ink,true))
        mark(ink,250,291)
        ink.line('M399 158l180 2m-135-1v39m92-39v59',c.ink,3)
        ink.at(457,236,.72,()=>key(ink),1.17)
        ink.at(543,271,.65,()=>key(ink),1.62)
      }
      break
    case 34:
      if (entry) {
        ink.at(340,232,1.17,()=>workspace(ink,true))
        spool(ink,192,300,.68,c.vermilion,.91)
        bowl(ink,558,315,.79)
        wave(ink,335,155,.51)
      } else if (quiz) {
        ink.at(307,258,.95,()=>scroll(ink,true))
        ink.oval(432,190,61,59,c.indigo,.16)
        ink.line('M371 190a61 59 0 1 1 122 0a61 59 0 1 1-122 0z M476 236l68 75',c.ink,4)
        ink.brush('M392 164q22-24 59-13',c.gold,3,.75)
      } else {
        ink.at(354,218,1.03,()=>scroll(ink,false))
        ridge(ink,355,214,.42)
        spool(ink,183,350,.68,c.gold,1.1)
        wave(ink,478,340,.61)
      }
      break
    case 35:
      if (entry) {
        for(let i=0;i<4;i++) spool(ink,177+i*78,252+(i%2)*37,1.1,c.indigo,i*.46-.77)
        ink.at(520,304,.75,()=>drawer(ink,false))
      } else if (quiz) {
        ink.at(344,285,1.13,()=>scroll(ink,true),-.05)
        spool(ink,339,167,1.02,c.vermilion,1.41)
        ink.line('M119 354q212 45 478-31',c.gold,2,.58)
      } else {
        ink.at(217,269,.60,()=>letter(ink,false),-.22)
        ink.at(383,241,.69,()=>scroll(ink,true))
        mark(ink,541,272)
        ink.thread('M210 363q82-48 163-37t165-6')
      }
      break
    case 36:
      ink.at(360,244,entry?1.22:1.29,()=>basin(ink,!entry),entry?-.13:quiz?.13:-.08)
      if (entry) ink.brush('M187 340l-59 65m56-63q18-29 29-37',c.ink,6)
      if (quiz) {
        ink.line('M180 138h360v210H180ZM360 138v210m-180-106h360',c.indigo,1.2,.67)
        mark(ink,554,331)
      }
      if (!entry&&!quiz) {
        ink.brush('M124 376Q347 439 591 352',c.sage,3.2,.48)
        ink.dust(430,369,120,36,c.gold,26,55)
      }
      break
    case 37: {
      const center = quiz ? 282 : 367
      if (entry || quiz) {
        ink.oval(center,218,107,103,c.gold,.17)
        for(const r of [29,53,77,104]) {
          ink.line(`M${center-r} 219a${r} ${r} 0 1 1 ${r*2} 0a${r} ${r} 0 1 1 ${-r*2} 0z`,c.ink,1.5,.78)
        }
        ink.oval(center,219,11,11,c.vermilion,.85)
        ink.line(`M${center-52} 312l-28 62m132-65l27 65`,c.ink,3)
      }
      if(quiz){
        ink.at(532,261,.8,()=>scroll(ink,true),.16)
        mark(ink,535,267)
        ink.thread('M289 220q125-40 238 32')
      } else if (!entry) {
        ink.at(353,255,1.08,()=>workspace(ink,false))
        ink.at(152,315,.61,()=>key(ink,true),.53)
        mark(ink,553,264)
      } else {
        ink.line('M155 335q174-18 404 8m-407-23v58m406-59v57',c.gold,3,.85)
      }
      break
    }
    case 38:
      if (entry) {
        ridge(ink,367,204,1.1)
        ink.thread('M368 386q-166-103-156-128t-28-45M368 386q-10-91 144-197',c.vermilion)
      } else if (quiz) {
        ink.at(258,208,1.06,()=>scope(ink),-.35)
        ink.at(488,281,.91,()=>scope(ink),-.48)
        ink.brush('M205 231l-77 143m108-148l43 140m184-62l-37 71m63-76l40 67',c.ink,3,.7)
      } else {
        ink.at(202,279,.57,()=>drawer(ink,true),-.12)
        ink.at(359,250,.60,()=>scroll(ink,true),.2)
        bowl(ink,535,276,.91)
        ink.thread('M188 367q113-67 198-43t143-7',c.vermilion)
      }
      break
    case 39:
      if (entry) {
        ink.at(350,258,1.1,()=>chest(ink,true),-.14)
        ink.at(238,330,.65,()=>scroll(ink,true),.18)
        ink.at(552,327,.5,()=>key(ink),-.66)
      } else if (quiz) {
        ink.at(341,238,1.07,()=>laptop(ink,()=>{ ink.at(-31,-31,.44,()=>letter(ink,false)); wave(ink,40,1,.34) }))
        mark(ink,545,329)
      } else {
        ridge(ink,375,211,.99)
        ink.at(314,333,.8,()=>scroll(ink,true),-.15)
        ink.thread('M368 303q-4-37 110-57Q587 239 540 176',c.vermilion)
        for(let i=0;i<4;i++) ink.oval(384+i*51,279-19*i,7-i*.8,3,c.vermilion,.84)
      }
      break
  }
}
