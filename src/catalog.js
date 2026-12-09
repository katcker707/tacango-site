const lines = ['originals', 'fit']
import layout from './sprite-layout.json'
import { dropUri, thumbUri } from './illustration.js'
import { cutouts } from './cutouts.js'
// Ilustración vectorial animada (src/illustration.js); posiciones en src/sprite-layout.json.
const ingredientVisual = (id, group) => {
  const final = layout.finalPoints[id] || [50, 50]
  const fixed = group === 'base' || group === 'cream' || id === 'mani' || id === 'miel'
  const [pieces, scale] = layout.pieces[id] || [1, group === 'base' ? 800 : 400]
  const duration = group === 'base' ? 650 : group === 'cream' ? 700 : group === 'toppings' ? 900 : 700
  const spacing = layout.spacing[id] || 0
  const rotation = group === 'base' || group === 'cream' ? 0 : (layout.rotation[id] ?? layout.rotation._default)
  const dropTargets = Array.from({ length: pieces }, (_, i) => ({ x: fixed ? final[0] : final[0] + (i - (pieces - 1) / 2) * spacing, y: final[1] }))
  const previewAsset = thumbUri(id, group)
  // caída: la masa cae como su foto recortada; las piezas, como su recorte fotográfico o su dibujo
  const dropAsset = group === 'base' ? `/assets/builder/masas/${id}-back-toon.webp` : (cutouts[id] || dropUri(id, group))
  return { format:'image/svg+xml', previewAsset:cutouts[id]||previewAsset, dropAsset, fallbackPlacedAsset:`/assets/builder/${id}.webp`,
    start:{x:final[0],y:-14}, contact:{x:final[0],y:final[1]}, dropTargets, final:{x:final[0],y:final[1]}, scale, rotation, effect:group==='base'?'base-drop':group==='cream'?'cream-apply':id==='coco'?'particle-rain':['oreo','granola'].includes(id)?'piece-sprinkle':['chocolate','miel','mani'].includes(id)?'sauce-apply':group==='fruits'?'fruit-drop':'ingredient-drop',
    duration, pieces, spacing, stagger:pieces>1?Math.min(150,Math.max(80,Math.floor(200/(pieces-1)))):0, zIndex:group==='base'?2:group==='cream'?4:group==='fruits'?12:24,
    // Cada capa colocada ocupa el escenario completo: todas comparten la misma grilla de píxeles.
    layout:'frame', placement:[0,0,100,100]
  }
}
/* ------------------------------------------------ disponibilidad
 * El equipo edita SOLO este bloque.
 *  - season: meses (1 = enero … 12 = diciembre) en que hay ese ingrediente.
 *  - soldOut: true para marcarlo agotado hoy, sin importar la temporada.
 * ⚠ Los meses de temporada son de ejemplo: confírmenlos con su proveedor.
 */
export const availability = {
  cupuazu: { season: [1, 2, 3, 4] },
  achachairu: { season: [11, 12, 1, 2] },
  mango: { season: [10, 11, 12, 1, 2] }
}
// Mes actual; para la presentación se puede simular otro con ?mes=3 en la URL o localStorage 'tacango-mes'.
export function currentMonth() {
  try {
    const q = Number(new URLSearchParams(globalThis.location?.search || '').get('mes')) || Number(globalThis.localStorage?.getItem('tacango-mes'))
    if (q >= 1 && q <= 12) return q
  } catch {}
  return new Date().getMonth() + 1
}
const MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
export const monthName = () => MONTHS[currentMonth() - 1]
/** Frutas con temporada que HOY están en temporada (para la franja «Frutas de temporada»). */
export const seasonalNow = () => Object.keys(availability).filter(id => availability[id].season && !unavailableReason(id))
/** Motivo por el que un ingrediente no está disponible ('Agotado', 'Fuera de temporada') o null. */
export function unavailableReason(id) {
  const a = availability[id]
  if (!a) return null
  if (a.soldOut) return 'Agotado'
  if (a.season && !a.season.includes(currentMonth())) return 'Fuera de temporada'
  return null
}
const item = (id, name, group, price, compatible = lines) => {
  const visual=ingredientVisual(id,group),image=visual.previewAsset
  // kcal: calorías por porción. null = por confirmar (no se inventan valores).
  return {id,name,group,price,compatible,get available(){return !unavailableReason(id)},image,previewAsset:image,description:'Composición pendiente de confirmar.',ingredients:[],allergens:[],mayContain:[],informationVerified:false,kcal:null,visual}
}
export const ingredients = [
  // Masas: panqueque o avena por dentro, bañados en chocolate (negro o blanco), o masa de cuñapé. Precios de demostración.
  item('panqueque', 'Panqueque · choco negro', 'base', 8), item('panqueque-blanco', 'Panqueque · choco blanco', 'base', 8), item('avena', 'Avena · choco negro', 'base', 9), item('avena-blanco', 'Avena · choco blanco', 'base', 9), item('cunape', 'Masa de cuñapé', 'base', 10),
  item('manjar', 'Manjar blanco', 'cream', 4, ['originals']), item('chantilly', 'Chantilly', 'cream', 3, ['originals']),
  item('yogur', 'Yogur griego', 'cream', 4), item('chocolate-crema', 'Crema de chocolate', 'cream', 4, ['originals']),
  item('frutilla', 'Frutilla', 'fruits', 3), item('mango', 'Mango', 'fruits', 3), item('guineo', 'Guineo', 'fruits', 2),
  item('achachairu', 'Achachairú', 'fruits', 4), item('cupuazu', 'Cupuazú', 'fruits', 4),
  item('oreo', 'Galleta tipo Oreo', 'toppings', 3, ['originals']), item('granola', 'Granola', 'toppings', 2),
  item('coco', 'Coco rallado', 'toppings', 2), item('chocolate', 'Chocolate', 'toppings', 3, ['originals']),
  item('mani', 'Mantequilla de maní', 'toppings', 3), item('miel', 'Miel', 'toppings', 2)
]
// Fotos realistas de cada masa (vacía). Si falta una, se usa su ilustración.
export const doughPhotos = { panqueque: '/assets/products/masas/panqueque.jpg', 'panqueque-blanco': '/assets/products/masas/panqueque-blanco.jpg', cunape: '/assets/products/masas/cunape.jpg', avena: '/assets/products/masas/avena.jpg', 'avena-blanco': '/assets/products/masas/avena-blanco.jpg' }
for (const i of ingredients) if (i.group === 'base' && doughPhotos[i.id]) { i.photo = doughPhotos[i.id]; i.previewAsset = i.image = doughPhotos[i.id] }
export const ingredientById = Object.fromEntries(ingredients.map(i=>[i.id,i]))
export const brandAssets = { logo:'/assets/branding/logo/tacango.svg', displayFont:'/assets/fonts/titular.woff2', displayFontFamily:'TacangoLogo', width:180, height:48, color:'#1746CE', accent:'#EE432F' }
// Estados completos fotográficos desactivados: el constructor usa sprites pixel art por capas.
// El mecanismo sigue en scene.js por si el equipo agrega estados del mismo estilo.
export const completeStates = {}
export const byId = Object.fromEntries(ingredients.map(i => [i.id, i]))
export const empty = () => ({ base: null, cream: null, fruits: [], toppings: [] })
/* ---------------------------------------------- Antojos de la casa
 * Combinaciones que recomendamos. La foto realista sale de src/realPhotos.js
 * (coincidencia exacta); si no hay, se muestra la ilustración del Tacango.
 * kcal: calorías del antojo completo; null = por confirmar.
 */
const antojo = (id, name, line, tagline, base, cream, fruits, toppings) => ({ id, name, line, tagline, selection: { base, cream, fruits, toppings },
  description: 'Composición pendiente de confirmar.', ingredients: [], allergens: [], mayContain: [], informationVerified: false, kcal: null })
// Nombres en jerga cruceña. Yesca = el más barato; Jailón = el más caro y completo.
// Fit = solo los de masa de avena (se calcula solo, ver lineOf).
export const products = [
  antojo('yesca', 'Yesca', 'originals', 'El más barato y el que nunca falla', 'panqueque', 'chantilly', ['frutilla'], []),
  antojo('peladingo', 'Peladingo', 'originals', 'Blanco por fuera, chocolate por dentro', 'panqueque-blanco', 'chocolate-crema', ['frutilla'], []),
  antojo('acopaibao', 'Acopaibao', 'originals', 'Yogur, frutilla y granola para quedar feliz', 'panqueque-blanco', 'yogur', ['frutilla'], ['granola']),
  antojo('bien-pue', "Bien Pue'", 'originals', 'Mango, coco y manjar: puro verano', 'panqueque-blanco', 'manjar', ['mango'], ['coco']),
  antojo('puro-camba', 'Puro Camba', 'originals', 'Cuñapé, chantilly y frutilla', 'cunape', 'chantilly', ['frutilla'], []),
  antojo('cunumi', 'Cunumi', 'originals', 'Manjar con guineo y un hilo de maní', 'panqueque', 'manjar', ['guineo'], ['mani']),
  antojo('noche-oreo', 'Noche de Oreo', 'originals', 'Para los chocolateros sin remedio', 'panqueque', 'chocolate-crema', [], ['oreo']),
  antojo('achachairu', 'Achachairú Cruceño', 'originals', 'La fruta del oriente, con miel', 'panqueque', 'manjar', ['achachairu'], ['miel']),
  antojo('mango-patio', 'Mango de Patio', 'originals', 'Mango, yogur y granola sobre cuñapé', 'cunape', 'yogur', ['mango'], ['granola']),
  antojo('cupuazu', 'Cupuazú Amazónico', 'originals', 'Cupuazú con yogur y miel', 'cunape', 'yogur', ['cupuazu'], ['miel']),
  antojo('jailon', 'Jailón', 'originals', 'El más completo: de todo un poco', 'panqueque', 'chocolate-crema', ['frutilla', 'guineo'], ['oreo', 'chocolate', 'mani']),
  antojo('avena-frutal', 'Avena Frutal', 'fit', 'Avena, yogur, frutilla, mango y granola', 'avena-blanco', 'yogur', ['frutilla', 'mango'], ['granola']),
  antojo('avena-guineo', 'Avena con Guineo', 'fit', 'Avena, yogur, guineo y miel', 'avena', 'yogur', ['guineo'], ['miel'])
]
// Fit = masa de avena, siempre
for (const p of products) p.line = /^avena/.test(p.selection.base) ? 'fit' : 'originals'
/** Ingredientes del antojo que hoy no hay, con su motivo. */
export const missingFor = sel => choices(sel).map(id => ({ id, name: byId[id].name, reason: unavailableReason(id) })).filter(x => x.reason)
export const doughs = () => ingredients.filter(i => i.group === 'base')
export const doughLabel = { panqueque: ['Panqueque', 'bañado en chocolate negro'], 'panqueque-blanco': ['Panqueque', 'bañado en chocolate blanco'], cunape: ['Cuñapé', 'masa de pan de queso, sin baño'], avena: ['Avena', 'bañado en chocolate negro'], 'avena-blanco': ['Avena', 'bañado en chocolate blanco'] }
export const promo = {
  poster: '/assets/media/portada.webp', video: '/assets/media/portada.webm', type: 'video/webm',
  presentation: 'cutout', caption: 'Frutilla + crema'
}
export const lineName = line => line === 'fit' ? 'Tacango Fit' : 'Tacango Originals'
export const money = n => 'Bs ' + n
export const choices = s => [s.base, s.cream, ...s.fruits, ...s.toppings].filter(Boolean)
export const unitPrice = s => choices(s).reduce((sum, id) => sum + byId[id].price, 0)
export const describe = s => choices(s).map(id => byId[id].name).join(' · ')
export const quantity = n => Math.min(99, Math.max(1, Math.floor(Number(n)) || 1))
export const copy = s => ({ ...s, fruits: [...s.fruits], toppings: [...s.toppings] })
export const productById = id => products.find(p => p.id === id)
export function validSelection(s) {
  const valid = (id, group) => Object.hasOwn(byId, id) && byId[id].group === group && byId[id].available
  const list = (ids, group) => Array.isArray(ids) && new Set(ids).size === ids.length && ids.every(id => valid(id, group))
  return s && valid(s.base, 'base') && valid(s.cream, 'cream') && list(s.fruits, 'fruits') && list(s.toppings, 'toppings')
}
export function lineTitle(s) {
  const key = v => [v.base, v.cream, ...v.fruits.slice().sort(), ...v.toppings.slice().sort()].join('/')
  return products.find(p => key(p.selection) === key(s))?.name ?? 'Tacango a tu gusto'
}
export function readCart(raw) {
  try {
    const value = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    const ids = new Set()
    return value.filter(row => {
      if (!row || typeof row.id !== 'string' || !/^[a-z0-9-]{1,64}$/i.test(row.id) || ids.has(row.id) || !validSelection(row.selection)) return false
      ids.add(row.id)
      return true
    }).map(row => ({ id: row.id, selection: copy(row.selection), qty: quantity(row.qty) }))
  } catch { return [] }
}
export const cartTotal = rows => rows.reduce((sum, row) => sum + unitPrice(row.selection) * row.qty, 0)
