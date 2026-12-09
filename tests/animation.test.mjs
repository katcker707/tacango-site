import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
// Posiciones esperadas = las mismas que usa el sitio (fuente única).
const layout=JSON.parse(await readFile(new URL('../src/sprite-layout.json',import.meta.url),'utf8'))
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
  const layerNames=()=>[...window.document.querySelectorAll('#scene-mount .tacango-layer')].map(n=>n.dataset.layer).sort().join(',')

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
  assert.equal(layerNames(),'base-panqueque,plate,rim-panqueque,shadow')
  assert.equal(window.document.querySelector('.ingredient-flight'),null)

  await next();await choose('chantilly')
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 8')
  assert.equal(layerNames(),'base-panqueque,plate,rim-panqueque,shadow')
  assert.equal(active()[0].options.duration,700)
  assert.equal(active()[0].frames[2].top,'41%')
  assert.equal(window.document.querySelectorAll('.flight-cream .flight-piece').length,1)
  await finishActive()
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 11')
  assert.equal(layerNames(),'base-panqueque,cream-chantilly,plate,rim-panqueque,shadow')

  await next();await choose('frutilla')
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 11')
  assert.equal(layerNames(),'base-panqueque,cream-chantilly,plate,rim-panqueque,shadow')
  const fruitFlights=active().map(a=>({x:a.frames[2].left,y:a.frames[2].top,delay:a.options.delay,duration:a.options.duration,startY:a.frames[0].top,startX:a.frames[0].left}))
  assert.ok(fruitFlights.length>=3,'la frutilla cae en varias piezas')
  assert.ok(fruitFlights.every((f,i)=>i===0||f.delay>fruitFlights[i-1].delay)&&fruitFlights[0].delay===0,'caen en cascada')
  assert.ok(fruitFlights.every(f=>f.duration===fruitFlights[0].duration&&f.duration>=450))
  assert.ok(fruitFlights.every(f=>f.startX===f.x),'cada pieza cae en vertical hacia su lugar')
  const pct=v=>Number(String(v).replace('%',''))
  assert.ok(active().every(animation=>animation.frames[0].top==='-14%'))
  await finishActive()
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 14')
  assert.equal(layerNames(),'base-panqueque,cream-chantilly,fruit-frutilla,plate,rim-panqueque,shadow')
  {const slots=[...window.document.querySelectorAll('[data-layer="fruit-frutilla"] .slot')].map(s=>[Number(s.dataset.x),Number(s.dataset.y)])
   assert.equal(slots.length,fruitFlights.length,'una pieza colocada por cada pieza que cayó')
   fruitFlights.forEach((f,i)=>{assert.ok(Math.abs(pct(f.x)-slots[i][0])<.2&&Math.abs(pct(f.y)-slots[i][1])<.2,`la pieza ${i} queda donde cayó`)})}
  await next();await choose('oreo')
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 14')
  assert.equal(layerNames(),'base-panqueque,cream-chantilly,fruit-frutilla,plate,rim-panqueque,shadow')
  assert.equal(window.document.querySelectorAll('.flight-toppings .flight-piece').length,3,'tres oreos en abanico')
  assert.equal(active()[0].options.delay,0)
  assert.ok(active().every(a=>a.options.duration===active()[0].options.duration))
  await finishActive()
  assert.equal(window.document.querySelector('#builder-price').textContent,'Bs 17')
  assert.equal(layerNames(),'base-panqueque,cream-chantilly,fruit-frutilla,plate,rim-panqueque,shadow,topping-oreo')
  dom.window.close()
})

test('touch hold opens ingredient information without selecting',async()=>{
  const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8')
  const script=await readFile(new URL('../dist/tacango.js',import.meta.url),'utf8')
  const dom=new JSDOM(html,{url:'http://localhost/build',runScripts:'outside-only',pretendToBeVisual:true})
  const {window}=dom;window.matchMedia=()=>({matches:true});window.crypto.randomUUID=()=> 'info-order';window.eval(script)
  const option=window.document.querySelector('[data-action="select-ingredient"][data-id="cunape"]')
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
