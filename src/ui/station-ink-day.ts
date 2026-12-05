import { grain, type Ink, type InkPage } from './station-ink-drawing'

// Small recurring materials: the same river stone, paper and bamboo have a
// different role in each lesson. All geometry is in the 720 × 480 drawing space.
function pigment(i: Ink, outline: string, x: number, y: number, w: number, h: number) {
  const g = i.g
  g.save()
  g.clip(new Path2D(outline))
  const shade = g.createLinearGradient(x + w * 0.35, y, x + w * 0.56, y + h)
  shade.addColorStop(0, i.c.paper + 'a0')
  shade.addColorStop(0.24, i.c.paper + '48')
  shade.addColorStop(0.51, i.c.sage + '10')
  shade.addColorStop(0.79, i.c.indigo + '3a')
  shade.addColorStop(1, i.c.ink + '75')
  g.fillStyle = shade
  g.fillRect(x, y, w, h)
  // Short broken cuts cross the wash at a shallow angle like the grain on a woodblock.
  for (let n = 0; n < 95; n++) {
    const xx = x + w * grain(23 + n * 17.7),
      yy = y + h * grain(89 + n * 3.34)
    const reach = w * (0.004 + grain(54 + n) * 0.04)
    i.line(
      `M${xx} ${yy}q${reach * 0.5} ${-reach * 0.16} ${reach} ${-reach * 0.09}`,
      n % 4 ? i.c.ink : i.c.paper,
      n % 5 ? 0.62 : 1.15,
      0.1 + grain(n + 41) * 0.19,
    )
  }
  g.restore()
}
const riverStoneOutlines = [
  'M-50 7C-55-4-42-26-26-32C-13-38 2-45 21-35C33-30 42-21 48-3Q56 12 44 21Q24 35-3 34Q-39 35-50 7Z',
  'M-50 6Q-48-11-35-18L-19-32Q-8-41 10-36L33-29Q41-24 46-10L51 8Q48 21 34 25L7 33Q-18 36-38 24Q-50 18-50 6Z',
  'M-49 9Q-52-6-39-18Q-29-24-15-25Q-6-30 3-35Q14-41 27-31Q42-18 48-3Q55 15 41 23Q26 30 3 31Q-25 34-43 23Z',
]

function stone(i: Ink, x: number, y: number, w: number, h: number, hue = i.c.sage, angle = 0) {
  const variety = Math.floor(grain(x + y * 3) * riverStoneOutlines.length)
  const shape = riverStoneOutlines[variety]
  i.g.save()
  i.g.translate(x, y)
  i.g.rotate(angle)
  i.g.scale(w / 102, h / 77)
  i.wash(shape, hue, 0.83)
  pigment(i, shape, -53, -42, 109, 79)
  i.g.clip(new Path2D(shape))
  i.fill('M-48 4C-37 19-16 5 3 7Q31 3 47-7Q57 11 44 22Q22 38-7 33Q-42 34-48 4Z', i.c.ink, 0.22)
  i.line('M-35-16Q-22-29-12-29M-16-10Q-1-18 9-17M10 15Q25 13 31 9', i.c.paper, 1.6, 0.76)
  i.hatch(shape, [-45, 4, 95, 32], i.c.ink, -0.23, 8)
  if (variety === 1) {
    i.wash('M-40 11L-22-5L-12-23L1-29L-8-9L-22 5Z', i.c.paper, .29)
    i.line('M-31 10l11-12 5-2 6-13 7-4m-15 19 7-1', i.c.soft, .95, .78)
  } else if (variety === 2) {
    i.line('M-47 6Q-26 2-11-9T20-22M-41 9Q-25 6-12-3', i.c.paper, 1.8, .68)
  }
  i.line(shape, i.c.ink, 2.4, 0.74)
  i.g.restore()
}
function water(i: Ink, x: number, y: number, w: number, count = 5) {
  i.at(x, y, 1, () => {
    for (let n = 0; n < count; n++) {
      const t = grain(n + 13),
        left = -w * (0.26 + t * 0.28),
        right = w * (0.15 + grain(42 + n) * 0.35),
        yy = n * 8
      i.line(
        `M${left} ${yy}q${(right - left) * 0.19} ${-2 - n * 0.4} ${(right - left) * 0.45} 0t${(right - left) * 0.55} -1`,
        i.c.indigo,
        n === 0 ? 1.5 : 0.9,
        0.4 - n * 0.044,
      )
    }
  })
}
function leaf(i: Ink, x: number, y: number, s: number, angle: number, color = i.c.sage) {
  i.at(
    x,
    y,
    s,
    () => {
      i.fill('M0 0Q-5-18 5-36Q15-57 26-67Q29-41 20-24Q13-8 0 0Z', color, 0.83)
      i.line('M1-1Q14-26 24-59', i.c.paper, 1.1, 0.68)
    },
    angle,
  )
}
function reeds(i: Ink, x: number, y: number, size: number, flip = 1) {
  i.at(x, y, size, () => {
    i.g.scale(flip, 1)
    i.brush('M0 0Q4-63 43-134M3-24Q-13-60-32-72M16-65Q44-88 66-92', i.c.sage, 2.5, 0.8)
    for (const [lx, ly, s, a] of [
      [9, -43, 0.52, 0.72],
      [16, -65, 0.43, -0.8],
      [31, -110, 0.39, 0.27],
      [-12, -50, 0.34, -1.1],
      [44, -82, 0.34, 0.75],
      [1, -17, 0.44, -0.95],
    ])
      leaf(i, lx, ly, s, a)
  })
}
function brushTool(i: Ink, x: number, y: number, s: number, angle: number) {
  i.at(
    x,
    y,
    s,
    () => {
      i.fill('M-5 0Q-8-66-5-142L2-151Q7-150 6-142L6-2Z', i.c.gold, 0.8)
      i.line('M-5 0Q-8-66-5-142L2-151Q7-150 6-142L6-2M-2-135L-1-20', i.c.ink, 1.5, 0.85)
      i.fill('M-8-17L8-17 8 1-7 2Z', i.c.ink, 0.87)
      i.fill('M-7 0Q-15 15-5 35Q0 43-3 54Q13 39 14 23Q12 9 7-1Z', i.c.soft, 0.85)
      i.fill('M-6 24Q-2 35-3 53Q13 40 14 24Q8 31 4 27Q-1 35-6 24Z', i.c.ink)
      i.line('M-4 4Q-4 18 2 36M2 4Q10 19 7 29', i.c.paper, 0.9, 0.6)
    },
    angle,
  )
}
function paper(i: Ink, x: number, y: number, s: number, angle = 0) {
  i.at(
    x,
    y,
    s,
    () => {
      const p = 'M-87-54Q-20-48 69-60L90 41Q11 48-65 62Z'
      i.fill(p, i.c.paper)
      i.wash(p, i.c.gold, 0.16)
      i.surface(p, [-87, -60, 177, 122], 'paper')
      i.line(p, i.c.soft, 1.4, 0.9)
      i.line('M-82-48L-60 55Q12 44 79 39M-71-31Q-18-29 43-39', i.c.gold, 1, 0.8)
    },
    angle,
  )
}
function writing(i: Ink, x: number, y: number, s: number, angle = 0) {
  i.at(
    x,
    y,
    s,
    () => {
      for (let j = 0; j < 4; j++) {
        const en = 62 - grain(4 + j) * 26
        i.brush(`M0 ${j * 10}q8 -4 14 -2t13 -1m5 0q8 -4 16 -2l${en - 45} -2`, i.c.ink, j === 0 ? 2.3 : 1.3, 0.82 - j * 0.09)
      }
    },
    angle,
  )
}
function shadow(i: Ink, x: number, y: number, w: number) {
  i.oval(x, y, w, Math.max(3, w * 0.055), i.c.wash, 0.24)
  i.oval(x - 4, y + 1, w * 0.69, Math.max(2, w * 0.025), i.c.soft, 0.14)
}
function needleCluster(i: Ink, x: number, y: number, s: number, seed: number) {
  i.at(x, y, s, () => {
    for (let n = 0; n < 17; n++) {
      const a = grain(seed * 0.17 + n) * Math.PI * 2,
        r = Math.sqrt(grain(seed + n * 3.7))
      const px = Math.cos(a) * r * 33,
        py = Math.sin(a) * r * 12
      i.at(px, py, 0.63 + grain(seed + n * 21) * 0.42, () =>
        i.wash('M-15 2Q-17-2-10-5Q-12-9-7-9Q-3-15 1-11Q8-13 9-8Q16-8 13-3Q21-1 16 3Q3 10-15 2Z', i.c.sage, 0.52),
      )
    }
    for (let n = 0; n < 55; n++) {
      const a = grain(n * 7 + seed) * Math.PI * 2,
        r = Math.sqrt(grain(n * 19.1 + seed)),
        px = Math.cos(a) * r * 44,
        py = Math.sin(a) * r * 18 - r * 4
      const len = 3 + grain(seed + n) * 9
      i.fill(
        `M${px} ${py}q${-len * 0.5} ${-len * 0.8} ${-len * 1.1} ${-len * 0.65}q${len * 0.8} ${len * 0.05} ${len * 1.65} ${len}Z`,
        n % 4 === 0 ? i.c.ink : i.c.sage,
        0.47 + grain(n + 5) * 0.42,
      )
    }
  })
}
function tree(i: Ink, x: number, y: number, s: number) {
  i.at(x, y, s, () => {
    i.fill(
      'M-24 3Q-7-8-9-27C-16-51 24-58 19-79C17-95 7-108 22-126L30-136C20-116 26-105 30-87C42-61 15-49 9-30Q2-14 20-4Q28 0 43 1Q24 7 8 4Q-6 2-24 3Z',
      i.c.ink,
      0.9,
    )
    i.brush(
      'M12-54Q-18-68-40-59Q-64-53-87-66M22-75Q62-78 78-97Q84-107 104-101M22-95Q0-100-11-113Q-16-120-25-114M25-119Q36-137 51-141',
      i.c.ink,
      4,
    )
    i.line('M-6-21C-10-44 30-56 25-81M27-70Q45-78 60-80M-31-61Q-50-54-62-60', i.c.gold, 1.6, 0.83)
    for (const [a, b, k] of [
      [-82, -67, 0.82],
      [-45, -68, 0.95],
      [-18, -115, 0.85],
      [15, -124, 0.82],
      [38, -145, 0.76],
      [78, -100, 0.83],
      [98, -105, 0.74],
      [54, -89, 0.68],
    ])
      needleCluster(i, a, b, k, a + 212)
  })
}
function book(i: Ink, x: number, y: number, s: number) {
  i.at(x, y, s, () => {
    const left = 'M0 5Q-37-18-112-8L-100 43Q-42 32 0 55Z',
      right = 'M0 5Q45-19 103-27L117 20Q56 27 0 55Z'
    i.wash(left, i.c.gold, 0.36)
    i.wash(right, i.c.wash, 0.51)
    i.surface(left, [-112, -14, 113, 70], 'paper')
    i.surface(right, [0, -27, 117, 83], 'paper')
    i.brush(left, i.c.ink, 1.7)
    i.brush(right, i.c.ink, 1.7)
    i.line('M-100 49Q-40 40 0 60Q66 30 119 25M-100 53Q-39 44 0 64Q71 33 119 29', i.c.soft, 1.4)
    for (let n = 0; n < 4; n++) i.line(`M-88 ${3 + n * 7}q41 -5 68 6m40 -2q30 -13 60 -17`, i.c.soft, 1.15, 0.72)
  })
}

function foundations(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    const head =
      'M226 254C205 233 210 207 226 197Q221 164 252 154Q267 119 298 130Q325 103 353 116Q383 99 405 115Q437 106 455 129Q493 127 503 156Q534 163 533 193C555 215 549 237 532 249Q525 273 498 271Q480 295 450 285L457 319Q450 334 441 322L425 287Q400 279 382 260Q357 239 319 256Q285 273 258 260Q240 270 226 254Z'
    i.wash(head, c.sage, 0.42)
    pigment(i, head, 205, 105, 350, 223)
    i.fill('M391 247Q422 214 455 223Q482 203 505 221Q519 233 507 251Q488 275 455 270Q419 268 391 247Z', c.indigo, 0.19)
    for (let n = 0; n < 5; n++) i.line(`M${405 + n * 4} ${246 + n * 3}q30 8 46 ${-8 + n}t42 -7`, c.soft, 1.2, 0.75)
    i.line(
      'M277 231Q289 215 301 222Q317 231 329 212Q332 201 347 202M362 155Q379 152 382 163Q383 173 399 172M426 169Q437 172 439 185M245 204Q233 191 243 183',
      c.soft,
      1.65,
      0.92,
    )
    i.brush(head, c.ink, 2.8)
    i.hatch(head, [205, 220, 353, 101], c.indigo, -0.48, 8)
    for (const d of [
      'M222 222Q245 204 260 217Q278 230 290 212Q300 201 318 204',
      'M252 156Q278 160 271 178Q264 192 284 192',
      'M299 130Q287 153 307 156Q328 169 314 181',
      'M342 121Q353 140 339 153Q322 177 346 186',
      'M373 136Q398 122 405 149Q406 161 423 156',
      'M362 238Q394 231 387 208Q380 189 395 184',
      'M400 261Q428 251 418 232Q406 212 429 203Q444 202 447 185',
      'M453 145Q446 166 470 177Q493 187 480 202',
      'M522 193Q496 200 498 220Q499 242 477 244',
      'M453 273Q462 259 476 258',
    ])
      i.brush(d, c.ink, 2.8, 0.8)
    for (let k = 0; k < 60; k++) {
      const x = 86 + grain(k + 2) * 176,
        y = 326 - (x - 86) * 0.36 + (grain(93 + k) - 0.5) * (96 - (x - 86) * 0.37)
      i.oval(
        x,
        y,
        1.2 + grain(k) * 3.6,
        1.2 + grain(k) * 2.4,
        k % 8 === 0 ? c.vermilion : c.soft,
        0.35 + grain(28 + k) * 0.55,
      )
    }
    i.thread('M124 341C153 323 190 331 215 293S249 262 267 255')
    i.dust(375, 351, 111, 9, c.soft, 101, 65)
  } else if (page === 'quiz') {
    i.wash(
      'M91 305Q205 228 300 234Q405 247 457 197Q505 148 618 153L617 195Q527 192 491 219Q398 290 310 273Q218 257 108 340Z',
      c.indigo,
      0.23,
    )
    for (let k = 0; k < 5; k++)
      i.line(
        `M95 ${309 + k * 6}Q212 ${230 + k * 6} 306 ${239 + k * 7}T488 ${199 + k * 5}Q540 ${157 + k * 5} 615 ${161 + k * 7}`,
        c.indigo,
        1.25,
        0.42,
      )
    for (const [x, y, w, h] of [
      [203, 231, 92, 55],
      [265, 211, 60, 39],
      [445, 221, 82, 51],
      [495, 197, 53, 38],
      [527, 174, 33, 21],
    ])
      stone(i, x, y, w, h)
    for (let k = 0; k < 26; k++) {
      const x = 100 + k * 18,
        y = 319 - (106 * k) / 26 + 13 * Math.sin(k * 0.45)
      i.oval(x, y, 2 + grain(k), 1.8, k % 6 ? c.soft : c.vermilion, 0.8)
    }
    reeds(i, 528, 358, 0.65)
    i.dust(190, 300, 76, 21, c.sage)
  } else {
    i.wash(
      'M134 303Q225 253 289 310Q341 362 445 295Q481 268 535 270L538 277Q488 266 440 310Q343 378 279 321Q216 272 132 314Z',
      c.indigo,
      0.26,
    )
    for (let k = 0; k < 4; k++) {
      const x = 148 + k * 80,
        y = 267 + Math.sin(k) * 23
      stone(i, x, y, 74 - k * 4, 37, c.sage, -0.13 + k * 0.05)
    }
    i.thread('M382 270C422 250 437 261 466 240S509 224 535 201')
    i.at(541, 179, 1.04, () => {
      i.brush('M-28 12Q-9-5 2 2Q14 6 27-4', c.ink, 5)
      i.brush('M1 23Q21 11 49 11', c.ink, 2.6)
    })
    brushTool(i, 552, 163, 0.72, 0.62)
    water(i, 300, 335, 262, 4)
  }
}
function lineage(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    shadow(i, 364, 365, 183)
    stone(i, 354, 344, 268, 53, c.sage)
    i.at(335, 331, 1.54, () => tree(i, 0, 0, 1))
    i.dust(379, 345, 85, 12, c.ink, 442)
    i.thread('M258 351Q221 357 194 350Q157 341 147 352')
    stone(i, 543, 349, 71, 24, c.soft)
  } else if (page === 'quiz') {
    i.fill(
      'M112 317C193 282 260 249 321 212Q371 186 433 160L525 126Q441 172 379 204Q306 237 279 266Q197 312 115 342Z',
      c.ink,
      0.88,
    )
    i.brush(
      'M231 273Q241 232 221 204Q210 191 207 166M323 225Q350 241 381 235Q404 230 440 226M398 181Q409 162 413 139',
      c.ink,
      4.6,
    )
    i.line('M128 321Q210 299 273 257Q323 211 386 192', c.gold, 1.8, 0.95)
    for (const [x, y, s, a] of [
      [228, 215, 1, -0.9],
      [210, 177, 0.76, -0.4],
      [386, 235, 0.79, 1.3],
      [414, 148, 0.6, -0.62],
      [461, 154, 0.78, 0.65],
      [495, 141, 0.6, 0.68],
    ])
      leaf(i, x, y, s, a)
    for (const [x, y, h] of [
      [389, 228, 38],
      [414, 229, 57],
      [445, 218, 36],
    ]) {
      i.line(`M${x} ${y}q-4 20 3 ${h}`, c.soft, 1.4)
      i.oval(x + 2, y + h + 8, 10, 15, c.vermilion, 0.8)
      i.line(`M${x - 2} ${y + h + 2}q-4 8 0 11`, c.paper, 1.3, 0.7)
    }
  } else {
    const trunk =
      'M206 253C192 204 238 157 307 137C362 123 434 139 464 170L500 229Q518 296 451 328Q342 376 263 337Q222 317 206 253Z'
    i.wash(trunk, c.gold, 0.51)
    i.brush(trunk, c.ink, 3)
    for (let n = 0; n < 13; n++) {
      const k = 1 - n * 0.068
      i.at(343, 238, k, () =>
        i.brush(
          'M-125 10C-149-23-99-80-48-91Q30-115 80-81Q130-58 133-10C151 29 113 65 70 84Q-11 121-85 83Q-119 65-125 10Z',
          n % 4 ? c.soft : c.ink,
          1.4,
          0.68,
        ),
      )
    }
    i.brush('M345 244Q415 227 455 192Q505 177 543 131', c.ink, 3.7)
    leaf(i, 520, 156, 0.67, 0.6)
    leaf(i, 539, 137, 0.54, -0.75)
    i.oval(342, 240, 5, 4, c.vermilion)
  }
}
function history(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    const ribbon =
      'M100 263Q166 216 239 234C322 253 388 215 447 169Q497 130 572 159L597 243Q529 207 478 237C395 307 327 340 239 305Q168 275 112 330Z'
    i.fill(ribbon, c.paper)
    i.wash(ribbon, c.gold, 0.32)
    pigment(i, ribbon, 95, 141, 506, 195)
    i.brush(ribbon, c.ink, 2.2)
    for (let n = 0; n < 3; n++)
      i.line(
        `M115 ${318 + n * 3}Q178 ${270 + n * 4} 243 ${298 + n * 3}C335 ${330 + n * 3} 398 ${295 + n * 3} 474 ${230 + n * 4}Q529 ${199 + n * 3} 590 ${232 + n * 4}`,
        c.soft,
        1.1,
        0.8,
      )
    for (const [x, y, a] of [
      [119, 282, -0.16],
      [565, 177, -0.25],
    ])
      i.at(
        x,
        y,
        1,
        () => {
          i.fill('M-7-34Q-3-48 5-42L10 56Q5 70-1 61Z', c.ink, 0.78)
          i.oval(0, -40, 7, 4, c.gold)
        },
        a,
      )
    i.thread('M153 280Q207 255 257 272Q347 304 421 244T547 193')
    for (const [x, y] of [
      [176, 271],
      [256, 272],
      [344, 273],
      [410, 251],
      [489, 204],
    ])
      i.oval(x, y, 4, 4, c.vermilion)
  } else if (page === 'quiz') {
    i.wash(
      'M73 283Q146 244 200 239Q277 208 317 173L363 226L402 201L436 231L536 161L639 239L644 269Q510 217 419 266T75 299Z',
      c.indigo,
      0.21,
    )
    for (const [x, y, w, h] of [
      [201, 340, 118, 48],
      [271, 306, 84, 38],
      [327, 282, 65, 27],
      [378, 266, 40, 19],
    ])
      stone(i, x, y, w, h, c.soft, -0.11)
    for (let n = 0; n < 7; n++) {
      const yy = 228 + n * 9
      i.brush(`M341 ${yy}Q401 ${yy - 12} 462 ${yy - 14}T608 ${yy - 39}`, c.wash, 4.6, 0.52 - n * 0.034)
    }
    i.thread('M369 277L410 258M424 251l16 -8m14 -7 8 -3')
    reeds(i, 173, 345, 0.47, -1)
  } else {
    const layers = [
      ['M87 285L170 222L206 245L303 137L386 234L455 182L526 239L576 217L635 270L635 301L88 311Z', c.indigo, 0.37],
      ['M89 307Q187 261 216 272L312 198L355 243L411 217L457 264L539 208L631 289L600 321L89 329Z', c.sage, 0.61],
      [
        'M85 338L174 309L213 322L282 268L319 296L359 276Q381 319 436 309L501 266L559 304L631 283L628 329Q388 347 87 357Z',
        c.ink,
        0.72,
      ],
    ] as const
    i.oval(456, 144, 28, 28, c.vermilion, 0.76)
    for (const [d, col, alpha] of layers) i.wash(d, col, alpha)
    i.line('M290 152L305 139L324 167L312 161L305 162L301 154L284 166M526 228l14 -18l13 17l-10 -6l-6 2Z', c.paper, 2.6, 0.89)
    water(i, 342, 363, 453)
  }
}
function tokens(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    const sheet =
      'M108 173Q189 173 256 154L329 131L349 170L340 193L355 204L339 222L345 245L322 266Q218 282 141 315Q134 231 108 173Z'
    i.wash(sheet, c.gold, 0.36)
    i.brush(sheet, c.ink, 2.3)
    writing(i, 153, 202, 2.15, -0.21)
    i.line('M115 181Q190 182 265 157M150 301Q248 265 316 260', c.gold, 1.8)
    for (const [x, y, w, h, a] of [
      [374, 187, 53, 39, -0.37],
      [407, 209, 47, 31, -0.1],
      [445, 231, 54, 36, 0.15],
      [492, 255, 52, 34, 0.19],
      [548, 288, 56, 37, 0.31],
    ])
      stone(i, x, y, w, h, c.indigo, a)
    water(i, 453, 319, 226, 3)
    i.dust(358, 227, 56, 38, c.soft, 93, 60)
  } else if (page === 'quiz') {
    shadow(i, 347, 352, 159)
    const bowl = 'M172 240Q184 325 292 342Q369 361 437 324Q482 294 495 228Q331 275 172 240Z'
    i.wash(bowl, c.indigo, 0.68)
    pigment(i, bowl, 170, 224, 325, 136)
    i.brush(bowl, c.ink, 2.8)
    i.hatch(bowl, [175, 240, 322, 115], c.ink, 0.44, 8)
    i.oval(332, 234, 160, 30, c.ink, 0.78)
    i.oval(333, 230, 148, 23, c.paper, 0.8)
    for (const [x, y, w, h] of [
      [226, 226, 72, 41],
      [297, 230, 81, 46],
      [378, 221, 89, 52],
      [438, 226, 65, 37],
      [274, 202, 61, 32],
      [346, 200, 70, 39],
      [425, 199, 42, 22],
    ])
      stone(i, x, y, w, h, c.sage)
    i.brush('M174 238Q319 284 493 227', c.gold, 3)
    stone(i, 524, 276, 55, 35, c.vermilion, 0.61)
    stone(i, 576, 334, 58, 30, c.soft, -0.19)
    i.line('M482 209Q533 231 536 254M540 297q17 4 23 13', c.soft, 1.4, 0.7)
  } else {
    shadow(i, 366, 362, 191)
    i.fill('M342 336Q348 302 351 181L359 152L366 182Q362 282 370 336L396 345L392 351L323 351L320 346Z', c.ink, 0.83)
    i.oval(358, 144, 7, 7, c.vermilion)
    i.brush('M169 174Q278 164 359 146Q455 139 557 116', c.ink, 5.2)
    for (const [x, y, w] of [
      [190, 173, 67],
      [535, 121, 64],
    ]) {
      i.line(`M${x} ${y}l${-w} 103q${w} 26 ${2 * w} 0Z`, c.soft, 1.7)
      i.fill(`M${x - w - 2} ${y + 102}q${w} 54 ${w * 2 + 4} -1q${-w} 25 ${-w * 2 - 4} 1Z`, c.gold, 0.73)
    }
    stone(i, 174, 266, 46, 23)
    stone(i, 207, 272, 32, 16)
    i.at(533, 214, 0.3, () => {
      paper(i, 0, 0, 1, -0.12)
      writing(i, -66, -16, 1.2, -0.12)
    })
    i.line('M324 358Q367 366 409 354', c.soft, 1)
  }
}
function lantern(i: Ink, x: number, y: number, s: number) {
  const c = i.c
  i.at(x, y, s, () => {
    i.wash('M-42 10L-32 0L-13-6L-10-54L11-57L14-7L35-4L46 5Q17 15-42 10Z', c.soft, 0.82)
    i.fill('M-13-51L-26-62L-27-99L-33-103L-20-110L20-110L33-101L27-96L25-61L10-53Z', c.ink, 0.89)
    i.fill('M-18-94L-2-92L-2-67L-17-70ZM5-92L19-94L18-73L5-67Z', c.gold)
    i.fill(
      'M-54-105Q-26-115-19-128L-6-132L-5-140Q-13-143-7-150L0-158L6-151Q12-143 5-141L7-130L20-126Q33-112 52-108L53-102L3-106L-45-99Z',
      c.ink,
      0.95,
    )
    i.line('M-34-109Q-18-116-13-124M6-121Q25-109 40-107M-8-9L-5-50M-26 3L-12 0M-18-58L5-57L19-61', c.paper, 1.4, 0.75)
    i.brush('M-43 11Q0 18 46 7', c.ink, 1.7)
  })
}
function journey(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    paper(i, 169, 199, 0.89, -0.2)
    writing(i, 124, 187, 0.92, -0.29)
    for (let n = 0; n < 6; n++) {
      const x = 232 + n * 24,
        y = 216 + Math.sin(n * 0.73) * 24
      stone(i, x, y, 28 + n * 1.7, 16 + n * 0.73, n % 3 === 0 ? c.indigo : c.sage, 0.12 * n)
    }
    i.thread('M214 241Q270 274 318 255C349 244 371 196 402 195Q442 190 479 228')
    brushTool(i, 513, 255, 0.94, 0.64)
    i.brush('M467 291Q489 279 501 287Q511 295 522 286M460 309Q495 305 505 300M524 297Q537 287 552 289', c.ink, 4)
    water(i, 294, 314, 222, 3)
  } else if (page === 'quiz') {
    const sweep =
      'M100 281C171 241 226 270 283 284C341 297 396 244 458 232Q487 225 509 230Q447 215 393 248C347 277 305 287 263 269C208 250 142 235 100 281Z'
    i.wash(sweep, c.indigo, 0.58)
    i.brush('M100 281Q174 230 273 276Q340 308 407 252Q464 220 504 231', c.ink, 2.5)
    for (let n = 0; n < 5; n++) {
      const x = 159 + n * 63,
        y = 264 + Math.sin(n * 1.27) * 15
      i.at(x, y, 0.7 + n * 0.05, () => {
        i.brush('M-19 8Q-4-10 5-8Q9-2 1 5Q13 2 22-11', n === 4 ? c.vermilion : c.ink, 3.6)
      })
    }
    brushTool(i, 523, 176, 1.04, 0.69)
    i.brush('M513 236Q535 221 550 227', c.vermilion, 2.2)
    i.dust(551, 233, 34, 10, c.gold, 97, 30)
  } else {
    for (let n = 0; n < 7; n++) {
      const start = 139 + n * 9,
        dy = n * 8
      i.brush(
        `M103 ${start}C183 ${108 + dy} 220 ${297 - dy} 300 ${274 - dy * 0.45}S405 ${175 + dy} 478 ${199 + dy}Q533 ${226 + dy} 600 ${193 + dy}`,
        n % 2 ? c.sage : c.indigo,
        2 + (n % 3),
        0.62,
      )
    }
    i.at(
      320,
      261,
      1,
      () => {
        const shuttle = 'M-64 23Q-9-32 60-22Q27 27-64 23Z'
        i.wash(shuttle, c.gold, 0.92)
        i.brush(shuttle, c.ink, 2.8)
        i.line('M-25 11Q5-12 29-10Q8 7-25 11Z', c.ink, 2)
        for (let k = 0; k < 6; k++) i.line(`M${-15 + k * 6} 7l5 -10`, c.vermilion, 1.1)
      },
      -0.39,
    )
    for (let n = 0; n < 5; n++) i.line(`M${175 + n * 76} ${256 + (n % 2) * 19}q11 18 31 20`, c.soft, 1.1, 0.66)
    i.thread('M358 290Q417 334 494 301Q519 289 551 299')
  }
}
function learning(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    shadow(i, 360, 373, 197)
    book(i, 363, 315, 1.62)
    tree(i, 356, 309, 1.32)
    i.line('M284 333Q315 319 348 315Q331 326 321 331M352 313Q383 325 413 319', c.sage, 2.5)
    leaf(i, 523, 317, 0.35, 0.62, c.vermilion)
    i.dust(365, 310, 88, 12, c.ink, 54, 89)
  } else if (page === 'quiz') {
    stone(i, 286, 267, 239, 124, c.sage, -0.08)
    const seam = 'M222 225L255 239L262 254L297 258L302 274L331 277L351 296'
    i.brush(seam, c.paper, 4.2)
    i.thread(seam, c.gold)
    const g = i.g
    g.save()
    g.translate(458, 204)
    g.rotate(-0.42)
    i.brush('M16 50L18 138', c.ink, 15)
    i.brush('M15 64L15 130', c.gold, 4)
    i.oval(0, 0, 60, 60, c.indigo, 0.17)
    i.brush('M0-61C81-63 83 62 2 64C-78 64-83-61 0-61Z', c.ink, 6.5)
    i.line('M-48-10Q-43-40-11-47', c.paper, 3.4, 0.85)
    i.thread('M-41 0L-22 9L-10 3L2 17L14 16L27 31', c.gold)
    g.restore()
    water(i, 324, 336, 303, 4)
  } else {
    i.oval(445, 205, 94, 88, c.gold, 0.09)
    lantern(i, 452, 345, 1.37)
    book(i, 259, 309, 0.9)
    i.wash('M421 210Q358 237 209 298Q321 264 426 230Z', c.gold, 0.33)
    i.line('M207 334Q241 323 259 329M285 320l28 -11', c.vermilion, 1.6)
    reeds(i, 533, 349, 0.49)
    shadow(i, 426, 363, 139)
  }
}
function crane(i: Ink, x: number, y: number, s: number, flight = false) {
  const c = i.c
  i.at(x, y, s, () => {
    if (flight) {
      const wing = 'M-20 5C-63-6-99-46-112-93Q-95-75-81-66L-90-91Q-63-62-50-63L-60-83Q-23-58-7-26Q7-2 15 4Z'
      i.wash(wing, c.indigo, 0.66)
      i.brush(wing, c.ink, 1.8)
      i.fill('M6 0Q30-22 65-57Q56-34 43-20Q62-28 81-40Q70-16 47-4Q35 8 17 10Z', c.sage, 0.7)
      const body =
        'M-65 22Q-39 4-17 0Q8-2 24 1Q39 6 58-3Q67-12 81-15Q94-17 101-11L121-9L101-6Q88-5 81-4Q66 1 54 10Q33 22 8 18Q-19 27-34 22Z'
      i.fill(body, c.paper)
      i.wash(body, c.wash, 0.48)
      i.brush(body, c.ink, 1.8)
      i.fill('M-66 22L-44 11L-26 9Q-37 21-65 22Z', c.ink, 0.84)
      i.oval(91, -11, 4, 2.7, c.vermilion)
      for (let n = 0; n < 5; n++)
        i.line(`M${-10 - n * 5} ${-5 + n}Q${-39 - n * 5} ${-25 - n * 5} ${-63 - n * 8} ${-42 - n * 8}`, c.ink, 1.1, 0.7)
      i.line('M-26 17Q-45 25-79 24M-30 20Q-50 31-83 33', c.ink, 1.8)
    } else {
      i.brush('M-8 13L-12 72L-30 77M-12 72L0 75M4 16L18 55L40 76L50 75', c.ink, 2.4)
      const shape =
        'M-66 11Q-49-1-34-15Q-19-33 7-30Q20-35 23-52C25-66 14-77 20-93Q24-105 37-108Q47-110 54-102L75-96L54-98Q31-100 32-84C34-66 46-45 35-20Q24 4 3 12Q-26 24-66 11Z'
      i.fill(shape, c.paper)
      i.wash(shape, c.wash, 0.48)
      i.brush(shape, c.ink, 2)
      i.fill('M-65 12Q-50 3-34-14Q-19-31 7-24Q-5-14-12-3Q-32 17-65 12Z', c.ink, 0.88)
      i.line('M-44 7Q-27-4-12-12M-38 10Q-25 4-15-4', c.paper, 1.3, 0.7)
      i.oval(41, -106, 8, 3.1, c.vermilion)
      i.oval(47, -102, 1.5, 1.5, c.ink)
    }
  })
}
function diffuse(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    for (let n = 0; n < 260; n++) {
      const x = 104 + grain(n * 6.1) * 318,
        y = 139 + grain(n * 17.4) * 170 + 15 * Math.sin(x / 40)
      const r = (1 - (x - 104) / 410) * 4.8
      i.oval(x, y, r * (0.3 + grain(n)), r * 0.61, n % 6 ? c.indigo : c.gold, 0.17 + grain(n + 9) * 0.47)
    }
    crane(i, 439, 257, 1.14)
    reeds(i, 540, 325, 0.57)
    water(i, 418, 348, 296, 4)
  } else if (page === 'quiz') {
    // One bird materialises across three broken bands of the same brush wash.
    for (let n = 0; n < 5; n++)
      i.brush(
        `M102 ${280 + n * 10}C210 ${290 + n * 11} 295 ${202 + n * 5} 379 ${224 + n * 7}T585 ${203 + n * 7}`,
        c.indigo,
        2.8 - n * 0.32,
        0.3,
      )
    for (let n = 0; n < 166; n++) {
      const x = 115 + grain(n * 31 + 2) * 283,
        y = 263 - 0.19 * (x - 110) + (grain(n * 16.2) - 0.5) * (98 - (x - 110) * 0.17)
      i.oval(x, y, 1.3 + grain(n) * 2.8, 0.8 + grain(n + 4) * 2.6, c.soft, 0.45)
    }
    crane(i, 449, 214, 0.96, true)
    i.thread('M464 303Q499 288 550 289')
    i.dust(554, 283, 26, 7, c.gold, 22, 40)
  } else {
    const fan = 'M123 245Q160 132 277 111Q406 90 528 170L355 350Z'
    i.fill(fan, c.paper)
    i.wash(fan, c.gold, 0.24)
    i.brush(fan, c.ink, 2.2)
    for (const [x, y] of [
      [139, 214],
      [171, 170],
      [219, 132],
      [274, 115],
      [330, 112],
      [395, 122],
      [467, 144],
      [518, 166],
    ])
      i.line(`M353 347L${x} ${y}`, c.gold, 1.15, 0.7)
    crane(i, 293, 195, 0.48)
    reeds(i, 340, 262, 0.5)
    i.oval(352, 347, 5, 5, c.vermilion)
    brushTool(i, 506, 282, 0.85, 0.9)
    water(i, 349, 367, 285, 3)
  }
}
function cinema(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    for (let k = 0; k < 4; k++) {
      const x = 150 + k * 98,
        y = 167 + k * 10
      const face = `M${x} ${y}l114 -28l0 158l-114 29Z`
      i.fill(face, c.paper)
      i.wash(face, k % 2 ? c.indigo : c.sage, 0.16 + k * 0.035)
      i.brush(face, c.soft, 1.5)
      i.line(`M${x + 7} ${y + 6}l99 -24m-99 165l100 -26`, c.ink, 1, 0.6)
      crane(i, x + 55, y + 67, 0.36 + k * 0.055, true)
    }
    i.thread('M146 355Q271 334 351 331Q448 331 556 298')
    i.dust(181, 349, 45, 7, c.soft, 41, 35)
  } else if (page === 'quiz') {
    paper(i, 231, 229, 1.07, -0.13)
    i.at(229, 239, 0.62, () => crane(i, 0, 0, 0.66))
    i.brush('M257 316Q348 349 434 293', c.soft, 1.6)
    const pane = 'M399 163L545 152L557 292L410 302Z'
    i.wash(pane, c.indigo, 0.27)
    i.brush(pane, c.ink, 2.3)
    i.line('M406 170L536 161L547 284L417 294Z', c.soft, 1, 0.72)
    crane(i, 481, 243, 0.6)
    i.thread('M290 219Q351 190 391 210')
    i.oval(349, 201, 4, 4, c.vermilion)
  } else {
    const strip =
      'M88 235Q178 124 282 181Q364 224 433 201Q539 158 618 202L601 295Q530 257 443 294Q358 326 267 277Q183 231 103 319Z'
    i.fill(strip, c.paper)
    i.wash(strip, c.indigo, 0.32)
    i.brush(strip, c.ink, 2.8)
    i.brush(
      'M94 241Q182 139 280 190Q362 234 434 211Q544 167 614 211M104 308Q188 223 268 266Q361 315 440 285Q533 246 605 286',
      c.ink,
      2.2,
    )
    for (const [x, y, a] of [
      [172, 226, -0.19],
      [284, 231, 0.37],
      [393, 249, -0.07],
      [506, 221, -0.21],
    ])
      i.at(x, y, 0.4, () => crane(i, 0, 0, 1, true), a)
    for (const [x, y, b] of [
      [224, 169, 254],
      [338, 205, 301],
      [451, 193, 290],
      [558, 179, 272],
    ])
      i.line(`M${x} ${y}L${x - 5} ${b}`, c.ink, 1.7)
    for (let n = 0; n < 19; n++) {
      const x = 111 + n * 27,
        y = 224 - 45 * Math.sin((x - 91) / 77) - 0.01 * (x - 200)
      if (x < 305) i.oval(x, y, 2.3, 1.5, c.paper)
    }
  }
}
function koi(i: Ink, x: number, y: number, s: number, angle: number, mesh = false) {
  const c = i.c
  i.at(
    x,
    y,
    s,
    () => {
      const body =
        'M-100 8C-99-11-73-28-38-31C1-35 34-20 59-8Q79-1 103-15Q99-2 88 8Q99 11 105 22Q80 15 60 10Q31 10-6 23Q-48 38-79 28Q-94 23-100 8Z'
      i.fill(body, c.paper)
      i.wash(body, mesh ? c.indigo : c.gold, mesh ? 0.34 : 0.56)
      pigment(i, body, -104, -38, 217, 76)
      i.brush(body, c.ink, 2.1)
      i.fill('M-44 21Q-34 52-6 56Q-21 30-16 22ZM-35-27Q-22-49-4-46Q-7-36-17-25Z', c.soft, 0.57)
      i.line('M-68-18Q-44-3-65 21M-94 9Q-104 6-111 11M-93 12Q-101 11-109 20', c.ink, 1.5)
      i.line('M-33 20Q-25 37-12 49M-27 23Q-20 34-15 40M-28-27q6-10 13-13M72 8q13-9 23-16M78 10q13 0 21 8', c.soft, 1.1, 0.9)
      i.line('M-94 9Q-81 17-72 13M-54 21Q-31 28-12 20', c.paper, 1.25, 0.76)
      i.oval(-83, -3, 3.5, 3.5, c.ink)
      i.oval(-84, -4, 1, 1, c.paper)
      if (mesh) {
        for (let n = 0; n < 7; n++) {
          const xx = -61 + n * 17
          i.line(`M${xx} ${-24 + Math.max(0, n - 3) * 4}q25 17 4 ${47 - Math.max(0, n - 2) * 5}`, c.indigo, 1.3, 0.86)
        }
        i.line('M-90 6Q-29-12 56 0M-75 17Q-30 0 56 6', c.indigo, 1.35, 0.88)
      } else {
        i.fill(
          'M-65-23Q-43-29-29-21Q-22-12-32-8Q-36 2-46-2Q-52-12-65-9Z M-5-24Q14-21 21-16Q17-7 8-8Q-2 0-11-4Q-16-12-5-24Z M25 6Q31-2 43 0Q51 6 47 10L28 16Z',
          c.vermilion,
          0.85,
        )
        for (let n = 0; n < 16; n++) {
          const px = -45 + grain(n * 41) * 98,
            py = -6 + grain(n * 7) * 19
          i.line(`M${px} ${py}q4 4 9 -1`, c.gold, 1.1, 0.75)
        }
      }
    },
    angle,
  )
}
function sculpture(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    const disk = 'M136 292C191 225 396 205 530 242Q636 278 538 319Q403 365 220 341Q117 331 136 292Z'
    i.wash(disk, c.indigo, 0.19)
    i.g.save()
    i.g.clip(new Path2D(disk))
    for (let n = 0; n < 18; n++) {
      const x = 136 + grain(n * 41) * 370,
        y = 245 + grain(18 + n * 17) * 106
      const w = 19 + grain(n) * 73
      i.line(`M${x} ${y}q${w * 0.3} -4 ${w * 0.62} -1t${w * 0.76} 0`, c.indigo, 1.1, 0.35)
    }
    i.g.restore()
    i.brush('M141 280Q169 239 277 226M482 240Q556 240 574 264M524 319Q437 353 321 348', c.soft, 1.45, 0.74)
    koi(i, 347, 220, 1.48, -0.22, true)
    i.line('M185 266Q188 288 228 296M474 191Q516 186 537 206', c.soft, 1.4)
    stone(i, 528, 290, 51, 19, c.vermilion)
    water(i, 323, 362, 273, 3)
  } else if (page === 'quiz') {
    koi(i, 353, 243, 1.44, 0.15)
    for (const [x, y, a] of [
      [173, 159, 0],
      [526, 159, Math.PI / 2],
      [526, 329, Math.PI],
      [173, 329, -Math.PI / 2],
    ])
      i.at(x, y, 1, () => i.brush('M0 26L0 0L28 0', c.ink, 2.8), a)
    water(i, 391, 335, 163, 2)
    i.thread('M169 285Q146 258 151 234')
    i.oval(154, 225, 2.7, 2.7, c.vermilion)
  } else {
    shadow(i, 343, 355, 179)
    i.wash('M138 290L246 254L549 267L576 300L472 339L159 326Z', c.gold, 0.5)
    i.brush('M138 290L452 309L576 300L472 339L159 326Z', c.soft, 1.5)
    koi(i, 346, 241, 1.17, -0.16)
    i.at(
      528,
      185,
      0.85,
      () => {
        i.fill('M-5-73Q-3-85 5-82L10-79L7-9L-4-9Z', c.gold, 0.86)
        i.line('M-5-73Q-3-85 5-82L10-79L7-9L-4-9Z', c.ink, 1.6)
        i.fill('M-4-9L7-9L9 34L-7 31Z', c.indigo, 0.7)
        i.line('M-7 31L9 34', c.ink, 2)
      },
      0.9,
    )
    for (const [x, y] of [
      [432, 291],
      [477, 310],
      [226, 316],
    ])
      i.brush(`M${x} ${y}q9 -14 17 -8q8 12 -3 13q-9 1 -3 -7`, c.gold, 2.1)
  }
}
function bambooFlute(i: Ink, x: number, y: number, s: number, angle: number) {
  const c = i.c
  i.at(
    x,
    y,
    s,
    () => {
      const shaft = 'M-122-9Q-20-12 119-10L126-8Q132-1 124 7Q39 12-123 10Q-132 4-122-9Z'
      i.wash(shaft, c.gold, 0.78)
      pigment(i, shaft, -132, -13, 264, 25)
      i.brush(shaft, c.ink, 1.9)
      i.line('M-117-6Q-11-9 118-7', c.paper, 2, 0.88)
      for (const a of [-105, -86, 62, 97]) {
        i.line(`M${a} -8q4 8 1 16`, c.ink, 2.2, 0.85)
        i.line(`M${a + 3} -7q4 7 1 15`, c.gold, 1)
      }
      for (let j = 0; j < 6; j++) i.oval(-65 + j * 19, -4, 3.8, 2.3, c.ink, 0.92)
      i.oval(123, -1, 3.4, 7, c.ink, 0.84)
      for (let n = 0; n < 5; n++) i.line(`M${-106 + n * 1.65} -7q3 8 1 16`, c.ink, 1, 0.8)
      i.thread('M-101 9Q-105 21-115 24Q-122 25-123 31')
      i.oval(-124, 31, 2.3, 2.8, c.vermilion)
      for (let n = 0; n < 6; n++)
        i.line(`M-124 32q${-7 + n} 10 ${-13 + n * 2.2} ${20 + (n % 2) * 2}`, c.vermilion, 0.8, 0.82)
    },
    angle,
  )
}
function sound(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    const wave = 'M92 296C184 305 198 208 271 223Q315 237 336 279C383 355 413 290 454 272Q513 244 604 259'
    for (let n = 0; n < 6; n++)
      i.at(0, n * 5, 1, () => i.brush(wave, n % 2 ? c.indigo : c.sage, 2.3 - n * 0.18, 0.55 - n * 0.052))
    bambooFlute(i, 360, 215, 1.31, -0.29)
    i.brush('M200 262Q176 289 153 278Q144 273 144 264', c.vermilion, 1.6)
    for (const [x, y, r] of [
      [195, 324, 10],
      [215, 314, 5],
      [538, 279, 7],
    ])
      i.oval(x, y, r, r * 0.52, c.soft, 0.44)
    reeds(i, 528, 322, 0.53)
  } else if (page === 'quiz') {
    paper(i, 302, 248, 1.48, -0.11)
    writing(i, 219, 227, 1.38, -0.17)
    i.thread('M245 284q16 -13 25 -8t19 -10q-1 19 22 0q6 5 20 -3')
    i.at(
      467,
      210,
      1.14,
      () => {
        const grip =
          'M-27 37L-24 11Q-11 2-12-13Q-13-25-21-35Q-35-56-20-70Q-3-83 11-75Q30-67 28-52Q28-41 15-28Q0-9 13 5L23 13L26 37Z'
        i.wash(grip, c.sage, 0.85)
        i.brush(grip, c.ink, 2.3)
        i.fill('M-29 33L28 30L30 46L-28 50Z', c.vermilion, 0.9)
        i.line('M-26 47L28 43', c.ink, 1.8)
        i.line('M-14-64Q9-77 19-58M-13-39Q-2-25-7-12', c.paper, 1.8, 0.8)
      },
      0.19,
    )
    i.at(
      392,
      292,
      1,
      () => {
        i.line('M-13-11L14-13L15 12L-12 14Z', c.vermilion, 2.2)
        i.line('M-8-6L5-7L4-1L-2 0L-1 7L9 6M-6 8L-7 2', c.vermilion, 1.7)
      },
      -0.12,
    )
  } else {
    // A koto soundboard, movable bridges and strings: a musical instrument in use.
    const board = 'M122 272Q160 219 219 206L520 148Q560 145 576 177L585 207Q563 247 533 257L220 332Q166 343 133 321Z'
    i.wash(board, c.gold, 0.67)
    pigment(i, board, 119, 139, 476, 209)
    i.brush(board, c.ink, 2.4)
    i.fill('M133 311Q165 333 222 319L543 246Q563 238 585 205L579 227Q564 254 538 262L218 339Q161 348 133 322Z', c.ink, 0.63)
    for (let n = 0; n < 8; n++) {
      const sx = 154 + n * 5,
        sy = 269 + n * 6,
        ex = 534 + n * 3,
        ey = 164 + n * 5
      i.line(`M${sx} ${sy}L${ex} ${ey}`, c.ink, n % 3 ? 1.35 : 1.85, 0.82)
      const gx = 271 + n * 17,
        gy = sy + ((ey - sy) * (gx - sx)) / (ex - sx)
      i.fill(`M${gx - 8} ${gy + 8}l7 -15l11 12l-5 0l-4 -4l-3 6Z`, c.paper)
      i.line(`M${gx - 8} ${gy + 8}l7 -15l11 12`, c.ink, 1.5)
    }
    i.thread('M164 305l-15 23q-7 15 -25 17')
    water(i, 430, 306, 194, 3)
  }
}
function workroom(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    const mat = 'M105 299L256 237L599 266L471 346Z'
    i.wash(mat, c.wash, 0.55)
    i.brush(mat, c.soft, 2)
    i.line('M117 302L472 351L590 277M154 317l5 24m300 13l-5 20m121 -80l-3 18', c.ink, 2.8, 0.9)
    paper(i, 286, 283, 0.62, -0.12)
    writing(i, 257, 281, 0.44, -0.15)
    i.at(426, 261, 0.78, () => {
      i.oval(0, 4, 33, 9, c.ink, 0.63)
      i.fill('M-31 0L-36-57Q-5-67 32-57L27 1Q0 10-31 0Z', c.indigo, 0.75)
      i.line('M-32-55Q-4-42 31-55M-21-41L-18-7', c.paper, 1.9, 0.68)
      brushTool(i, -15, -56, 0.46, -0.17)
      brushTool(i, 9, -53, 0.61, 0.23)
    })
    book(i, 180, 265, 0.45)
    i.at(517, 281, 0.51, () => {
      i.oval(0, 0, 57, 29, c.ink, 0.83)
      i.oval(10, -6, 35, 13, c.paper, 0.3)
      i.oval(9, -5, 27, 8, c.indigo, 0.8)
    })
    shadow(i, 362, 373, 164)
  } else if (page === 'quiz') {
    i.thread('M109 302Q148 310 179 278C217 237 267 246 301 263S374 294 415 250Q462 199 547 214')
    for (const [x, y] of [
      [139, 291],
      [288, 256],
      [518, 213],
    ]) {
      stone(i, x, y + 22, 55, 22, c.sage)
      i.line(`M${x - 5} ${y + 18}l4 3l7 -8`, c.paper, 1.3)
    }
    crane(i, 357, 194, 1.07, true)
    i.at(
      460,
      191,
      0.45,
      () => {
        i.fill('M-47-2L44-11L49 43L-44 48Z', c.paper)
        i.brush('M-47-2L44-11L49 43L-44 48Z M-46 0L-1 21L43-10', c.ink, 2)
        i.oval(0, 21, 4, 4, c.vermilion)
      },
      0.22,
    )
    water(i, 243, 330, 182, 3)
  } else {
    const tray = 'M140 196L504 145L583 277L211 343Z'
    i.wash(tray, c.sage, 0.41)
    i.brush(tray, c.ink, 3)
    i.line('M151 202L214 330L572 274M150 198L502 151L571 270', c.gold, 2)
    paper(i, 288, 237, 0.76, -0.16)
    writing(i, 247, 227, 0.79, -0.16)
    brushTool(i, 386, 282, 0.67, 0.88)
    bambooFlute(i, 434, 219, 0.66, -0.19)
    i.at(487, 276, 0.52, () => {
      i.oval(0, 0, 33, 14, c.ink, 0.82)
      i.oval(0, -3, 24, 9, c.indigo, 0.85)
      i.line('M-17-6q11 -4 21 -2', c.paper, 1.3)
    })
    shadow(i, 382, 353, 164)
  }
}
function compose(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    i.wash(
      'M130 324C214 293 211 232 327 248Q405 261 439 211Q473 160 562 166L565 174Q489 172 453 225Q415 285 320 267C235 251 229 323 148 349Z',
      c.sage,
      0.24,
    )
    const steps = [
      [181, 333, 102, 43],
      [237, 299, 79, 34],
      [280, 270, 66, 27],
      [342, 258, 54, 22],
      [400, 249, 45, 19],
      [439, 229, 32, 14],
    ]
    for (const [x, y, w, h] of steps) stone(i, x, y, w, h, c.indigo, -0.13)
    i.oval(500, 177, 51, 50, c.gold, 0.13)
    lantern(i, 492, 216, 0.91)
    reeds(i, 136, 338, 0.57, -1)
    water(i, 321, 354, 183, 3)
  } else if (page === 'quiz') {
    paper(i, 248, 250, 1.16, -0.22)
    i.brush('M183 246Q205 232 222 236', c.soft, 2.8, 0.78)
    i.line('M187 257l27 -6', c.soft, 1.3, 0.7)
    paper(i, 435, 228, 1.19, 0.15)
    writing(i, 365, 199, 1.56, 0.075)
    i.at(
      456,
      263,
      1,
      () => {
        i.thread('M-16 0l8 9q12 -22 30 -25')
        i.line('M-21 17q21 -6 38 -4', c.vermilion, 1)
      },
      0.02,
    )
    brushTool(i, 562, 223, 0.67, 0.68)
    shadow(i, 357, 341, 145)
  } else {
    const scroll = 'M126 185Q237 140 360 191Q443 224 526 175L564 245Q478 313 367 265Q250 213 155 273Z'
    i.wash(scroll, c.gold, 0.29)
    i.brush(scroll, c.soft, 1.8)
    for (let n = 0; n < 6; n++) {
      const x = 172 + n * 61,
        y = 212 + 18 * Math.sin((n - 2) * 0.85)
      i.oval(x, y, 8, 8, c.paper, 0.93)
      i.line(`M${x - 4} ${y}l3 4l7 -9`, n === 5 ? c.vermilion : c.ink, 1.9)
      i.line(`M${x - 10} ${y + 16}l21 -2`, c.soft, 1.4, 0.74)
    }
    stone(i, 311, 331, 144, 32, c.sage)
    stone(i, 319, 307, 113, 28, c.indigo)
    stone(i, 312, 286, 72, 21, c.soft)
    stone(i, 331, 271, 40, 13, c.gold)
    i.line('M207 355Q284 343 362 348T502 335', c.sage, 1.5, 0.6)
  }
}
function teapot(i: Ink, x: number, y: number, s: number, angle = 0) {
  const c = i.c
  i.at(
    x,
    y,
    s,
    () => {
      i.brush('M-59-33C-99-49-106 5-76 21Q-64 27-54 20', c.ink, 10)
      i.brush('M-61-32C-94-41-96 2-75 16', c.gold, 2.1, 0.81)
      const body =
        'M-56-35Q-41-50 5-49Q44-50 60-33Q67-23 70-12Q83-13 90-35Q96-48 110-49L124-48L118-41Q107-39 102-23Q95 7 68 15Q54 44 20 48Q-23 53-55 31Q-78 10-68-18Q-65-28-56-35Z'
      i.fill(body, c.paper)
      i.wash(body, c.indigo, 0.78)
      i.surface(body, [-72, -53, 200, 112], 'glaze')
      i.brush(body, c.ink, 2.3)
      i.fill('M-67 4Q-45 32 0 29Q44 29 65 12Q53 48 12 49Q-28 52-52 33Q-65 23-67 4Z', c.ink, 0.24)
      i.line('M-50-25Q-63-11-58 4M77-3Q92-9 96-23M-38 38Q-10 50 23 42', c.paper, 1.7, 0.78)
      i.line('M-44 21Q-19 17 2-12M-24 14q-1-10-10-17M-7-2q13 1 19-3', c.paper, 1.4, 0.89)
      for (const [px, py] of [
        [-33, -4],
        [-6, -4],
        [4, -12],
        [15, -6],
      ]) {
        for (let n = 0; n < 5; n++)
          i.oval(px + 2 * Math.cos(n * 1.257), py + 2 * Math.sin(n * 1.257), 1.8, 1.8, c.paper, 0.91)
        i.oval(px, py, 0.95, 0.95, c.gold)
      }
      i.fill('M-39-44Q-30-56-5-56L-4-61Q-12-66-3-71Q7-76 12-70Q17-65 7-61L8-56Q30-58 43-44Q4-32-39-44Z', c.sage, 0.92)
      i.brush('M-40-44Q4-32 43-44M-31-49Q-14-60 1-56Q24-60 36-49', c.ink, 2)
      i.oval(4, -67, 6, 4, c.gold, 0.85)
    },
    angle,
  )
}
function teaCup(i: Ink, x: number, y: number, s: number) {
  i.at(x, y, s, () => {
    i.fill('M-16-5Q-15 11-5 16L6 16Q16 12 19-7Z', i.c.sage, 0.73)
    i.oval(1, -5, 18, 6, i.c.ink, 0.78)
    i.oval(1, -6, 13, 3.4, i.c.gold, 0.87)
    i.line('M-16-4Q-15 14-4 16L7 16Q17 11 19-5', i.c.ink, 1.5)
  })
}
function directions(i: Ink, page: InkPage) {
  const c = i.c
  if (page === 'entry') {
    i.wash('M106 307Q200 263 335 297Q489 330 591 263L598 280Q492 348 338 310Q211 281 116 321Z', c.wash, 0.6)
    teapot(i, 336, 241, 1.27)
    teaCup(i, 505, 306, 1.17)
    teaCup(i, 188, 307, 0.8)
    i.brush('M332 139Q298 115 332 90Q349 79 337 62M350 141Q337 126 354 113', c.soft, 2, 0.51)
    i.thread('M470 233Q486 244 494 274')
    water(i, 353, 344, 310, 4)
  } else if (page === 'quiz') {
    i.at(309, 239, 1, () => {
      i.brush('M-126-40L-126-80L-85-80M179-80L218-80L218-39M218 66L218 101L177 101M-84 101L-126 101L-126 66', c.ink, 2.8)
      teapot(i, 39, 12, 0.89)
      teaCup(i, 132, 54, 0.75)
      i.brush('M50-64Q37-76 53-88Q63-95 54-107', c.soft, 1.6, 0.76)
      i.oval(-111, -64, 3.5, 3.5, c.vermilion)
      i.line('M-103-64h11', c.soft, 1.4)
    })
    i.thread('M216 359Q289 336 376 350Q434 355 511 334')
  } else {
    const tray = 'M126 269Q127 221 229 184Q372 134 489 164Q581 182 590 229Q592 283 479 322Q310 374 194 332Q134 309 126 269Z'
    i.wash(tray, c.gold, 0.41)
    i.brush(tray, c.soft, 2.5)
    i.line('M135 265Q146 301 199 319Q332 358 479 309Q554 282 578 250', c.gold, 2)
    teapot(i, 350, 233, 0.85, -0.11)
    for (const [x, y, s] of [
      [211, 256, 0.7],
      [252, 302, 0.8],
      [337, 319, 0.81],
      [445, 301, 0.78],
      [502, 262, 0.75],
    ])
      teaCup(i, x, y, s)
    i.dust(364, 355, 108, 9, c.soft, 54, 42)
  }
}

const dayScenes = [
  foundations,
  lineage,
  history,
  tokens,
  journey,
  learning,
  diffuse,
  cinema,
  sculpture,
  sound,
  workroom,
  compose,
  directions,
]

export function drawDayInk(ink: Ink, station: number, page: InkPage): void {
  ink.at(-57.6, -38.4, 1.16, () => dayScenes[station - 1]?.(ink, page))
}
