import { s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import { brushD, dry, f1, GY, stone, tone } from '../../ui/part3/art'

/**
 * Station 45's props (III·06 Briefing a new hand): the display stand with its Tết gift tower in a vermilion ribbon and
 * the dust on it, the sockets of a stone path, a sand tray on its stand with the approval seal, measuring tools, an
 * easel with the job sheet and its four drawings, gift boxes with their cards.
 */

/** the morning sun, low and to the right: clear of the voice above every scene and of the gate */
export const SUN: Pt = [1004, 236]

/** the stand's three boards, top to bottom */
export const TIERS = [356, 412, 466]

/** An open display stand from x0 to x1 on the ground, three boards, soaps on the top and bottom and two on the middle one. */
export function display(x0: number, x1: number) {
  const boards = TIERS.map((y, i) => brushD([[x0 - 8, y], [x1 + 8, y - 1 + i * 0.5]], 4, 0.03, 0.05, 0.6, 0.05)).join('')
  const posts = brushD([[x0, 338], [x0, GY + 3]], 5, 0.02, 0.05, 0.7, 0.05) + brushD([[x1, 338], [x1 + 1, GY + 3]], 3.4, 0.02, 0.05, 0.7, 0.05)
  const soaps: SVGElement[] = []
  const bar = (x: number, y: number) => soaps.push(
    s('rect', { class: 'p3-soap', x, y: y - 12, width: 22, height: 12, rx: 4 }),
    s('rect', { class: 'p3-soap-band', x: x + 8, y: y - 12, width: 6, height: 12 }))
  for (let x = x0 + 12; x < x1 - 20; x += 31) bar(x, TIERS[0] - 2), bar(x + 6, TIERS[2] - 2)
  bar(x0 + 12, TIERS[1] - 2)
  bar(x0 + 42, TIERS[1] - 2)
  return s('g', { class: 'p3-display' },
    s('ellipse', { class: 'p3-shadow', cx: (x0 + x1) / 2 + 8, cy: GY + 4, rx: (x1 - x0) * 0.6, ry: 6 }),
    tone(`M${x0} 340H${x1}V${GY}H${x0}Z`, 'k', 0.05),
    dry(tone(brushD([[x0 + 2, 344], [x0 + 2, GY]], 3, 0.05, 0.1, 0.4, 0.3), 'k2', 0.5)),
    ...soaps,
    tone(boards, 'k', 0.78), tone(posts, 'k', 0.82))
}

/** One gift box, base centred at (0, 0): w × hh, a lid strip and an ink foot. */
function gift(w: number, hh: number) {
  return s('g', { class: 'p3-gift' },
    s('rect', { class: 'p3-gift-box', x: -w / 2, y: -hh, width: w, height: hh, rx: 1.5 }),
    tone(`M${-w / 2 - 2} ${-hh}h${w + 4}v5h${-(w + 4)}Z`, 'k', 0.42),
    tone(brushD([[-w / 2, 0], [w / 2, 0]], 1.8, 0.05, 0.1, 0.5, 0) + brushD([[-w / 2, -hh], [-w / 2, 0]], 1.4, 0.05, 0.2, 0.4, 0), 'k', 0.75))
}

/** where the tower's three boxes and its ribbon stand: stacked, lined up like soap, shoved into the corner */
const AT = {
  stack: { boxes: [[648, 412], [686, 412], [667, 386]] as Pt[], ribbon: [667, 412] as Pt },
  row: { boxes: [[606, 412], [648, 412], [690, 412]] as Pt[], ribbon: [732, 412] as Pt },
  corner: { boxes: [[700, 412], [738, 412], [719, 386]] as Pt[], ribbon: [719, 412] as Pt },
}
export type Tower = keyof typeof AT

/** The Tết gift tower on the stand's middle board: three boxes and a vermilion ribbon with its bow. set() moves them. */
export function tower() {
  const boxes = [gift(36, 26), gift(36, 26), gift(34, 26)]
  const ribbon = s('g', { class: 'p3-ribbon' }, s('g', { class: 'p3-ribbon-in' },
    s('path', { class: 'p3-ribbon-band', d: 'M-2.4 -52H2.4V0H-2.4ZM-17 -41H17V-37H-17ZM-36 -15H36V-11H-36Z' }),
    s('path', { class: 'p3-ribbon-bow', d: 'M0 -53C-6 -64 -15 -62 -12 -55C-10 -51 -4 -52 0 -53ZM0 -53C6 -64 15 -62 12 -55C10 -51 4 -52 0 -53ZM0 -53L-6 -44M0 -53L5 -45' })))
  const g = s('g', { class: 'p3-tower' }, ...boxes, ribbon)
  const put = (el: SVGElement, [x, y]: Pt) => void ((el as SVGGElement).style.transform = `translate(${x}px, ${y}px)`)
  const set = (k: Tower) => {
    AT[k].boxes.forEach((p, i) => put(boxes[i], p))
    put(ribbon, AT[k].ribbon)
    ribbon.classList.toggle('is-slip', k === 'corner')
    ribbon.classList.toggle('is-off', k === 'row')
  }
  set('stack')
  return { g, set }
}

/** Dust over the stand: specks on every board and a grey bloom along each one; is-clean wipes it away. */
export function dust(x0: number, x1: number) {
  let d = ''
  for (let i = 0; i < 54; i++) {
    const y = TIERS[i % 3] - 3 - ((i * 7) % 5) * 3, x = x0 + 6 + ((i * 53) % (x1 - x0 - 12))
    d += `M${x} ${y}h${1.4 + (i % 3)}v1.4h${-1.4 - (i % 3)}Z`
  }
  const bloom = TIERS.map((y) => brushD([[x0 + 4, y - 3], [x1 - 4, y - 4]], 5, 0.2, 0.2, 0.4, 0.3)).join('')
  return s('g', { class: 'p3-dust' }, dry(tone(bloom, 'k3', 0.22)), tone(d, 'k2', 0.55))
}

/** A cloth in the worker's hand (the worker carries it from the start). */
export const cloth = () => s('path', { class: 'p3-cloth', d: 'M12 -36Q20 -40 26 -34L24 -24Q18 -28 12 -26Z' })

/** A sunken place for a stepping stone, centred on (x, y): the hollow, the stone laid in it, the crack of a cracked one. */
export function socket(x: number, y: number, seed: number) {
  const g = s('g', { class: 'p3-sock' },
    s('ellipse', { class: 'p3-hollow', cx: x, cy: y + 2, rx: 36, ry: 13 }),
    s('g', { class: 'p3-laid' }, stone(x, y, 33, 12, seed),
      s('path', { class: 'p3-crack', d: `M${x - 20} ${y - 6}l9 5l-3 5l11 3l4 -6l12 4` })))
  return {
    g,
    /** 0 empty · 1 laid · 2 cracked; gap marks it as the place the worker stopped */
    set(state: number, gap = false) {
      g.classList.toggle('is-laid', state > 0)
      g.classList.toggle('is-cracked', state === 2)
      g.classList.toggle('is-gap', gap)
    },
  }
}

/**
 * A sand tray leaning on its stand, x0 to x1, bottom edge at y1: a wooden rim round raked sand, the top edge a little
 * narrower (it leans back). fit(top) sets the top edge (a phone gives it more sky).
 */
export function sandTray(x0: number, x1: number, y1: number) {
  const rim = s('path', { class: 'p3-board-wood' })
  const sand = s('path', { class: 'p3-sand' })
  const rake = s('path', { class: 'p3-rake' })
  const edge = s('path', { class: 'p3-k', 'fill-opacity': 0.8 })
  // a tray set low stands nearer, in front of the yard line
  const floor = Math.max(GY + 8, y1 + 30)
  const legs = tone(brushD([[x0 + 40, y1], [x0 + 22, floor]], 4.4, 0.03, 0.1, 0.6, 0.05) + brushD([[x1 - 40, y1], [x1 - 22, floor]], 3.4, 0.03, 0.1, 0.6, 0.05) + brushD([[(x0 + x1) / 2, y1 - 20], [(x0 + x1) / 2 + 2, floor - 4]], 3, 0.03, 0.1, 0.6, 0.05), 'k', 0.8)
  return {
    g: s('g', { class: 'p3-tray-stand' }, s('ellipse', { class: 'p3-shadow', cx: (x0 + x1) / 2 + 8, cy: floor + 1, rx: (x1 - x0) * 0.55, ry: 6 }), legs, rim, sand, rake, edge),
    fit(top: number) {
      const k = 16, r = 10
      rim.setAttribute('d', `M${x0 + k} ${top}H${x1 - k}L${x1} ${y1}H${x0}Z`)
      sand.setAttribute('d', `M${x0 + k + r} ${top + r}H${x1 - k - r}L${x1 - r} ${y1 - r}H${x0 + r}Z`)
      let d = ''
      for (let y = top + r + 14; y < y1 - r - 4; y += 12) {
        const u = (y - top) / (y1 - top), a = x0 + k * (1 - u) + r + 6, b = x1 - k * (1 - u) - r - 6
        d += `M${a} ${y}Q${(a + b) / 2} ${y + 2.5} ${b} ${y}`
      }
      rake.setAttribute('d', d)
      edge.setAttribute('d', brushD([[x0 + k - 3, top], [x1 - k + 3, top - 1]], 3.4, 0.03, 0.05, 0.6, 0.05) + brushD([[x0 - 4, y1], [x1 + 4, y1]], 5, 0.03, 0.05, 0.6, 0.05)
        + brushD([[x0 + k, top], [x0, y1]], 4, 0.03, 0.1, 0.6, 0.05) + brushD([[x1 - k, top], [x1, y1]], 2.6, 0.03, 0.1, 0.6, 0.05)
        + brushD([[x0 + k + r, top + r], [x1 - k - r, top + r]], 1, 0.1, 0.1, 0.5, 0) + brushD([[x0 + k + r, top + r], [x0 + r, y1 - r]], 1, 0.1, 0.1, 0.5, 0))
    },
  }
}

/** The approval seal stamped at (x, y): a vermilion square with a pale mark cut in it. */
export const stamp = (x: number, y: number) =>
  s('g', { class: 'p3-stamp', transform: `translate(${x} ${y})` }, s('g', { class: 'p3-stamp-in' },
    s('rect', { class: 'p3-stamp-face', x: -17, y: -17, width: 34, height: 34, rx: 3 }),
    s('path', { class: 'p3-stamp-cut', d: 'M-9 -9H9M0 -9V10M-9 1H9M-6 10H7' })))

/** The three measuring tools, each drawn around its own centre: a bamboo ruler, the approved sample, the source ledger. */
export function tools() {
  let ticks = ''
  for (let x = -36; x <= 36; x += 6) ticks += `M${x} -4v${x % 18 ? 4 : 7}`
  return [
    s('g', { class: 'p3-mtool' }, s('rect', { class: 'p3-ruler', x: -42, y: -5, width: 84, height: 11, rx: 2 }), s('path', { class: 'p3-ticks', d: ticks })),
    s('g', { class: 'p3-mtool' }, s('rect', { class: 'p3-prop-paper', x: -18, y: -24, width: 36, height: 48, rx: 1 }),
      tone(brushD([[-11, -14], [11, -14]], 0.9, 0.1, 0.1, 0.5, 0) + brushD([[-11, -6], [8, -6]], 0.9, 0.1, 0.1, 0.5, 0) + brushD([[-11, 2], [10, 2]], 0.9, 0.1, 0.1, 0.5, 0), 'k', 0.5),
      s('path', { class: 'p3-okmark', d: 'M-6 13l4 4l8 -9' })),
    s('g', { class: 'p3-mtool' }, s('rect', { class: 'p3-book-cover', x: -17, y: -24, width: 34, height: 46, rx: 1 }),
      s('rect', { class: 'p3-book-title', x: 4, y: -19, width: 8, height: 24 }),
      tone(brushD([[-17, -24], [-17, 22]], 2.4, 0.05, 0.2, 0.3, 0.1) + brushD([[-12, -23], [-12, 21]], 0.9, 0.1, 0.1, 0.5, 0), 'k', 0.8)),
  ]
}

/** An easel with a sheet of paper from x0 to x1, top to bottom. */
export function easel(x0: number, x1: number, top: number, bot: number) {
  const cx = (x0 + x1) / 2, floor = Math.max(GY + 6, bot + 26)
  return s('g', { class: 'p3-easel' },
    s('ellipse', { class: 'p3-shadow', cx: cx + 8, cy: floor, rx: (x1 - x0) * 0.5, ry: 6 }),
    tone(brushD([[cx, top - 14], [cx + 4, floor - 2]], 4, 0.03, 0.1, 0.6, 0.05), 'k', 0.6),
    tone(brushD([[x0 + 26, top + 20], [x0 + 4, floor]], 4.4, 0.03, 0.1, 0.6, 0.05) + brushD([[x1 - 26, top + 20], [x1 - 4, floor]], 3.4, 0.03, 0.1, 0.6, 0.05), 'k', 0.82),
    s('rect', { class: 'p3-easel-paper', x: x0, y: top, width: x1 - x0, height: bot - top, rx: 1.5 }),
    tone(brushD([[x0 - 8, bot + 2], [x1 + 8, bot + 1]], 4.4, 0.03, 0.05, 0.6, 0.05), 'k', 0.85))
}

/** A short line of writing from (x, y), w long. */
const line = (x: number, y: number, w: number) => brushD([[x, y], [x + w, y + 0.4]], 2, 0.1, 0.2, 0.4, 0.05)

/** One of the four jobs drawn on the easel's sheet, with the mistake in it: fix() mends it, show() brings it up. */
export interface Job {
  g: SVGGElement
  /** the mistake, ringed by the circle */
  at: Pt
  r: Pt
  fix(on: boolean): void
}

/** The four jobs on a sheet whose drawing area starts at (x, y): descriptions, square photos, a post's layout, a sales table. */
export function jobs(x: number, y: number): Job[] {
  const mk = (kids: SVGElement[], err: SVGElement, at: Pt, r: Pt): Job => {
    const g = s('g', { class: 'p3-job' }, ...kids, err) as SVGGElement
    return { g, at, r, fix: (on) => void err.classList.toggle('is-fixed', on) }
  }
  // four descriptions of three lines; the third runs to a fourth
  const desc = [0, 1, 2, 3].map((k) => tone([0, 1, 2].map((l) => line(x + k * 52, y + 12 + l * 12, 38 - l * 4 - (k % 2) * 4)).join(''), 'k', 0.78))
  const descErr = s('g', { class: 'p3-err is-gone' }, tone(line(x + 104, y + 48, 30), 'k', 0.78))
  // three photo frames; the middle one is taller than wide
  const photo = (px: number, hh: number) => s('g', null,
    s('rect', { class: 'p3-photo', x: px, y: y + 4, width: 48, height: hh, rx: 1 }),
    tone(`M${px + 6} ${y + hh - 2}l12 -16l9 9l7 -6l10 13Z`, 'k', 0.4))
  const photoErr = s('g', { class: 'p3-err is-squash' }, photo(x + 65, 64))
  // a post: the frame, a photo block, lines; its title bar sits off to the right
  const post = [
    s('rect', { class: 'p3-photo', x: x + 4, y: y + 2, width: 184, height: 112, rx: 1 }),
    s('rect', { class: 'p3-photo is-fill', x: x + 18, y: y + 38, width: 74, height: 62 }),
    tone(line(x + 106, y + 46, 66) + line(x + 106, y + 60, 58) + line(x + 106, y + 74, 62), 'k', 0.78),
  ]
  const postErr = s('g', { class: 'p3-err is-shift' }, s('rect', { class: 'p3-titlebar', x: x + 74, y: y + 12, width: 100, height: 13, rx: 2 }))
  // a sales table: five rows of three numbers; one row is short a number
  let grid = '', nums = ''
  for (let r = 0; r <= 5; r++) grid += `M${x + 14} ${y + 6 + r * 20}H${x + 174}`
  for (let c = 0; c <= 4; c++) grid += `M${x + 14 + c * 40} ${y + 6}V${y + 106}`
  for (let r = 0; r < 5; r++) for (let c = 1; c < 4; c++) if (!(r === 3 && c === 3)) nums += line(x + 22 + c * 40, y + 17 + r * 20, 18 + ((r + c) % 3) * 3)
  const table = [s('path', { class: 'p3-grid', d: grid }), tone(nums + [0, 1, 2, 3, 4].map((r) => line(x + 20, y + 17 + r * 20, 24)).join(''), 'k', 0.78)]
  const tableErr = s('g', { class: 'p3-err is-add' }, tone(line(x + 142, y + 77, 20), 'k', 0.78))
  return [
    mk(desc, descErr, [x + 123, y + 34], [34, 32]),
    mk([photo(x, 48), photo(x + 130, 48)], photoErr, [x + 89, y + 36], [36, 42]),
    mk(post, postErr, [x + 124, y + 18], [62, 15]),
    mk(table, tableErr, [x + 152, y + 76], [24, 13]),
  ]
}

/** The circle that rings a mistake (vermilion when the worker finds it, ink when Mai does). */
export const ring = (cls = '') => s('ellipse', { class: `p3-mring ${cls}`.trim(), pathLength: 100 })

/** The 40 gift boxes stepped along the veranda: four rows of ten, the first four at the front left. Returns each card. */
/** where the gift stacks stand on the veranda: the first four apart, then seven stacks for the other 36 */
export const STACKS = { x: [590, 646, 684, 722, 760, 798, 836, 874], n: [4, 5, 5, 6, 5, 5, 5, 5], floor: 470 }

/** Forty gift boxes hand-stacked on the veranda, each with a lid, a cord and a card tucked under the cord. */
export function giftStacks() {
  const cards: SVGElement[] = []
  const stacks: SVGElement[][] = []
  const { x: xs, n: ns, floor } = STACKS
  xs.forEach((sx, j) => {
    const col: SVGElement[] = []
    for (let l = 0; l < ns[j]; l++) {
      const w = 31 + ((j * 7 + l * 3) % 5), x = sx + (((j + l * 2) % 3) - 1) * 1.4, y = floor - l * 15
      const cord = x - w * 0.2
      const card = s('g', { class: 'p3-gcard' },
        s('rect', { class: 'p3-gcard-face', x: x + 2, y: y - 10.5, width: 10, height: 7.5, rx: 0.6 }),
        s('circle', { class: 'p3-gcard-price', cx: x + 9, cy: y - 8, r: 2 }))
      const top = l === ns[j] - 1
      col.push(s('g', { class: 'p3-gbox' },
        s('rect', { class: 'p3-gift-box', x: x - w / 2, y: y - 12, width: w, height: 12, rx: 0.8 }),
        s('rect', { class: 'p3-gift-lid', x: x - w / 2 - 1, y: y - 15, width: w + 2, height: 4, rx: 0.8 }),
        s('path', { class: 'p3-gift-cord', d: `M${f1(cord - 0.8)} ${y - 15}V${y}M${f1(cord + 0.8)} ${y - 15}V${y}` }),
        // the top box of each stack wears the bow
        top ? s('path', { class: 'p3-gift-knot', d: `M${f1(cord)} ${y - 15}c-5 -6 -10 -2 -6 1c-4 2 -1 4 6 -1Zm0 0c5 -6 10 -2 6 1c4 2 1 4 -6 -1Z` }) : s('g'),
        card))
      cards.push(card)
    }
    stacks.push(col)
  })
  const [a, b] = [xs[0] - 30, xs[xs.length - 1] + 30]
  const deck = s('path', { class: 'p3-engawa', d: `M${a} ${floor}H${b}L${b + 12} ${floor + 14}H${a - 12}Z` })
  return {
    g: s('g', { class: 'p3-gifts' }, deck, tone(brushD([[a - 14, floor + 15], [b + 14, floor + 14]], 2.4, 0.04, 0.08, 0.4, 0.08), 'k', 0.8), ...stacks.flat()),
    // the order the worker does them: the small stack first, then stack by stack
    cards,
    batch: stacks[0],
  }
}

/** a stepping stone of the take-home path, with a lantern glow that comes up under it */
export function pathStone(x: number, y: number, seed: number, i: number) {
  const g = s('g', { class: 'p3-pstone', style: `--i:${i}` }, s('ellipse', { class: 'p3-pglow', cx: x, cy: y + 2, rx: 44, ry: 15 }), stone(x, y, 30, 10.5, seed))
  return g
}

