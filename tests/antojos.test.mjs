import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'

const pause = ms => new Promise(r => setTimeout(r, ms))
// mes: se simula con ?mes= para que la prueba no dependa del día en que se corre
const opened = []
async function open(path, storage = {}) {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
  const script = await readFile(new URL('../dist/tacango.js', import.meta.url), 'utf8')
  const dom = new JSDOM(html, { url: 'http://localhost' + path, runScripts: 'outside-only', pretendToBeVisual: true })
  const { window } = dom
  opened.push(window)
  for (const [k, v] of Object.entries(storage)) window.localStorage.setItem(k, v)
  window.matchMedia = () => ({ matches: true }); window.scrollTo = () => {}
  window.eval(script)
  const $ = s => window.document.querySelector(s), $$ = s => [...window.document.querySelectorAll(s)]
  const click = async s => { const el = $(s); assert.ok(el, s); el.click(); await pause(5) }
  return { window, $, $$, click }
}

test('antojos show only real photos, grouped by dough and filterable by Fit', async () => {
  const { $$, $ } = await open('/antojos?mes=12')
  const cards = $$('.antojo-card')
  assert.ok(cards.length >= 1)
  assert.ok(cards.every(c => c.querySelector('.product-photo img[src*="/assets/products/real/"]')), 'cada antojo visible tiene foto real')
  assert.equal($$('.antojo-card .product-photo svg').length, 0, 'sin ilustraciones en los antojos')
  const doughTiles = $$('.dough-tile').length
  assert.ok(doughTiles >= 2, 'Ver todo + masas que tienen antojos con foto')
  const cunape = await open('/antojos?masa=cunape&mes=12')
  assert.ok(cunape.$$('.antojo-card').every(c => /cuñapé/i.test(c.textContent)))
  const fit = await open('/antojos?fit=1&mes=12')
  const fitCards = fit.$$('.antojo-card')
  assert.ok(fitCards.every(c => /avena/i.test(c.textContent) && c.querySelector('.kcal-badge')), 'Fit = solo masa de avena, con calorías')
  if (!fitCards.length) assert.ok(fit.$('.empty-antojos'), 'sin fotos de avena todavía: mensaje en vez de tarjetas')
  assert.ok($('.menu-builder-cta'))
})

test('season strip lists fruits in season and changes with the month', async () => {
  const dec = await open('/antojos?mes=12')
  assert.match(dec.$('.season-strip').textContent, /DICIEMBRE/)
  assert.match(dec.$('.season-strip').textContent, /Mango/)
  assert.doesNotMatch(dec.$('.season-strip').textContent, /Cupuazú/)
  const mar = await open('/antojos?mes=3')
  assert.match(mar.$('.season-strip').textContent, /Cupuazú/)
  assert.doesNotMatch(mar.$('.season-strip').textContent, /Mango/)
})

test('nothing says «no disponible»: out-of-season items are simply not shown', async () => {
  const dec = await open('/antojos?mes=12')
  assert.doesNotMatch(dec.$('.antojos-page').textContent, /NO DISPONIBLE/i)
  const b = await open('/build?mes=12')
  await b.click('[data-action="select-ingredient"][data-id="cunape"]')
  await b.click('[data-action="next-step"]')
  await b.click('[data-action="select-ingredient"][data-id="yogur"]')
  await b.click('[data-action="next-step"]')
  assert.equal(b.$('[data-action="select-ingredient"][data-id="cupuazu"]'), null, 'cupuazú no aparece en diciembre')
  assert.ok(b.$('[data-id="mango"]').closest('.ingredient-choice').classList.contains('is-season'), 'mango marcado de temporada')
  const mar = await open('/build?mes=3')
  await mar.click('[data-action="select-ingredient"][data-id="cunape"]')
  await mar.click('[data-action="next-step"]')
  await mar.click('[data-action="select-ingredient"][data-id="yogur"]')
  await mar.click('[data-action="next-step"]')
  assert.ok(mar.$('[data-action="select-ingredient"][data-id="cupuazu"]'), 'en marzo sí aparece')
})

test('cash payment confirms as pay-on-pickup', async () => {
  const page = await open('/pago', { 'tacango-cart': JSON.stringify([{ id: 'x', qty: 1, selection: { base: 'panqueque', cream: 'chantilly', fruits: ['frutilla'], toppings: [] } }]) })
  await page.click('[data-action="pay-method"][data-method="cash"]')
  assert.equal(page.$('.qr-img'), null)
  page.$('input[name=name]').value = 'Kat'; page.$('input[name=phone]').value = '61234567'
  await page.click('[data-action="confirm-payment"]')
  assert.match(page.$('.checkout-page').textContent, /PAGO AL RECOGER/)
})

test.after(() => opened.forEach(w => w.close()))
