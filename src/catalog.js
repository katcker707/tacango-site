const lines = ['originals', 'fit']
const finalPoints = {
  panqueque: [50, 50], waffle: [50, 50], manjar: [50, 42], chantilly: [50, 41], yogur: [50, 42], 'chocolate-crema': [50, 42],
  frutilla: [40, 43], mango: [47, 39], guineo: [53, 37], achachairu: [59, 39], cupuazu: [65, 39],
  oreo: [48, 35], granola: [55, 37], coco: [50, 39], chocolate: [52, 41], mani: [50, 41], miel: [50, 41]
}
const pieceStyles = {frutilla:[3,55],mango:[3,55],guineo:[3,60],achachairu:[3,47],cupuazu:[3,52],oreo:[3,70],granola:[5,30],coco:[6,47],chocolate:[4,48],miel:[1,280],mani:[1,280]}
const pieceSpacing = {frutilla:4.8,mango:4.8,guineo:5,achachairu:4.2,cupuazu:4.5,oreo:5.7,granola:4.5,coco:5.5,chocolate:6}
const ingredientVisual = (id, group) => {
  const final = finalPoints[id] || [50, 50]
  const [pieces, scale] = pieceStyles[id] || [1, group === 'base' ? 800 : group === 'cream' ? 400 : 85]
  const duration = group === 'base' ? 650 : group === 'cream' ? 700 : group === 'toppings' ? 900 : 700
  const sizePercent={frutilla:[6.9,16.6],mango:[6.9,10.4],guineo:[7.5,7.6],achachairu:[5.9,7.8],cupuazu:[6.5,6.6],oreo:[8.75,17],granola:[3.75,4.2],coco:[5.9,5.6],chocolate:[6,5.6],mani:[100,100],miel:[100,100]}
  const [boxW,boxH]=sizePercent[id]||[7,8]
  const box=group==='base'?[0,0,100,100]:group==='cream'?[25,final[1]-19,50,38]:id==='mani'||id==='miel'?[0,0,100,100]:[final[0]-boxW/2,final[1]-boxH/2,boxW,boxH]
  const spacing=pieceSpacing[id]||0
  const dropTargets=Array.from({length:pieces},(_,i)=>{const fixed=group==='base'||group==='cream'||id==='mani'||id==='miel';return {x:fixed?final[0]:final[0]+(i-(pieces-1)/2)*spacing,y:final[1]}})
  const previewAsset = `/assets/builder/${id}.webp`
  return { format:'image/webp', previewAsset, dropAsset:`/assets/builder/drop/${id}-drop.webp`, placedAsset:`/assets/builder/placed/${id}-placed.webp`, fallbackPlacedAsset:previewAsset,
    start:{x:final[0],y:-14}, contact:{x:final[0],y:final[1]}, dropTargets, final:{x:final[0],y:final[1]}, scale, rotation:id==='mango'?9:-7, effect:group==='base'?'base-drop':group==='cream'?'cream-apply':id==='coco'?'particle-rain':['oreo','granola'].includes(id)?'piece-sprinkle':['chocolate','miel','mani'].includes(id)?'sauce-apply':group==='fruits'?'fruit-drop':'ingredient-drop',
    duration, pieces, spacing, stagger:pieces>1?Math.min(150,Math.max(80,Math.floor(200/(pieces-1)))):0, zIndex:group==='base'?2:group==='cream'?4:group==='fruits'?12:24, placement:box
  }
}
const item = (id, name, group, price, compatible = lines) => {
  const image=`/assets/builder/${id}.webp`
  return {id,name,group,price,compatible,available:true,image,previewAsset:image,description:'Composición pendiente de confirmar.',ingredients:[],allergens:[],mayContain:[],informationVerified:false,visual:ingredientVisual(id,group)}
}
export const ingredients = [
  item('panqueque', 'Panqueque', 'base', 8), item('waffle', 'Waffle', 'base', 10),
  item('manjar', 'Manjar blanco', 'cream', 4, ['originals']), item('chantilly', 'Chantilly', 'cream', 3, ['originals']),
  item('yogur', 'Yogur griego', 'cream', 4), item('chocolate-crema', 'Crema de chocolate', 'cream', 4, ['originals']),
  item('frutilla', 'Frutilla', 'fruits', 3), item('mango', 'Mango', 'fruits', 3), item('guineo', 'Guineo', 'fruits', 2),
  item('achachairu', 'Achachairú', 'fruits', 4), item('cupuazu', 'Cupuazú', 'fruits', 4),
  item('oreo', 'Galleta tipo Oreo', 'toppings', 3, ['originals']), item('granola', 'Granola', 'toppings', 2),
  item('coco', 'Coco rallado', 'toppings', 2), item('chocolate', 'Chocolate', 'toppings', 3, ['originals']),
  item('mani', 'Mantequilla de maní', 'toppings', 3), item('miel', 'Miel', 'toppings', 2)
]
export const ingredientById = Object.fromEntries(ingredients.map(i=>[i.id,i]))
export const brandAssets = { logo:'/assets/branding/logo/tacango.svg', displayFont:'/assets/fonts/titular.woff2', displayFontFamily:'TacangoLogo', width:180, height:48, color:'#1746CE', accent:'#EE432F' }
export const completeStates = {
  'waffle/':'/assets/products/states/waffle-empty.webp',
  'waffle/yogur':'/assets/products/states/waffle-yogur.webp',
  'waffle/chantilly':'/assets/products/states/waffle-chantilly.webp',
  'waffle/yogur/mango':'/assets/products/states/waffle-yogur-mango.webp',
  'waffle/yogur/mango/granola':'/assets/products/states/waffle-yogur-mango-granola.webp',
  'panqueque/':'/assets/products/states/panqueque-empty.webp',
  'panqueque/chantilly':'/assets/products/states/panqueque-chantilly.webp',
  'waffle/chantilly/frutilla':'/assets/products/states/waffle-chantilly-frutilla.webp',
  'panqueque/chantilly/frutilla':'/assets/products/states/panqueque-chantilly-frutilla.webp',
  'panqueque/chantilly/frutilla/oreo':'/assets/products/states/panqueque-chantilly-frutilla-oreo.webp'
}
export const byId = Object.fromEntries(ingredients.map(i => [i.id, i]))
export const empty = () => ({ base: null, cream: null, fruits: [], toppings: [] })
export const products = [
  { id: 'frutilla', name: 'Frutilla de la casa', line: 'originals', art: 'berry', photo: '/assets/media/frutilla.webp',
    selection: { base: 'panqueque', cream: 'chantilly', fruits: ['frutilla'], toppings: ['chocolate'] }, description:'Composición pendiente de confirmar.', ingredients:[], allergens:[], mayContain:[], informationVerified:false },
  { id: 'galleta', name: 'Galleta crujiente', line: 'originals', art: 'cookie', photo: '/assets/media/galleta.webp',
    selection: { base: 'panqueque', cream: 'chocolate-crema', fruits: [], toppings: ['oreo', 'coco'] }, description:'Composición pendiente de confirmar.', ingredients:[], allergens:[], mayContain:[], informationVerified:false },
  { id: 'mango', name: 'Mango de patio', line: 'fit', art: 'mango', photo: '/assets/media/mango-fit.webp',
    selection: { base: 'waffle', cream: 'yogur', fruits: ['mango'], toppings: ['granola'] }, description:'Composición pendiente de confirmar.', ingredients:[], allergens:[], mayContain:[], informationVerified:false }
]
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
