import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import { realPhotoFor } from '../src/realPhotos.js'

const photos = [
  { src: '/a.webp', source: 'foto', base: 'panqueque', cream: 'chantilly', fruits: ['frutilla'], toppings: [] },
  { src: '/b.webp', source: 'ia', base: 'panqueque', cream: 'chocolate-crema', fruits: [], toppings: ['oreo'] },
  { src: '/c.webp', source: 'ia', base: 'cunape', cream: 'yogur', fruits: ['mango'], toppings: ['granola'] }
]

test('picks the exact photo for an exact order', () => {
  assert.deepEqual(realPhotoFor({ base: 'panqueque', cream: 'chantilly', fruits: ['frutilla'], toppings: [] }, photos), { src: '/a.webp', source: 'foto', exact: true })
})
test('a close order gets a reference photo, never one with another dough', () => {
  const r = realPhotoFor({ base: 'panqueque', cream: 'chantilly', fruits: ['frutilla', 'mango'], toppings: [] }, photos)
  assert.equal(r.src, '/a.webp'); assert.equal(r.exact, false)
  assert.equal(realPhotoFor({ base: 'panqueque-blanco', cream: 'chantilly', fruits: ['frutilla'], toppings: [] }, photos), null)
})
test('an unrelated order falls back to the illustration (null)', () => {
  assert.equal(realPhotoFor({ base: 'panqueque', cream: 'manjar', fruits: ['guineo'], toppings: ['miel'] }, photos), null)
  assert.equal(realPhotoFor({ base: 'cunape', cream: 'manjar', fruits: [], toppings: [] }, photos), null)
})

test('checkout shows one result card per ordered Tacango', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
  const script = await readFile(new URL('../dist/tacango.js', import.meta.url), 'utf8')
  const dom = new JSDOM(html, { url: 'http://localhost/checkout', runScripts: 'outside-only', pretendToBeVisual: true })
  const { window } = dom
  window.matchMedia = () => ({ matches: true }); window.scrollTo = () => {}
  const sel = (base, cream, fruits, toppings) => ({ base, cream, fruits, toppings })
  window.localStorage.setItem('tacango-last-order', JSON.stringify({ total: 30, order: [
    { id: '1', qty: 1, selection: sel('panqueque-blanco', 'yogur', ['frutilla'], ['granola']) },
    { id: '2', qty: 2, selection: sel('cunape', 'chantilly', ['frutilla'], []) }] }))
  window.eval(script)
  const cards = window.document.querySelectorAll('.result-card')
  assert.equal(cards.length, 2)
  for (const card of cards) {
    assert.ok(card.querySelector('.mesa-static .mesa-shell'), 'la protagonista es la creación del cliente, sobre la masa real')
    assert.ok(card.querySelector('.result-photo img[src*="/assets/products/real/"]'), 'la foto realista acompaña como detalle')
  }
  assert.match(cards[1].querySelector('.result-photo img').getAttribute('src'), /cunape-chantilly-frutilla/)
})

test('corrupt last order in storage does not break the confirmation page', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
  const script = await readFile(new URL('../dist/tacango.js', import.meta.url), 'utf8')
  const dom = new JSDOM(html, { url: 'http://localhost/checkout', runScripts: 'outside-only', pretendToBeVisual: true })
  dom.window.matchMedia = () => ({ matches: true }); dom.window.scrollTo = () => {}
  dom.window.localStorage.setItem('tacango-last-order', '{roto')
  dom.window.eval(script)
  assert.match(dom.window.document.querySelector('.confirmation-card').textContent, /Qué rico plan/)
})
