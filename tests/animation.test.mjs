import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
const require=createRequire(import.meta.url)
const {JSDOM}=require('/tmp/tacango-qa-engine/jsdom.cjs')
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))

test('ingredient holds old scene during fall and commits at contact',async()=>{
  const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8')
  const script=await readFile(new URL('../dist/tacango.js',import.meta.url),'utf8')
  const dom=new JSDOM(html,{url:'http://localhost/build',runScripts:'outside-only',pretendToBeVisual:true})
  const {window}=dom;window.matchMedia=()=>({matches:false});window.crypto.randomUUID=()=> 'animation-order'
  window.Image=function(){const img=window.document.createElement('img');let src='';Object.defineProperty(img,'src',{configurable:true,get(){return src},set(value){src=value;img.setAttribute('src',value);if(value.includes('/products/states/'))setTimeout(()=>img.onload?.(),0)}});return img}
  const animations=[]
  window.HTMLElement.prototype.animate=function(frames,options){let finish;const finished=new Promise(resolve=>{finish=resolve});const entry={node:this,frames,options,finish,done:false};entry.complete=()=>{entry.done=true;finish()};animations.push(entry);return{finished,cancel(){}}}
  window.eval(script)
  const choose=async id=>{window.document.querySelector(`[data-action="select-ingredient"][data-id="${id}"]`).click();await pause(15)}
  const next=async()=>{window.document.querySelector('[data-action="next-step"]').click();await pause(0)}
  const active=()=>animations.filter(animation=>!animation.done)
  const finishActive=async()=>{active().forEach(animation=>animation.complete());await pause(0)}

  await choose('panqueque')
  assert.equal(window.document.querySelector('.builder-screen').dataset.animationState,'FALLING')
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 0')
  assert.equal(window.document.querySelectorAll('#scene-mount .tacango-layer').length,1)
  assert.equal(window.document.querySelectorAll('.ingredient-flight .flight-piece').length,1)
  assert.equal(active()[0].options.duration,650)
  assert.equal(active()[0].frames[0].top,'-14%')
  assert.equal(active()[0].frames[2].top,'50%')
  await finishActive()
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 8')
  assert.match(window.document.querySelector('#scene-mount .tacango-complete img').src,/panqueque-empty\.webp$/)
  assert.equal(window.document.querySelector('.ingredient-flight'),null)

  await next();await choose('chantilly')
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 8')
  assert.match(window.document.querySelector('#scene-mount .tacango-complete img').src,/panqueque-empty\.webp$/)
  assert.equal(active()[0].options.duration,700)
  assert.equal(active()[0].frames[2].top,'41%')
  assert.equal(window.document.querySelectorAll('.flight-cream .flight-piece').length,1)
  await finishActive()
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 11')
  assert.match(window.document.querySelector('#scene-mount .tacango-complete img').src,/panqueque-chantilly\.webp$/)

  await next();await choose('frutilla')
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 11')
  assert.match(window.document.querySelector('#scene-mount .tacango-complete img').src,/panqueque-chantilly\.webp$/)
  assert.equal(window.document.querySelectorAll('.flight-fruits .flight-piece').length,3)
  assert.deepEqual(active().map(animation=>animation.options.delay),[0,100,200])
  assert.deepEqual(active().map(animation=>animation.options.duration),[500,500,500])
  assert.deepEqual(active().map(animation=>animation.frames[2].left),['35.2%','40%','44.8%'])
  assert.deepEqual(active().map(animation=>animation.frames[2].top),['43%','43%','43%'])
  assert.deepEqual(active().map(animation=>animation.frames[0].left),['35.2%','40%','44.8%'])
  assert.ok(active().every(animation=>animation.frames[0].top==='-14%'))
  await finishActive()
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 14')
  assert.match(window.document.querySelector('#scene-mount .tacango-complete img').src,/panqueque-chantilly-frutilla\.webp$/)
  assert.equal(window.document.querySelectorAll('#scene-mount .tacango-layer').length,0)
  await next();await choose('oreo')
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 14')
  assert.match(window.document.querySelector('#scene-mount .tacango-complete img').src,/panqueque-chantilly-frutilla\.webp$/)
  assert.equal(window.document.querySelectorAll('.flight-toppings .flight-piece').length,3)
  assert.deepEqual(active().map(animation=>animation.options.delay),[0,100,200])
  assert.deepEqual(active().map(animation=>animation.options.duration),[700,700,700])
  await finishActive()
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 17')
  assert.match(window.document.querySelector('#scene-mount .tacango-complete img').src,/panqueque-chantilly-frutilla-oreo\.webp$/)
  dom.window.close()
})

test('touch hold opens ingredient information without selecting',async()=>{
  const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8')
  const script=await readFile(new URL('../dist/tacango.js',import.meta.url),'utf8')
  const dom=new JSDOM(html,{url:'http://localhost/build',runScripts:'outside-only',pretendToBeVisual:true})
  const {window}=dom;window.matchMedia=()=>({matches:true});window.crypto.randomUUID=()=> 'info-order';window.eval(script)
  const option=window.document.querySelector('[data-action="select-ingredient"][data-id="waffle"]')
  const down=new window.Event('pointerdown',{bubbles:true});Object.defineProperties(down,{pointerType:{value:'touch'},clientX:{value:40},clientY:{value:40}});option.dispatchEvent(down)
  await pause(680)
  assert.equal(window.document.querySelector('#ingredient-info-popover').hidden,false)
  assert.match(window.document.querySelector('#ingredient-info-popover').textContent,/Composición pendiente de confirmar/)
  const up=new window.Event('pointerup',{bubbles:true});option.dispatchEvent(up);option.click();await pause(0)
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 0')
  assert.equal(window.document.querySelector('#scene-mount .tacango-layer').dataset.layer,'plate')
  dom.window.close()
})

test('restart confirmation cancels flight without changing the cart',async()=>{
  const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8')
  const script=await readFile(new URL('../dist/tacango.js',import.meta.url),'utf8')
  const dom=new JSDOM(html,{url:'http://localhost/build',runScripts:'outside-only',pretendToBeVisual:true})
  const {window}=dom;window.matchMedia=()=>({matches:false});window.crypto.randomUUID=()=> 'reset-order'
  window.localStorage.setItem('tacango-cart',JSON.stringify([{id:'saved-item',qty:1,selection:{base:'panqueque',cream:'chantilly',fruits:[],toppings:[]}}]))
  window.Image=function(){const img=window.document.createElement('img');let src='';Object.defineProperty(img,'src',{configurable:true,get(){return src},set(value){src=value;img.setAttribute('src',value);if(value.includes('/products/states/'))setTimeout(()=>img.onerror?.(),0)}});return img}
  window.HTMLElement.prototype.animate=function(){return{finished:new Promise(()=>{}),cancel(){}}}
  window.eval(script)
  window.document.querySelector('[data-id="panqueque"][data-action="select-ingredient"]').click();await pause(15)
  window.document.querySelector('[data-action="reset"]').click()
  assert.equal(window.document.querySelector('#reset-confirmation').hidden,false)
  window.document.querySelector('[data-action="cancel-reset"]').click();await pause(0)
  assert.equal(window.document.querySelector('.builder-screen').dataset.animationState,'FALLING')
  assert.ok(window.document.querySelector('.ingredient-flight'))
  window.document.querySelector('[data-action="reset"]').click()
  window.document.querySelector('[data-action="confirm-reset"]').click();await pause(0)
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 0')
  assert.equal(window.document.querySelector('.builder-screen').dataset.animationState,'IDLE')
  assert.equal(window.document.querySelector('.ingredient-flight'),null)
  assert.equal(window.document.querySelectorAll('#scene-mount .tacango-layer').length,1)
  assert.equal(JSON.parse(window.localStorage.getItem('tacango-cart'))[0].id,'saved-item')
  dom.window.close()
})
