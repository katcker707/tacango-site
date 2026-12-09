import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'

const pause = ms => new Promise(resolve => setTimeout(resolve, ms))

async function openBuilder() {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
  const script = await readFile(new URL('../dist/tacango.js', import.meta.url), 'utf8')
  const dom = new JSDOM(html, { url: 'http://localhost/build', runScripts: 'outside-only', pretendToBeVisual: true })
  const { window } = dom
  window.matchMedia = () => ({ matches: true }) // movimiento reducido: commit inmediato
  window.scrollTo = () => {}
  window.HTMLElement.prototype.scrollIntoView = function () {}
  window.eval(script)
  const $ = sel => window.document.querySelector(sel)
  const click = async sel => { const el = $(sel); assert.ok(el, sel); el.click(); await pause(5) }
  const stage = () => $('.progress-dot.active').dataset.step
  const price = () => $('#builder-price').textContent
  return { window, $, click, stage, price }
}

test('progress bar cannot skip required base and cream', async () => {
  const { click, stage, $ } = await openBuilder()
  assert.equal($('#progress-fruits').getAttribute('aria-disabled'), 'true')
  await click('#progress-fruits')
  assert.equal(stage(), 'base', 'sin masa no se puede saltar a frutas')
  await click('[data-action="select-ingredient"][data-id="panqueque"]')
  await click('#progress-toppings')
  assert.equal(stage(), 'base', 'sin crema tampoco')
  await click('#progress-cream')
  assert.equal(stage(), 'cream', 'con masa se puede ir a crema')
  await click('[data-action="select-ingredient"][data-id="manjar"]')
  await click('#progress-toppings')
  assert.equal(stage(), 'toppings', 'con masa y crema se desbloquea el resto')
  await click('#progress-base')
  assert.equal(stage(), 'base', 'volver atrás siempre está permitido')
})

test('removing the base empties dependents so price matches the scene', async () => {
  const { click, stage, price, $ } = await openBuilder()
  await click('[data-action="select-ingredient"][data-id="panqueque"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="manjar"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="mango"]')
  assert.notEqual(price(), 'Bs 0')
  await click('[data-action="remove-ingredient"][data-id="panqueque"]')
  assert.equal(price(), 'Bs 0')
  assert.equal(stage(), 'base')
  assert.equal($('[data-action="remove-ingredient"]'), null, 'no quedan ingredientes huérfanos')
})

test('removing the cream after its step returns to the cream step', async () => {
  const { click, stage, $ } = await openBuilder()
  await click('[data-action="select-ingredient"][data-id="cunape"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="manjar"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="mango"]')
  await click('[data-action="remove-ingredient"][data-id="manjar"]')
  assert.equal(stage(), 'cream')
  assert.ok($('[data-action="remove-ingredient"][data-id="mango"]'), 'las frutas se conservan')
})

test('committed cream layer keeps its configured size on the taco', async () => {
  const { click, $ } = await openBuilder()
  await click('[data-action="select-ingredient"][data-id="panqueque"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="manjar"]')
  const cream = $('[data-layer="cream-manjar"]')
  assert.ok(cream, 'la crema queda como capa persistente')
  // Capas de cuadro completo: comparten la grilla del escenario (antes quedaba en 34 px en la esquina)
  assert.equal(cream.style.width, '100%')
  assert.equal(cream.style.left, '0%')
  assert.ok(cream.querySelector('.cream-enter .cream-dollop'), 'la crema son copos que se esparcen por la boca de la masa')
})

test('result step celebrates the finished taco and going back removes it', async () => {
  const { click, $ } = await openBuilder()
  await click('[data-action="select-ingredient"][data-id="cunape"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="yogur"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="mango"]')
  assert.equal($('[data-layer="sparkles"]'), null)
  await click('#progress-result')
  assert.ok($('[data-layer="sparkles"]'), 'brillos en «Listo»')
  assert.ok($('.tacango-stage').classList.contains('is-done'))
  assert.ok($('[data-layer="fruit-mango"] .piece-enter'), 'los ingredientes siguen en el taco')
  await click('#progress-fruits')
  assert.equal($('[data-layer="sparkles"]'), null)
  assert.ok(!$('.tacango-stage').classList.contains('is-done'))
})
