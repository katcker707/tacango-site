// Mesón camba: el Tacango del centro es la FOTO REAL de la masa.
// Capas (de atrás hacia adelante): tabla + hoja de plátano · masa entera · crema ·
// fila de atrás · frutas · toppings · salsas · CARA DELANTERA de la masa (recortada).
// Así los ingredientes quedan metidos adentro de la masa real, no encima.
//
// Recortes fotográficos de ingredientes: src/cutouts.js. Mientras falte uno, se usa
// su dibujo (illustration.js) con el mismo tamaño y posición.
import shells from './shell-layout.json'
import { cutouts, onTaco } from './cutouts.js'
import { pieceMarkup, CREAMS } from './illustration.js'

const W = 800, H = 500
export const SHELL_BOX = { x: 105, w: 590 }                  // dónde va la foto de la masa en el escenario
const SAUCE = { mani: { c: '#B5702F', hi: '#E9B27C' }, miel: { c: '#F2A516', hi: '#FFE08A' } }
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const f = n => Math.round(n * 10) / 10
const pct = (v, total) => f(v / total * 100)

/** Caja de la foto de la masa (unidades del escenario 800×500), centrada en (400, 250). */
export function shellBox(base) {
  const s = shells[base] || shells.panqueque
  const w = Math.min(SHELL_BOX.w, 415 * s.w / s.h), h = w * s.h / s.w   // cabe entera, apoyada sobre el plato
  return { x: 400 - w / 2, y: 472 - h, w, h, aspect: s.w / s.h }
}
/** Punto de la boca (u: 0 = punta izquierda, 1 = derecha) desplazado `off` hacia adentro de la abertura. */
function mouth(base, u, off = 0) {
  const s = shells[base] || shells.panqueque, b = shellBox(base), m = s.mouth
  const t = Math.max(0, Math.min(1, u)) * (m.length - 1), i = Math.min(m.length - 2, Math.floor(t)), k = t - i
  const p = [m[i][0] + (m[i + 1][0] - m[i][0]) * k, m[i][1] + (m[i + 1][1] - m[i][1]) * k]
  const dx = (m[i + 1][0] - m[i][0]) * b.w, dy = (m[i + 1][1] - m[i][1]) * b.h, len = Math.hypot(dx, dy) || 1
  const nx = dy / len, ny = -dx / len                         // normal hacia arriba-izquierda (la abertura)
  const x = b.x + p[0] * b.w + nx * off, y = b.y + p[1] * b.h + ny * off
  return { x, y, rot: Math.atan2(dy, dx) * 180 / Math.PI }
}

/**
 * Emplatado sobre la masa real: posiciones según la combinación completa.
 * Frutas en dos filas a lo largo de la boca (alternando), oreo atrás en abanico,
 * granola/chocolate en los huecos, coco espolvoreado, salsas en hilo.
 * Devuelve { id: [{x, y, size, rot}] } en unidades 800×500.
 */
export function arrangement(sel) {
  const out = {}, base = sel.base || 'panqueque', fruits = sel.fruits || [], tops = sel.toppings || [], r = rand(11)
  const k = fruits.length, total = [0, 6, 7, 8, 8, 10][Math.min(k, 5)]
  const span = (n, a, b) => Array.from({ length: n }, (_, i) => a + (b - a) * (n === 1 ? .5 : i / (n - 1)))
  // Frutas repartidas de punta a punta, alternando fila de atrás y de adelante y mezclando los tipos.
  const us = span(total, .13, .89)
  us.forEach((u, i) => {
    const id = fruits[i % k], back = i % 2 === 0, p = mouth(base, u, back ? 58 : 34), taper = .72 + .28 * Math.sin(Math.PI * u)
    ;(out[id] ||= []).push({ x: p.x, y: p.y, size: (back ? 96 : 104) * taper, rot: Math.round(p.rot * .35 + (r() - .5) * 18) })
  })
  // Granola / chocolate en los huecos entre frutas, repartidos entre los tipos elegidos.
  const sprinkles = tops.filter(t => t === 'granola' || t === 'chocolate')
  if (sprinkles.length) {
    const gaps = k ? us.slice(0, -1).map((u, i) => (u + us[i + 1]) / 2) : span(7, .14, .88)
    gaps.forEach((u, i) => { const id = sprinkles[i % sprinkles.length], p = mouth(base, u, (k ? 46 : 26) + (i % 2) * 12)
      ;(out[id] ||= []).push({ x: p.x, y: p.y, size: 52, rot: Math.round((i * 47) % 60 - 30) }) })
  }
  if (tops.includes('oreo')) out.oreo = [.26, .5, .74].map((u, i) => { const p = mouth(base, u, k ? 76 : 48); return { x: p.x, y: p.y, size: 96, rot: Math.round(p.rot * .5 + (i - 1) * 12) } })
  if (tops.includes('coco')) { const photo = !!cutouts.coco, n = photo ? 7 : 12
    out.coco = span(n, .12, .9).map((u, i) => { const p = mouth(base, u, (k ? 56 : 32) + (i % 3) * 8); return { x: p.x, y: p.y, size: photo ? 66 : 26, rot: photo ? Math.round(r() * 20 - 10) : Math.round(r() * 120 - 60) } }) }
  tops.filter(t => SAUCE[t]).forEach((id, n) => { const p = mouth(base, .5, k ? 30 : 14); out[id] = [{ x: p.x, y: p.y, size: 280, rot: 0, n }] })
  return out
}
export const backRow = id => id === 'oreo'
export const layerSignature = (id, sel) => JSON.stringify(arrangement(sel)[id] || [])

/* ------------------------------------------------------------ capas HTML */
const layer = body => `<div class="mesa-layer">${body}</div>`
const piece = (id, extra = '') => onTaco(id) ? `<img src="${onTaco(id)}" alt="" draggable="false"${extra}>` : pieceMarkup(id)
const placed = (p, html, k, cls = 'slot') =>
  `<div class="${cls}" data-x="${f(p.x / W * 100)}" data-y="${f(p.y / H * 100)}" style="left:${pct(p.x, W)}%;top:${pct(p.y, H)}%;width:${pct(p.size, W)}%;--r:${p.rot}deg"><div class="piece-enter" style="--k:${k}">${html}</div></div>`

export function boardHtml() {
  // Plato blanco (sin hoja), con el contorno del estilo ilustrado anterior.
  return layer(`<svg class="mesa-board" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <ellipse cx="402" cy="452" rx="335" ry="52" fill="#0b2a86" opacity=".28"/>
    <ellipse cx="400" cy="438" rx="330" ry="58" fill="#fff" stroke="#191919" stroke-width="5"/>
    <ellipse cx="400" cy="432" rx="262" ry="38" fill="#EEF0F7" stroke="#D5DAE8" stroke-width="2"/>
    <path d="M160 450 C250 476 550 476 640 450" stroke="#191919" stroke-opacity=".12" stroke-width="6" fill="none"/>
  </svg>`)
}
export function shadowHtml(base) {
  const b = shellBox(base)
  return layer(`<div class="mesa-shadow" style="left:${pct(b.x + b.w * .08, W)}%;top:${pct(b.y + b.h * .86, H)}%;width:${pct(b.w * .84, W)}%"></div>`)
}
export function shellHtml(base, part) {
  const b = shellBox(base)
  return layer(`<img class="mesa-shell mesa-${part}" src="/assets/builder/masas/${base}-${part}-toon.webp" alt="" draggable="false" style="left:${pct(b.x, W)}%;top:${pct(b.y, H)}%;width:${pct(b.w, W)}%">`)
}
export function creamHtml(id, base) {
  const c = CREAMS[id] || CREAMS.chantilly, r = rand(id.length * 7)
  let body = ''
  for (let i = 0, u = .02; u <= .99; u += .045, i++) {
    const taper = .5 + .5 * Math.sin(Math.PI * u), p = mouth(base, u, 22 + r() * 12), s = (92 + r() * 20) * taper
    const html = onTaco(id) ? `<img src="${onTaco(id)}" alt="" draggable="false">`
      : `<svg viewBox="0 0 100 80"><defs><radialGradient id="cd-${id}-${i}" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="${c.top}"/><stop offset=".6" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.low}"/></radialGradient></defs><path d="M8 62 C2 44 18 30 30 28 C30 14 44 6 52 8 C64 6 76 16 74 28 C88 30 98 44 92 62 C80 76 20 76 8 62Z" fill="url(#cd-${id}-${i})"/><ellipse cx="38" cy="26" rx="10" ry="5" fill="#fff" opacity=".45"/></svg>`
    body += placed({ x: p.x, y: p.y - (onTaco(id) ? s * .12 : 0), size: onTaco(id) ? s * .92 : s, rot: onTaco(id) ? Math.round(p.rot * .25 + r() * 10 - 5) : Math.round(r() * 30 - 15) }, html, i, 'slot cream-dollop')
  }
  return layer(`<div class="cream-enter">${body}</div>`)
}
export function piecesHtml(id, sel) {
  const list = arrangement(sel)[id] || []
  if (SAUCE[id]) return drizzleHtml(id, list[0], sel)
  const c = CREAMS[sel.cream] || CREAMS.chantilly
  return layer(list.map((p, i) => placed(p, piece(id), i) + (['frutilla', 'mango', 'guineo', 'achachairu', 'cupuazu'].includes(id) && i % 2 === 0 ? splash(p, c.mid, i) : '')).join(''))
}
function splash(p, color, i) {
  return `<div class="splash" style="left:${pct(p.x, W)}%;top:${pct(p.y + p.size * .2, H)}%">${[0, 1, 2, 3].map(k => `<i style="background:${color};--dx:${(k - 1.5) * 9}px;--dy:${-8 - (k % 2) * 6}px"></i>`).join('')}</div>`
}
function drizzleHtml(id, p = { n: 0 }, sel = {}) {
  const { c, hi } = SAUCE[id], base = sel.base || 'panqueque', n = p.n || 0, off = (sel.fruits?.length ? 50 : 30) - n * 8
  const pts = []
  for (let u = .12; u <= .9; u += .01) { const q = mouth(base, u, off + Math.sin(u * 44 + n * 2) * 10); pts.push([q.x, q.y]) }
  const d = 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')
  return layer(`<svg class="mesa-drizzle" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g class="drizzle">
    <path d="${d}" pathLength="1" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.5 4)"/>
    <path d="${d}" pathLength="1" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" pathLength="1" fill="none" stroke="${hi}" stroke-width="3" stroke-linecap="round" opacity=".9" transform="translate(-1.5 -2.5)"/></g></svg>`)
}
export function sparklesHtml() {
  const star = (x, y, s, k) => `<path class="sparkle" style="--k:${k}" d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="#F9C80E" stroke="#191919" stroke-width="2.5"/>`
  return layer(`<svg viewBox="0 0 800 500" aria-hidden="true">${star(150, 120, 18, 0) + star(660, 90, 14, 1) + star(690, 240, 20, 2) + star(120, 280, 12, 3) + star(420, 40, 14, 4)}</svg>`)
}

/** Pila completa (estática) para tarjetas de resultado y de pago. */
export function mesaStaticHtml(sel) {
  const parts = [boardHtml()]
  if (sel.base) parts.push(shadowHtml(sel.base), shellHtml(sel.base, 'back'))
  if (sel.cream) parts.push(creamHtml(sel.cream, sel.base))
  ;(sel.toppings || []).filter(backRow).forEach(id => parts.push(piecesHtml(id, sel)))
  ;(sel.fruits || []).forEach(id => parts.push(piecesHtml(id, sel)))
  ;(sel.toppings || []).filter(id => !backRow(id)).forEach(id => parts.push(piecesHtml(id, sel)))
  if (sel.base) parts.push(shellHtml(sel.base, 'front'))
  return `<div class="mesa-static" aria-hidden="true">${parts.join('')}</div>`
}
