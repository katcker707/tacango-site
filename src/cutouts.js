/**
 * Recortes fotográficos (fondo transparente) de cada ingrediente.
 * Fuente: fotos generadas por Andrea en ChatGPT (9 dic 2026), fondo quitado en este repo.
 * `null` = todavía no hay foto → se usa el dibujo provisional de illustration.js.
 * Variantes de reserva en assets/builder/recortes/alternativas/.
 */
const R = '/assets/builder/recortes/'
// Andrea prefirió los dibujos (9 dic): las fotos quedan en assets/builder/recortes/ sin usar.
export const photoCutouts = {
  frutilla: null, mango: null, guineo: null, achachairu: null, cupuazu: null, oreo: null,
  granola: R + 'granola.webp', coco: R + 'coco.webp', chocolate: R + 'chocolate.webp',
  chantilly: R + 'chantilly.webp', manjar: R + 'manjar.webp', yogur: R + 'yogur.webp',
  'chocolate-crema': R + 'chocolate-crema.webp',
  'botella-miel': R + 'botella-miel.webp', 'botella-mani': R + 'botella-mani.webp',
}
/** Versión para colocar DENTRO del taco cuando la foto del tarrito no sirve (p. ej. yogur sin cuchara). */
export const tacoCutouts = {}
export const cutouts = {}
export const onTaco = id => tacoCutouts[id] || cutouts[id]
