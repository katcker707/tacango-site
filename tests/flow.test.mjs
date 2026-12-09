import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'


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
  await click('.nav-links a[href="/antojos"]')
  assert.equal(window.location.pathname, '/antojos')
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
  const layers = [...window.document.querySelectorAll('#scene-mount .tacango-layer')].sort((a, b) => a.style.zIndex - b.style.zIndex).map(n => n.dataset.layer)
  assert.deepEqual(layers, ['plate', 'shadow', 'base-panqueque', 'cream-chantilly', 'topping-oreo', 'fruit-frutilla', 'rim-panqueque'], 'una capa por ingrediente: oreo detrás de las frutas y el borde delantero encima')
  await click('[data-action="next-step"]')
  await click('[data-action="next-step"]')
  assert.equal(window.localStorage.getItem('tacango-cart') !== null, true)
  await click('[data-action="cart"]')
  assert.match(window.document.querySelector('.cart-panel').textContent, /Bs 17/)
  await click('[data-action="change-qty"][data-delta="1"]')
  assert.match(window.document.querySelector('.cart-panel').textContent, /Bs 34/)
  await click('[data-action="checkout"]')
  assert.equal(window.location.pathname, '/pago', 'el carrito lleva a la vista de pago')
  assert.ok(window.document.querySelector('.qr-img svg'), 'se genera un QR')
  assert.match(window.document.querySelector('.qr-amount').textContent, /Bs 34/)
  assert.equal(JSON.parse(window.localStorage.getItem('tacango-cart')).length, 1, 'el carrito no se vacía hasta pagar')
  await click('[data-action="confirm-payment"]')
  assert.equal(window.location.pathname, '/pago', 'sin datos de contacto no avanza')
  assert.match(window.document.querySelector('#pay-error').textContent, /nombre/)
  window.document.querySelector('input[name=name]').value = 'Andrea'
  window.document.querySelector('input[name=phone]').value = '12345'
  await click('[data-action="confirm-payment"]')
  assert.match(window.document.querySelector('#pay-error').textContent, /8 dígitos/)
  window.document.querySelector('input[name=phone]').value = '71234567'
  await click('[data-action="confirm-payment"]')
  assert.equal(window.location.pathname, '/checkout')
  assert.match(window.document.querySelector('.checkout-page').textContent, /no se envió a una cocina/i)
  assert.match(window.document.querySelector('.checkout-page').textContent, /PAGADO CON QR/)
  assert.match(window.document.querySelector('.checkout-page h1').textContent, /Andrea/)
  assert.equal(JSON.parse(window.localStorage.getItem('tacango-cart')).length, 0)
  dom.window.close()
})
