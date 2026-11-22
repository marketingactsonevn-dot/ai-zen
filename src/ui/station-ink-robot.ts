import { type Ink, type InkPage } from './station-ink-drawing'

type Joint = readonly [number, number]

function pivot(ink: Ink, [x,y]: Joint, r: number, italic = 1) {
  const {c}=ink
  ink.oval(x+1.6,y+2,r+3,(r+3)*italic,c.ink,.6)
  ink.oval(x,y,r,r*italic,c.paper,.96)
  ink.oval(x-1,y-1,r*.76,r*.76*italic,c.indigo,.47)
  ink.oval(x,y,r*.35,r*.35*italic,c.ink,.85)
  ink.oval(x-r*.18,y-r*.17,1.4,1.4,c.gold,.9)
}

function link(ink: Ink, [ax,ay]: Joint, [bx,by]: Joint, w: number, offset = 0) {
  const {c}=ink
  const length = Math.hypot(bx-ax,by-ay)
  ink.at(ax,ay,1,()=>{
    const body = `M0 ${-w*.52}Q${length*.47} ${-w*.87} ${length} ${-w*.31}L${length} ${w*.25}Q${length*.49} ${w*.43} 0 ${w*.44}Z`
    ink.fill(body,c.paper,.93)
    ink.wash(body,c.indigo,.49)
    ink.surface(body,[0,-w,length,w*1.55],'metal')
    ink.line(body,c.ink,1.65,.87)
    ink.wash(`M4 ${w*.13}Q${length*.53} ${w*.17} ${length-6} ${w*.12}L${length-2} ${w*.24}Q${length*.53} ${w*.43} 4 ${w*.35}Z`,c.ink,.48)
    ink.hatch(body,[0,-w,length,w*1.7],c.ink,1,5)
    ink.brush(`M9 ${-w*.24}Q${length*.42} ${-w*.63} ${length-8} ${-w*.19}`,c.ink,1.6,.65)
    ink.line(`M6 ${w*.46}Q${length*.52} ${w*.49+offset} ${length-2} ${w*.26}`,c.vermilion,1,.64)
  },Math.atan2(by-ay,bx-ax))
}

function shoe(ink: Ink, x: number, y: number, tilt: number, scale = 1) {
  ink.at(x,y,scale,()=>{
    const {c}=ink
    const sole = 'M-14-3Q-9-16 2-17Q10-13 13-7L37 3Q53 8 55 22Q35 28 24 24L-21 16Z'
    ink.fill(sole,c.paper,.86)
    ink.wash(sole,c.sage,.51)
    ink.line(sole)
    ink.brush('M-19 13Q19 26 54 21M12-4l12 15m-1-10l13 14',c.ink,2.2,.63)
  },tilt)
}

function running(ink: Ink) {
  const {c}=ink
  ink.oval(381,366,199,18,c.ink,.07)
  ink.wash('M76 358Q305 354 643 334L663 396Q383 439 87 408Z',c.vermilion,.21)
  for(let i=0;i<5;i++) ink.brush(`M${80+3*i} ${373+i*9}Q332 ${357+i*13} ${654+3*i} ${342+i*12}`,i % 2 ? c.soft : c.vermilion,1.4,.59)
  for(let i=0;i<3;i++) ink.brush(`M${119+i*22} ${254+i*17}q90 -11 142 -27`,c.soft,1.55,.49)
  const farHip:Joint=[341,250], farKnee:Joint=[267,307], farAnkle:Joint=[217,316]
  const hip:Joint=[366,245], knee:Joint=[452,268], ankle:Joint=[478,350]
  ink.g.save()
  ink.g.globalAlpha=.7
  link(ink,farKnee,farAnkle,17)
  link(ink,farHip,farKnee,31,-9)
  pivot(ink,farKnee,10)
  shoe(ink,215,311,Math.PI-.3,.76)
  link(ink,[376,195],[321,220],15)
  link(ink,[321,220],[286,197],17)
  pivot(ink,[321,220],8)
  ink.oval(286,197,14,8,c.ink,.71)
  ink.g.restore()
  link(ink,knee,ankle,24,6)
  link(ink,hip,knee,34,-11)
  pivot(ink,knee,13)
  pivot(ink,ankle,8)
  shoe(ink,481,349,.03)
  const suit='M403 161Q426 175 424 196Q402 222 383 246Q366 261 338 246L345 225Q366 223 373 197Q378 173 403 161Z'
  ink.fill(suit,c.paper,.96)
  ink.wash(suit,c.indigo,.55)
  ink.line(suit,c.ink,2.2)
  ink.hatch(suit,[330,168,98,89],c.ink,.73,7)
  ink.fill('M385 174Q402 161 415 180L404 197L372 201Z',c.sage,.76)
  ink.thread('M370 210l37-13m-49 27l32-10m-36 27l22-7')
  pivot(ink,hip,10)
  link(ink,[411,184],[454,219],19)
  link(ink,[454,219],[487,188],19)
  pivot(ink,[410,183],11)
  pivot(ink,[454,219],8)
  ink.fill('M478 190q3-14 11-23l12 12l-4 13l-13 4z',c.ink,.76)
  ink.line('M481 186l12-7m-10 13l10-6',c.soft,1.3,.65)
  const helmet='M394 153Q394 132 414 124Q444 110 459 136L459 151Q445 176 417 171Z'
  ink.fill(helmet,c.paper,.95)
  ink.wash(helmet,c.indigo,.57)
  ink.surface(helmet,[394,120,65,54],'metal')
  ink.line(helmet,c.ink,2.3)
  ink.fill('M418 134Q439 125 457 139L459 146Q436 147 418 144Z',c.ink,.94)
  ink.thread('M428 139L451 141',c.gold)
  ink.brush('M403 151q3-14 14-21m-11 31q20 10 34 2',c.soft,2.3,.66)
  ink.dust(517,375,86,18,c.ink,17,74)
}

function teapot(ink: Ink) {
  const {c}=ink
  ink.oval(332,350,111,16,c.ink,.13)
  const glaze='M275 235C238 251 229 292 250 325C267 351 305 353 339 351C388 350 418 321 411 279Q404 244 375 235Z'
  // The back of the arc is lost behind the metal finger, like a real grasp.
  ink.brush('M267 247C222 163 300 129 348 155C382 172 392 208 387 241',c.gold,11,.95)
  ink.line('M271 247C230 173 301 135 344 162C377 178 386 207 382 241',c.ink,1.65,.83)
  for(let i=0;i<8;i++) ink.line(`M${276+i*8} ${158-(Math.floor(i*.85)%4)}l4 8`,c.ink,1.1,.63)
  const spout='M253 276Q230 252 197 247Q177 245 158 220Q164 262 195 279Q217 293 241 310Z'
  ink.fill(spout,c.paper,.89); ink.wash(spout,c.indigo,.66); ink.line(spout)
  ink.fill(glaze,c.paper,.92); ink.wash(glaze,c.indigo,.74)
  ink.surface(glaze,[240,233,176,121],'glaze')
  ink.hatch(glaze,[232,237,186,115],c.soft,.66,7)
  ink.line(glaze,c.ink,2.05)
  ink.brush('M262 287Q276 254 310 252M265 313Q291 342 346 340M364 334q30-10 37-30',c.indigo,3.35,.77)
  ink.oval(325,238,51,9,c.paper,.95)
  ink.line('M271 238Q319 221 378 238Q330 249 271 238Z',c.ink,1.4)
  ink.oval(322,226,10,5,c.vermilion,.87)
  ink.brush('M306 306q25-49 53-48m-34 18q15-3 18-14m-26 26q-11-4-12-12m-7 34q24-17 37-13',c.gold,2.2,.72)
  ink.dust(311,296,60,28,c.ink,92,45)
}

function pincer(ink: Ink, fine: boolean) {
  const {c}=ink
  link(ink,[628,132],[523,125],45,14)
  link(ink,[523,125],[449,169],37,-14)
  link(ink,[449,169],[400,170],22,4)
  pivot(ink,[626,133],21,.84)
  pivot(ink,[523,125],17,.94)
  pivot(ink,[449,169],14,.92)
  pivot(ink,[399,170],11)
  const upper='M402 158Q390 143 368 145L344 160L347 169L372 161L393 174Z'
  const lower='M397 171L376 186L356 190L351 178L366 178L388 163Z'
  for(const finger of [upper,lower]) {
    ink.fill(finger,c.paper,.92)
    ink.wash(finger,c.indigo,.57)
    ink.line(finger,c.ink,1.9)
    ink.hatch(finger,[342,142,58,49],c.soft,1,5)
  }
  ink.brush('M349 163l17-10l27 8m-39 24l25-7',c.gold,2.2,.79)
  if(fine) {
    ink.thread('M352 182Q334 207 303 210',c.sage)
    const leaf='M308 205Q287 192 265 207Q284 229 308 205Z'
    ink.wash(leaf,c.sage,.78)
    ink.line(leaf,c.sage,1.5)
    ink.line('M267 207l39-3',c.gold,.98,.69)
  }
}

export function drawRobotInk(ink: Ink, page: InkPage) {
  const {c}=ink
  if (page === 'entry') {
    running(ink)
    return
  }
  if (page === 'quiz') {
    ink.brush('M103 351Q259 367 603 348M190 378Q319 385 475 369',c.soft,2,.56)
    const post = 'M663 224Q673 219 687 232V318L709 339Q680 353 643 341L661 316Z'
    ink.wash(post,c.sage,.32)
    ink.hatch(post,[637,224,73,126],c.indigo,.76,7)
    ink.line(post,c.soft,1.2,.72)
    ink.brush('M680 245v64l9 12m-37 11q19-7 44 3',c.ink,2.55,.52)
    ink.at(-24,8,.98,()=>teapot(ink))
    ink.at(217,132,.72,()=>pincer(ink,false))
    ink.oval(524,340,75,12,c.ink,.08)
    ink.at(526,287,.87,()=>{
      const cup = 'M-53 0Q0 13 53 0Q47 41 29 51Q3 66-34 48Q-48 35-53 0Z'
      ink.wash(cup,c.sage,.57)
      ink.surface(cup,[-53,0,106,61],'glaze')
      ink.line(cup+'M-53 0Q0-22 53 0',c.ink,1.55,.86)
      ink.hatch(cup,[-56,-2,112,66],c.indigo,.58,6)
    },.24)
    ink.thread('M482 259q-8 10-4 16m24-13l-1 12',c.vermilion)
    return
  }
  ink.at(194,190,1.15,()=>{
    link(ink,[31,-31],[-6,56],35,8)
    pivot(ink,[-6,57],13)
    link(ink,[-6,57],[4,120],24,-7)
    shoe(ink,4,119,.08,1.03)
  })
  ink.at(139,61,.86,()=>pincer(ink,true))
  ink.wash('M124 330Q270 369 391 329Q507 283 635 284L645 318Q468 381 304 382Q218 384 129 355Z',c.sage,.26)
  ink.brush('M125 351Q210 376 279 358m102-21q119-43 242-37',c.indigo,1.8,.64)
  ink.dust(280,355,134,33,c.ink,54,70)
}
