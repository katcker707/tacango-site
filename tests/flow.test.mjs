import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { JSDOM } = require('/tmp/tacango-qa-engine/jsdom.cjs')

test('constructor, cart, storage, and mock confirmation work end to end', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
  const script = await readFile(new URL('../dist/tacango.js', import.meta.url), 'utf8')
  const dom = new JSDOM(html, { url: 'http://localhost/build', runScripts: 'outside-only', pretendToBeVisual: true })
  const { window } = dom
  window.matchMedia = () => ({ matches: true })
  window.scrollTo = () => {}
  window.HTMLElement.prototype.scrollIntoView = function () {}
  window.crypto.randomUUID = () => 'order-product-1'
  window.eval(script)
  const click = async selector => { const el = window.document.querySelector(selector); assert.ok(el, selector); el.click(); await new Promise(resolve => setTimeout(resolve, 0)) }

  assert.ok(window.document.querySelector('#scene-mount'), 'the builder is a standalone /build route')
  await click('.nav-links a[href="/menu"]')
  assert.equal(window.location.pathname, '/menu')
  await click('.product-info-button')
  assert.match(window.document.querySelector('#ingredient-info-popover').textContent, /Composición pendiente de confirmar/)
  await click('[data-action="close-info"]')
  await click('.nav-links a[href="/build"]')
  assert.ok(window.document.querySelector('#scene-mount'))
  await click('[data-action="select-ingredient"][data-id="panqueque"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="chantilly"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="frutilla"]')
  await click('[data-action="next-step"]')
  await click('[data-action="select-ingredient"][data-id="oreo"]')
  const layerCount = window.document.querySelectorAll('#scene-mount .tacango-layer').length
  assert.ok(layerCount > 8)
  await click('[data-action="next-step"]')
  await click('[data-action="next-step"]')
  assert.equal(window.localStorage.getItem('tacango-cart') !== null, true)
  await click('[data-action="cart"]')
  assert.match(window.document.querySelector('.cart-panel').textContent, /Bs 17/)
  await click('[data-action="change-qty"][data-delta="1"]')
  assert.match(window.document.querySelector('.cart-panel').textContent, /Bs 34/)
  await click('[data-action="checkout"]')
  assert.equal(window.location.pathname, '/checkout')
  assert.match(window.document.querySelector('.checkout-page').textContent, /no se envió a una cocina/i)
  assert.equal(JSON.parse(window.localStorage.getItem('tacango-cart')).length, 0)
})
