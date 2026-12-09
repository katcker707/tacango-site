// Ilustración cartoon animada del constructor «Armá el tuyo».
// Estilo de referencia: contorno grueso, colores planos con una sombra (cel shading),
// taco inclinado y relleno que desborda por la boca en un montón abultado.
// Escenario de referencia 800×500 (igual que scene.js). Animaciones en src/scene.css.

const W = 800, H = 500
const INK = '#2B1408'                  // contorno
const TILT = -9                         // inclinación del taco (grados)
const PIV = [400, 300]
const FACE = { cx: 400, cy: 338, rx: 212, ry: 168 }   // cara frontal (media luna)
const BACK = { cx: 398, cy: 334, rx: 222, ry: 198 }   // pared interior que asoma

const rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const f = n => Math.round(n * 10) / 10
const rad = d => d * Math.PI / 180
const svg = (body, vb = `0 0 ${W} ${H}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${body}</svg>`
const tilt = body => `<g transform="rotate(${TILT} ${PIV[0]} ${PIV[1]})">${body}</g>`
const inner = s => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
// el relleno es más alto al centro y se angosta hacia las puntas del taco
const taper = t => Math.sin(rad(t - 180))

// punto sobre la boca del taco: ángulo 180°(izq)→270°(arriba)→360°(der); off = distancia hacia afuera
function mouth(theta, off = 0) {
  const x = FACE.cx + (FACE.rx + off) * Math.cos(rad(theta)), y = FACE.cy + (FACE.ry + off) * Math.sin(rad(theta))
  const dx = x - PIV[0], dy = y - PIV[1], c = Math.cos(rad(TILT)), s = Math.sin(rad(TILT))
  return { x: PIV[0] + dx * c - dy * s, y: PIV[1] + dx * s + dy * c, rot: theta - 270 + TILT }
}
const facePath = `M${FACE.cx - FACE.rx} ${FACE.cy} A${FACE.rx} ${FACE.ry} 0 0 1 ${FACE.cx + FACE.rx} ${FACE.cy} Q${FACE.cx} ${FACE.cy + 46} ${FACE.cx - FACE.rx} ${FACE.cy} Z`

/* ------------------------------------------------------------- plato */
export function plateSvg() {
  return svg(`<ellipse cx="400" cy="384" rx="296" ry="74" fill="#0B2A86" opacity=".28"/>
    <ellipse cx="400" cy="370" rx="292" ry="70" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="400" cy="372" rx="236" ry="50" fill="#E9EDF5"/>
    <path d="M150 360 Q190 330 300 318" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>`)
}
export function shadowSvg() {
  return svg(`<ellipse cx="408" cy="372" rx="200" ry="30" fill="#7C8AB0" opacity=".55"/>`)
}

/* ------------------------------------------------------------- masas */
// panqueque = panqueque por dentro, bañado en chocolate negro por fuera
// panqueque-blanco = panqueque por dentro, bañado en chocolate blanco
// cunape = masa de cuñapé horneada (sin baño)
const DOUGH = {
  panqueque: { inner: '#DDA04E', innerHi: '#F4C77A', coat: { base: '#4E2412', shade: '#341508', hi: '#9A5A36', edge: '#F2C371' } },
  'panqueque-blanco': { inner: '#DDA04E', innerHi: '#F4C77A', coat: { base: '#F7EFE1', shade: '#DCCDB3', hi: '#FFFFFF', edge: '#F2C371' } },
  cunape: { inner: '#E8C277', innerHi: '#FBE3A6', face: '#F6DD9C', spot: '#DFA34C', shade: '#D9A45A' },
  avena: { inner: '#D2A066', innerHi: '#EFCB92', oats: true, coat: { base: '#4E2412', shade: '#341508', hi: '#9A5A36', edge: '#D9A066' } },
  'avena-blanco': { inner: '#D2A066', innerHi: '#EFCB92', oats: true, coat: { base: '#F4EBDA', shade: '#D8C8AC', hi: '#FFFFFF', edge: '#D9A066' } }
}
const doughOf = kind => DOUGH[kind] || DOUGH.panqueque

function oatFlakes(clip, kind) {
  const r = rand(17); let o = ''
  for (let i = 0; i < 26; i++) { const t = 200 + r() * 140, rr = .82 + r() * .12, x = BACK.cx + BACK.rx * rr * Math.cos(rad(t)), y = BACK.cy + BACK.ry * rr * Math.sin(rad(t)); o += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(4 + r() * 2.5)}" ry="${f(2 + r())}" fill="#F0D7A8" stroke="#9C6A35" stroke-width="1" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>` }
  return `<defs><clipPath id="oat-${kind}"><path d="${clip}"/></clipPath></defs><g clip-path="url(#oat-${kind})">${o}</g>`
}
/* ------------------------------------------- taco: pared interior */
export function baseBackSvg(kind) {
  const b = BACK, d = doughOf(kind)
  const crescent = `M${b.cx - b.rx} ${b.cy} A${b.rx} ${b.ry} 0 0 1 ${b.cx + b.rx} ${b.cy} L${FACE.cx + FACE.rx} ${FACE.cy} A${FACE.rx} ${FACE.ry} 0 0 0 ${FACE.cx - FACE.rx} ${FACE.cy} Z`
  const outerRim = d.coat ? `<path d="M${b.cx - b.rx} ${b.cy} A${b.rx} ${b.ry} 0 0 1 ${b.cx + b.rx} ${b.cy}" fill="none" stroke="${d.coat.base}" stroke-width="9"/>` : ''
  return svg(tilt(`<path d="${crescent}" fill="${d.inner}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M${b.cx - b.rx + 16} ${b.cy - 30} A${b.rx - 14} ${b.ry - 12} 0 0 1 ${b.cx + b.rx - 16} ${b.cy - 30}" fill="none" stroke="${d.innerHi}" stroke-width="6" stroke-linecap="round" opacity=".8"/>
    ${d.oats ? oatFlakes(crescent, kind) : ''}${outerRim}<path d="M${b.cx - b.rx} ${b.cy} A${b.rx} ${b.ry} 0 0 1 ${b.cx + b.rx} ${b.cy}" fill="none" stroke="${INK}" stroke-width="5"/>`))
}

/* ------------------------------ taco: cara frontal (bañada o de cuñapé) */
export function baseFrontSvg(kind) {
  const d = doughOf(kind), id = `tf-${kind}`, r = rand(kind.length * 7)
  const rimArc = (off, w, color, extra = '') => `<path d="M${FACE.cx - FACE.rx + off} ${FACE.cy - off * .4} A${FACE.rx - off} ${FACE.ry - off} 0 0 1 ${FACE.cx + FACE.rx - off} ${FACE.cy - off * .4}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`
  let body
  if (d.coat) {
    const c = d.coat
    // baño completo: deja ver solo el canto del panqueque arriba
    const drips = ''
    body = `<path d="${facePath}" fill="${c.base}"/>
      <g clip-path="url(#${id}-c)">
        <ellipse cx="540" cy="350" rx="170" ry="120" fill="${c.shade}" opacity=".7"/>
        <path d="M222 300 C236 230 300 190 372 182" fill="none" stroke="${c.hi}" stroke-width="12" stroke-linecap="round" opacity=".75"/>
        <path d="M400 178 C430 178 452 182 470 188" fill="none" stroke="${c.hi}" stroke-width="7" stroke-linecap="round" opacity=".6"/>
        <ellipse cx="300" cy="300" rx="34" ry="9" fill="${c.hi}" opacity=".45" transform="rotate(-18 300 300)"/>
      </g>
      ${rimArc(3, 9, c.edge)}${rimArc(10, 3, INK, 'opacity=".55"')}
      <path d="${facePath}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${drips}`
  } else {
    let spots = '', pores = ''
    for (let i = 0; i < 18; i++) {
      const x = 225 + r() * 350, y = 196 + r() * 150, w = 9 + r() * 20
      spots += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * .62)}" fill="${d.spot}" opacity="${f(.45 + r() * .35)}" transform="rotate(${f(r() * 60 - 30)} ${f(x)} ${f(y)})"/>`
    }
    if (d.oats) for (let i = 0; i < 34; i++) { const x = 225 + r() * 350, y = 196 + r() * 150; pores += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(5 + r() * 3)}" ry="${f(2.2 + r())}" fill="#EFD5A6" stroke="#A9733A" stroke-width="1" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>` }
    else for (let i = 0; i < 40; i++) pores += `<circle cx="${f(220 + r() * 360)}" cy="${f(200 + r() * 150)}" r="${f(1.8 + r() * 2.2)}" fill="#C98A3A" opacity=".55"/>`
    body = `<path d="${facePath}" fill="${d.face}"/>
      <g clip-path="url(#${id}-c)">${spots}${pores}
        <ellipse cx="540" cy="352" rx="170" ry="118" fill="${d.shade}" opacity=".45"/>
        <path d="M226 296 C240 236 300 196 370 188" fill="none" stroke="#FFF3C9" stroke-width="10" stroke-linecap="round" opacity=".7"/>
      </g>
      ${rimArc(12, 7, '#FFF0C2', 'opacity=".9"')}
      <path d="${facePath}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`
  }
  return svg(tilt(`<defs><clipPath id="${id}-c"><path d="${facePath}"/></clipPath></defs>${body}`))
}

export function tacoSvg(kind) { return svg(inner(baseBackSvg(kind)) + inner(baseFrontSvg(kind))) }

/* ------------------------------------------------------------ cremas */
export const CREAMS = {
  manjar: { top: '#E0A35A', mid: '#C17A33', low: '#8C4E1C' },
  chantilly: { top: '#FFFFFF', mid: '#F3EEE4', low: '#CFC4B0' },
  yogur: { top: '#FFFFFF', mid: '#EEF0F2', low: '#C4C9D0' },
  'chocolate-crema': { top: '#8E5030', mid: '#6A361C', low: '#45200F' }
}
// cordón de crema que rebalsa por la boca: círculos fundidos con un solo contorno
function creamBlobs(id) {
  const r = rand(id.length * 13), blobs = []
  for (let t = 200; t <= 340; t += 4.5) {
    const tp = taper(t), p = mouth(t, (2 + r() * 8) * tp)
    blobs.push({ x: p.x, y: p.y, r: ((id === 'chantilly' ? 24 : 22) + r() * 6) * (.3 + .7 * tp) })
  }
  return blobs
}
export function creamSvg(id) {
  const c = CREAMS[id], blobs = creamBlobs(id)
  const outline = blobs.map(b => `<circle cx="${f(b.x)}" cy="${f(b.y)}" r="${f(b.r + 4)}"/>`).join('')
  const fill = blobs.map(b => `<circle cx="${f(b.x)}" cy="${f(b.y)}" r="${f(b.r)}"/>`).join('')
  const shade = blobs.map(b => `<circle cx="${f(b.x + 3)}" cy="${f(b.y + 6)}" r="${f(b.r * .8)}"/>`).join('')
  const shine = blobs.filter((_, i) => i % 3 === 1).map(b => `<ellipse cx="${f(b.x - b.r * .3)}" cy="${f(b.y - b.r * .45)}" rx="${f(b.r * .32)}" ry="${f(b.r * .16)}"/>`).join('')
  // recorte a la boca del taco: la crema asoma por arriba pero nunca sale por las puntas
  const mouthClip = `<clipPath id="cr-clip-${id}"><path transform="rotate(${TILT} ${PIV[0]} ${PIV[1]})" d="M${BACK.cx - BACK.rx - 4} ${BACK.cy} A${BACK.rx + 4} ${BACK.ry + 26} 0 0 1 ${BACK.cx + BACK.rx + 4} ${BACK.cy} Z"/></clipPath>`
  return svg(`<defs>${mouthClip}</defs><g clip-path="url(#cr-clip-${id})"><g class="cream-enter"><g fill="${INK}">${outline}</g><g fill="${c.mid}">${fill}</g><g fill="${c.low}" opacity=".35">${shade}</g><g fill="${c.top}">${shine}</g></g></g>`)
}

/* ------------------------------------ piezas cartoon (caja 100×100) */
const O = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`
const PIECE = {
  frutilla: `<path d="M50 96 C20 78 10 48 20 28 C30 12 70 12 80 28 C90 48 80 78 50 96Z" fill="#E8283E" ${O}/>
    <path d="M50 84 C32 70 27 48 33 34 C40 26 60 26 67 34 C73 48 68 70 50 84Z" fill="#FF8C98"/>
    <path d="M50 70 C44 60 43 48 46 40 C48 37 52 37 54 40 C57 48 56 60 50 70Z" fill="#FFE3E6"/>
    <g fill="#FFE27A">${[[26, 44], [74, 44], [24, 60], [76, 60], [36, 78], [64, 78]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3"/>`).join('')}</g>
    <path d="M22 26 C32 6 44 20 50 8 C56 20 68 6 78 26 C64 22 58 30 50 24 C42 30 36 22 22 26Z" fill="#43A33C" ${O}/>`,
  mango: `<path d="M16 38 L52 22 L86 36 L50 54Z" fill="#FFD24A" ${O}/><path d="M16 38 L50 54 L50 92 L16 74Z" fill="#F6A623" ${O}/>
    <path d="M50 54 L86 36 L86 72 L50 92Z" fill="#DE8414" ${O}/><path d="M28 38 L52 28" stroke="#FFF1B8" stroke-width="5" stroke-linecap="round"/>`,
  guineo: `<ellipse cx="50" cy="52" rx="40" ry="36" fill="#F3E3A6" ${O}/><ellipse cx="50" cy="50" rx="31" ry="27" fill="#FFF6D6"/>
    <g fill="#B98B45">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="${f(50 + 11 * Math.cos(rad(a)))}" cy="${f(50 + 9 * Math.sin(rad(a)))}" rx="3" ry="2.4"/>`).join('')}</g>
    <path d="M30 38 Q40 30 52 30" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`,
  achachairu: `<ellipse cx="50" cy="54" rx="42" ry="38" fill="#F27A10" ${O}/><ellipse cx="50" cy="52" rx="32" ry="28" fill="#FFFCF2"/>
    <ellipse cx="50" cy="54" rx="13" ry="16" fill="#8E4F22" ${O}/><ellipse cx="46" cy="48" rx="3.5" ry="5" fill="#D8A06A"/>`,
  cupuazu: `<path d="M12 70 C8 42 28 22 50 22 C72 22 92 42 88 70 C72 84 28 84 12 70Z" fill="#F4DB98" ${O}/>
    <path d="M26 58 C28 44 38 36 50 36 C62 36 72 44 74 56" fill="none" stroke="#FFF5CF" stroke-width="7" stroke-linecap="round"/>
    <path d="M30 70 Q50 76 70 68" fill="none" stroke="#D6B566" stroke-width="4" stroke-linecap="round"/>`,
  oreo: `<circle cx="50" cy="50" r="43" fill="#2E2426" ${O}/><circle cx="50" cy="50" r="33" fill="none" stroke="#4E4043" stroke-width="5"/>
    <g fill="#4E4043">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle cx="${f(50 + 21 * Math.cos(rad(a)))}" cy="${f(50 + 21 * Math.sin(rad(a)))}" r="3.4"/>`).join('')}</g>
    <path d="M20 34 A36 36 0 0 1 50 14" fill="none" stroke="#fff" stroke-width="4" opacity=".35" stroke-linecap="round"/>`,
  granola: `<path d="M14 60 C10 38 32 24 52 28 C74 24 92 42 86 62 C80 82 58 86 44 82 C26 84 16 74 14 60Z" fill="#C98B3D" ${O}/>
    <g fill="#F0C06C">${[[34, 46, -20], [58, 42, 15], [44, 64, 40], [68, 62, -30]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>
    <circle cx="52" cy="56" r="4.5" fill="#7A4A1C"/>`,
  coco: `<path d="M14 62 C20 36 52 24 84 32 C64 40 44 50 30 68Z" fill="#FFFFFF" ${O}/><path d="M30 68 C44 50 64 40 84 32 C80 50 56 66 30 68Z" fill="#E4DCCB" ${O}/>`,
  chocolate: `<path d="M12 56 L32 20 L78 24 L90 60 L60 86 L20 78Z" fill="#4A2412" ${O}/><path d="M32 20 L78 24 L62 46 L40 44Z" fill="#7D4526"/>
    <path d="M36 28 L66 30" stroke="#C98A60" stroke-width="4" stroke-linecap="round"/>`
}
/** Dibujo de una pieza (respaldo mientras no haya recorte fotográfico). */
export const pieceMarkup = id => PIECE[id] ? svg(PIECE[id], '-4 -4 108 108') : ''
const SAUCE = { mani: { c: '#B9702F', hi: '#E8AE78' }, miel: { c: '#F5AA1A', hi: '#FFE38A' } }

/**
 * Emplatado amontonado: posiciones de cada pieza según la combinación completa.
 * Las piezas se reparten en dos filas que siguen la boca del taco y apuntan hacia
 * afuera (como en la referencia): fila de atrás más alta, fila de adelante encima.
 * Devuelve { id: [{x, y, size, rot}] } ya inclinado, en unidades 800×500.
 */
export function arrangement(sel) {
  const out = {}, fruits = sel.fruits || [], tops = sel.toppings || [], r = rand(7)
  const k = fruits.length
  const total = [0, 7, 8, 9, 9, 10][Math.min(k, 5)]
  const back = Math.floor(total / 2), front = total - back
  const place = (n, from, to) => Array.from({ length: n }, (_, i) => from + (to - from) * (n === 1 ? .5 : i / (n - 1)))
  const slots = [...place(back, 218, 322).map(t => ({ t, off: 44 })), ...place(front, 206, 334).map(t => ({ t, off: 16 }))]
  slots.forEach((s, i) => {
    const id = fruits[i % k], tp = taper(s.t), p = mouth(s.t, s.off * Math.sqrt(tp))
    ;(out[id] ||= []).push({ x: p.x, y: p.y, size: (s.off > 30 ? 92 : 100) * (.6 + .4 * tp) * (id === 'achachairu' || id === 'cupuazu' ? .92 : 1), rot: Math.round(p.rot + (r() - .5) * 24) })
  })
  const sprinkles = tops.filter(t => t === 'granola' || t === 'chocolate')
  sprinkles.forEach((id, n) => {
    out[id] = place(5, 214 + n * 9, 318 + n * 9).map((t, i) => { const tp = taper(t), p = mouth(t, ((k ? 34 : 16) + (i % 2) * 14) * Math.sqrt(tp)); return { x: p.x, y: p.y, size: (id === 'granola' ? 50 : 52) * (.6 + .4 * tp), rot: Math.round(p.rot + (i * 47) % 50 - 25) } })
  })
  if (tops.includes('oreo')) out.oreo = [238, 270, 302].map(t => { const p = mouth(t, k ? 50 : 32); return { x: p.x, y: p.y, size: 92, rot: Math.round(p.rot) } })
  if (tops.includes('coco')) out.coco = place(12, 208, 332).map((t, i) => { const tp = taper(t), p = mouth(t, ((k ? 40 : 20) + (i % 3) * 12) * Math.sqrt(tp)); return { x: p.x, y: p.y, size: 30, rot: Math.round(r() * 120 - 60) } })
  tops.filter(t => SAUCE[t]).forEach((id, n) => { const p = mouth(270, k ? 46 : 22); out[id] = [{ x: p.x, y: p.y, size: 280, rot: 0, n }] })
  return out
}
export const backRow = id => id === 'oreo'

function pieceAt(id, p, k) {
  const s = p.size
  return `<g class="slot" data-x="${f(p.x / W * 100)}" data-y="${f(p.y / H * 100)}" transform="translate(${f(p.x)} ${f(p.y)}) rotate(${p.rot})"><g class="piece-enter" style="--k:${k}"><g transform="translate(${f(-s / 2)} ${f(-s / 2)}) scale(${f(s) / 100})">${PIECE[id]}</g></g></g>`
}
function splash(x, y, color, seed) {
  const r = rand(seed)
  return `<g class="splash">${Array.from({ length: 4 }, (_, i) => {
    const a = Math.PI * (1.15 + i * .23), d = 12 + r() * 8
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.5 + r() * 2)}" fill="${color}" stroke="${INK}" stroke-width="1.5" style="--dx:${f(Math.cos(a) * d)}px;--dy:${f(Math.sin(a) * d * .7)}px"/>`
  }).join('')}</g>`
}

export function piecesSvg(id, sel) {
  const list = arrangement(sel)[id] || []
  if (SAUCE[id]) return drizzleSvg(id, list[0], sel)
  const c = CREAMS[sel.cream] || CREAMS.chantilly
  let body = ''
  list.forEach((p, i) => {
    body += pieceAt(id, p, i)
    if (['frutilla', 'mango', 'guineo', 'achachairu', 'cupuazu'].includes(id) && i % 2 === 0) body += splash(p.x, p.y + p.size * .2, c.mid, i + id.length)
  })
  return svg(body)
}
export const layerSignature = (id, sel) => JSON.stringify(arrangement(sel)[id] || [])

function drizzleSvg(id, p = { n: 0 }, sel = {}) {
  // el hilo zigzaguea POR ENCIMA del relleno, pegado a él (no flota)
  const { c, hi } = SAUCE[id], off = (sel.fruits?.length ? 24 : 12) - (p.n || 0) * 6
  const pts = []
  for (let t = 214; t <= 326; t += 1.5) { const q = mouth(t, (off + Math.sin((t - 214) / 3.2 + (p.n || 0) * 2) * 13) * Math.sqrt(taper(t))); pts.push([q.x, q.y]) }
  const d = 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')
  const drips = [.28, .62].map(u => pts[Math.round(pts.length * u)])
  return svg(`<g class="drizzle">
      <path d="${d}" pathLength="1" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" pathLength="1" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" pathLength="1" fill="none" stroke="${hi}" stroke-width="2" stroke-linecap="round" opacity=".8" transform="translate(-1 -2)"/>
    </g>
    <g class="drips">${drips.map(([x, y], i) => `<path style="--k:${i}" d="M${f(x - 5)} ${f(y)} Q${f(x)} ${f(y + 22)} ${f(x + 5)} ${f(y)}Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join('')}</g>`)
}

/* -------------------------------------------- caídas y miniaturas */
const dataUri = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
function dollop(c, vb) {
  return svg(`<path d="M30 80 C18 66 36 54 46 48 C40 36 52 26 60 24 C58 14 70 6 75 2 C80 6 92 14 90 24 C98 26 110 36 104 48 C114 54 132 66 120 80 C100 94 50 94 30 80Z" fill="${c.mid}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M46 48 C60 54 90 54 104 48 M60 24 C66 30 84 30 90 24" fill="none" stroke="${c.low}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="58" cy="62" rx="10" ry="5" fill="${c.top}"/>`, vb)
}
export function dropSvg(id, group) {
  if (group === 'base') return tacoSvg(id)
  if (group === 'cream') return dollop(CREAMS[id], '0 -4 150 100')
  if (SAUCE[id]) {
    const { c, hi } = SAUCE[id]
    return svg(`<path d="M50 10 C62 34 78 50 78 66 C78 84 64 94 50 94 C36 94 22 84 22 66 C22 50 38 34 50 10Z" fill="${c}" stroke="${INK}" stroke-width="5"/><ellipse cx="40" cy="64" rx="6" ry="11" fill="${hi}"/>`, '0 0 100 100')
  }
  return svg(PIECE[id], '-4 -4 108 108')
}
export const dropUri = (id, group) => dataUri(dropSvg(id, group))
export function thumbUri(id, group) {
  if (group === 'base') return dataUri(svg(inner(tacoSvg(id)), '150 100 500 300'))
  if (group === 'cream') return dataUri(dollop(CREAMS[id], '-6 -8 162 106'))
  return dataUri(dropSvg(id, group))
}

/* ------------------------------------------------ celebración «Listo» */
export function sparklesSvg() {
  const star = (x, y, s, k) => `<path class="sparkle" style="--k:${k}" d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="#FFD60A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
  return svg(star(170, 150, 20, 0) + star(640, 110, 16, 1) + star(670, 250, 22, 2) + star(130, 290, 14, 3) + star(430, 50, 15, 4))
}

/** Ilustración estática y completa de un pedido (pantalla final, sin animaciones). */
export function compositeSvg(sel, viewBox = '150 20 700 450') {
  const parts = [plateSvg()]
  if (sel.base) parts.push(shadowSvg(), baseBackSvg(sel.base))
  if (sel.cream) parts.push(creamSvg(sel.cream))
  ;(sel.toppings || []).filter(backRow).forEach(id => parts.push(piecesSvg(id, sel)))
  ;(sel.fruits || []).forEach(id => parts.push(piecesSvg(id, sel)))
  ;(sel.toppings || []).filter(id => !backRow(id)).forEach(id => parts.push(piecesSvg(id, sel)))
  if (sel.base) parts.push(baseFrontSvg(sel.base))
  // ids únicos por si hay varias ilustraciones en la misma página
  const uid = Math.random().toString(36).slice(2, 7)
  const body = parts.map(inner).join('').replace(/id="([^"]+)"/g, `id="$1-${uid}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-${uid})`)
  return svg(body, viewBox).replace('<svg ', '<svg class="result-art" ')
}
