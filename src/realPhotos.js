// Fotos realistas para la pantalla final del pedido (/checkout).
//
// Cada entrada describe una foto REAL o generada de un Tacango concreto. Al confirmar,
// cada línea del pedido muestra la foto que mejor coincide con su combinación; si
// ninguna se parece lo suficiente, se muestra la ilustración de ese pedido.
//
// Para agregar una foto:
//   1. Guárdala en assets/products/real/ (WebP o JPG, horizontal 4:3, taco centrado).
//   2. Añade una entrada aquí con los ids de src/catalog.js.
//   3. Marca source: 'foto' (cocina del equipo) o 'ia' (imagen generada a partir de fotos reales).
//
// Ejemplo:
//   { src: '/assets/products/real/panqueque-chantilly-frutilla.webp', source: 'foto',
//     base: 'panqueque', cream: 'chantilly', fruits: ['frutilla'], toppings: [] },
// Generadas con IA en Canva (8 dic 2026) a partir de cómo es el Tacango real.
// Archivos en assets/products/real/ — si falta alguno, se muestra la ilustración.
export const realPhotos = [
  { src: '/assets/products/real/panqueque-blanco-manjar-mango-coco.jpg', source: 'ia', base: 'panqueque-blanco', cream: 'manjar', fruits: ['mango'], toppings: ['coco'] },
  { src: '/assets/products/real/panqueque-blanco-yogur-frutilla-granola.jpg', source: 'ia', base: 'panqueque-blanco', cream: 'yogur', fruits: ['frutilla'], toppings: ['granola'] },
  { src: '/assets/products/real/panqueque-blanco-chococrema-frutilla.jpg', source: 'ia', base: 'panqueque-blanco', cream: 'chocolate-crema', fruits: ['frutilla'], toppings: [] },
  { src: '/assets/products/real/cunape-chantilly-frutilla.jpg', source: 'ia', base: 'cunape', cream: 'chantilly', fruits: ['frutilla'], toppings: [] }
]

/* Fotos que faltan: cuando el archivo esté en assets/products/real/, mové su línea
 * a realPhotos de arriba y el antojo aparece solo en «Antojos de la casa».
 * { src: '/assets/products/real/panqueque-chantilly-frutilla.jpg', source: 'ia', base: 'panqueque', cream: 'chantilly', fruits: ['frutilla'], toppings: [] }
 * { src: '/assets/products/real/panqueque-chococrema-oreo.jpg', source: 'ia', base: 'panqueque', cream: 'chocolate-crema', fruits: [], toppings: ['oreo'] }
 * { src: '/assets/products/real/panqueque-manjar-guineo-mani.jpg', source: 'ia', base: 'panqueque', cream: 'manjar', fruits: ['guineo'], toppings: ['mani'] }
 * { src: '/assets/products/real/panqueque-yogur-mango-granola.jpg', source: 'ia', base: 'panqueque', cream: 'yogur', fruits: ['mango'], toppings: ['granola'] }
 * { src: '/assets/products/real/panqueque-blanco-chantilly-frutilla.jpg', source: 'ia', base: 'panqueque-blanco', cream: 'chantilly', fruits: ['frutilla'], toppings: [] }
 * { src: '/assets/products/real/cunape-manjar-guineo-miel.jpg', source: 'ia', base: 'cunape', cream: 'manjar', fruits: ['guineo'], toppings: ['miel'] }
 * { src: '/assets/products/real/cunape-yogur-mango-granola.jpg', source: 'ia', base: 'cunape', cream: 'yogur', fruits: ['mango'], toppings: ['granola'] }
 * { src: '/assets/products/real/cunape-chococrema-oreo.jpg', source: 'ia', base: 'cunape', cream: 'chocolate-crema', fruits: [], toppings: ['oreo'] }
 */

const overlap = (a = [], b = []) => {
  if (!a.length && !b.length) return 1
  const B = new Set(b)
  return a.filter(x => B.has(x)).length / new Set([...a, ...b]).size
}

/** Devuelve { src, source, exact } de la foto más parecida, o null si no hay una razonable. */
export function realPhotoFor(selection, photos = realPhotos) {
  let best = null, bestScore = 0
  for (const p of photos) {
    if (p.base !== selection.base) continue           // la masa siempre debe coincidir
    const score = (p.cream === selection.cream ? 2 : 0) + overlap(p.fruits, selection.fruits) * 2 + overlap(p.toppings, selection.toppings)
    if (score > bestScore) { best = p; bestScore = score }
  }
  // misma masa y misma crema ya alcanza para una foto referencial
  if (!best || bestScore < 2) return null
  return { src: best.src, source: best.source, exact: bestScore === 5 }
}
