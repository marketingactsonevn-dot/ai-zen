import type { Ink, InkPage } from './station-ink-drawing'

/** Ground for Part 3: a soft lilac wash under the motif and a low peach sun behind it. */
function ground(ink: Ink) {
  const { c } = ink
  ink.wash('M70 352Q190 330 360 338T650 348Q560 368 360 370T70 352Z', c.wash, .2)
  ink.oval(520, 196, 62, 62, c.gold, .2)
  ink.brush('M96 360q70-8 150-4m60 2q120 8 250-4m40-2q40-2 70 0', c.soft, 1.5, .6)
}

/** A woven basket at (x, y), base on the ground. */
function basket(ink: Ink, x: number, y: number, rim: string) {
  const { c } = ink
  ink.at(x, y, 1, () => {
    ink.fill('M-34 -34L-24 0H24L34 -34Z', c.gold, .22)
    ink.line('M-34 -34L-24 0H24L34 -34', c.ink, 1.6)
    ink.line('M-30 -22H30M-27 -11H27M-12 -34L-8 0M12 -34L8 0', c.soft, 1, .7)
    ink.brush('M-38 -35Q0 -41 38 -35', rim, 2.6)
  })
}

/** A garden gate: two posts, a curved roof, doors ajar and a bell under the roof. */
function gate(ink: Ink, open: number) {
  const { c } = ink
  ink.brush('M214 132V346M392 132V346', c.ink, 4.2)
  ink.brush('M190 136Q303 104 416 136', c.ink, 5)
  ink.line('M200 148H406', c.soft, 1.4, .8)
  const w = 86 * (1 - open)
  ink.fill(`M218 170H${218 + w}V340H218Z`, c.wash, .22)
  ink.fill(`M388 170H${388 - w}V340H388Z`, c.wash, .22)
  ink.line(`M218 170H${218 + w}V340M388 170H${388 - w}V340`, c.ink, 1.5)
  // the bell
  ink.line('M303 148V160', c.ink, 1.2)
  ink.fill('M293 182Q293 162 303 160Q313 162 313 182L316 186H290Z', c.vermilion, .78)
  ink.oval(303, 190, 2.6, 2.6, c.ink)
}

/** Three wooden signs on one post, read top to bottom; the top one carries the red mark. */
function signs(ink: Ink) {
  const { c } = ink
  ink.brush('M360 120V350', c.ink, 4)
  for (let i = 0; i < 3; i++) {
    const y = 140 + i * 62
    ink.fill(`M262 ${y}H458V${y + 44}H262Z`, c.gold, .16)
    ink.line(`M262 ${y}H458V${y + 44}H262Z`, c.ink, 1.6)
    ink.line(`M284 ${y + 17}H${400 - i * 24}M284 ${y + 29}H${360 - i * 12}`, c.soft, 1.2, .75)
    ink.oval(442, y + 22, 7, 7, i ? c.soft : c.vermilion, i ? .5 : .85)
  }
  ink.brush('M480 160q20 34 0 70m0 22q20 34 0 70', c.indigo, 1.4, .5)
}

/** The house rules: one sheet pinned on a post, four short lines, the third one in red. */
function sheet(ink: Ink) {
  const { c } = ink
  ink.brush('M330 110V350', c.ink, 4)
  ink.fill('M262 136H398V292H262Z', c.paper, .96)
  ink.line('M262 136H398V292H262Z', c.ink, 1.5)
  ink.brush('M262 136H398', c.ink, 4)
  for (let i = 0; i < 4; i++) ink.line(`M278 ${170 + i * 28}h${92 - i * 8}`, i === 2 ? c.vermilion : c.soft, 1.6, .85)
  ink.oval(330, 146, 3.4, 3.4, c.vermilion)
}

/** Part 3 · Dawn Garden station pictures, one composition per page. */
export function drawDawnInk(ink: Ink, station: number, page: InkPage) {
  ground(ink)
  // shortcut: station 42 is the only Part 3 station built so far; 40 and 41 reuse its gate until they get their own.
  void station
  if (page === 'entry') {
    gate(ink, .22)
    basket(ink, 470, 350, ink.c.ink)
    basket(ink, 552, 350, ink.c.ink)
    basket(ink, 634, 350, ink.c.vermilion)
  } else if (page === 'quiz') {
    signs(ink)
  } else {
    sheet(ink)
    basket(ink, 470, 350, ink.c.ink)
  }
}
