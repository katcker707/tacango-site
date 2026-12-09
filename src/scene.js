import { ingredientById, completeStates } from './catalog.js'
import { arrangement, layerSignature, backRow, boardHtml, shadowHtml, shellHtml, creamHtml, piecesHtml, sparklesHtml, shellBox } from './mesa.js'

const width = 800
const height = 500
const fullScene = [0, 0, width, height]
const asset = path => new URL(path, document.baseURI).href
const preloadCache = new Map()
const loadedStates = new Set()
const keyFor = s => [s.base||'',s.cream||'',...s.fruits.slice().sort(),...s.toppings.slice().sort()].join('/')

export function completeAssetFor(selection) { return completeStates[keyFor(selection)] || null }
export function preloadCompleteState(selection) {
  const path=completeAssetFor(selection)
  if(!path)return Promise.resolve(false)
  if(!preloadCache.has(path)) preloadCache.set(path,new Promise(resolve=>{const img=new Image();img.onload=()=>{loadedStates.add(path);resolve(true)};img.onerror=()=>resolve(false);img.src=asset(path)}))
  return preloadCache.get(path)
}

function makeLayer(key,file,box,depth,animation='',angle=0,delay=0){return{key,file,box,depth,animation,angle,delay}}
function placementFor(id, fallback){return ingredientById[id]?.visual?.placement||fallback}
function layerPath(id){return ingredientById[id]?.visual?.placedAsset||`/assets/builder/${id}.webp`}
function layerFallback(id){return ingredientById[id]?.visual?.fallbackPlacedAsset||`/assets/builder/${id}.webp`}
const svgLayer=(key,svg,depth,extra='')=>({key,svg,box:fullScene,depth,animation:extra,angle:0,delay:0})
// Capas ilustradas: cada una ocupa todo el escenario y trae su propia animación de integración.
function layersFor(selection,done=false){
  // Mesón: masa real atrás, ingredientes en el medio, cara delantera real adelante.
  const layers=[svgLayer('plate',boardHtml(),0)]
  const {base,cream,fruits=[],toppings=[]}=selection
  if(!base)return layers
  layers.push(svgLayer('shadow',shadowHtml(base),1))
  layers.push(svgLayer('base-'+base,shellHtml(base,'back'),2,'base'))
  if(cream){const l=svgLayer('cream-'+cream,creamHtml(cream,base),4);l.sig=base;layers.push(l)}
  fruits.forEach((id,index)=>{const l=svgLayer(`fruit-${id}`,piecesHtml(id,selection),12+index);l.sig=layerSignature(id,selection);layers.push(l)})
  toppings.forEach((id,index)=>{const l=svgLayer(`topping-${id}`,piecesHtml(id,selection),backRow(id)?8:22+index);l.sig=layerSignature(id,selection);layers.push(l)})
  layers.push(svgLayer('rim-'+base,shellHtml(base,'front'),45))
  if(done)layers.push(svgLayer('sparkles',sparklesHtml(),55))
  return layers
}

function imageNode(src,className='',fallback=''){
  const img=new Image();img.alt='';img.draggable=false;img.src=asset(src);img.className=className
  if(fallback)img.onerror=()=>{img.onerror=null;img.src=asset(fallback)}
  return img
}
function reconcileLayers(stage, selection, done){
  const existing=new Map(Array.from(stage.children,node=>[node.dataset.layer,node]))
  for(const item of layersFor(selection,done)){
    let node=existing.get(item.key)
    if(!node){node=document.createElement('div');node.dataset.layer=item.key;node.className='tacango-layer';if(item.svg){node.classList.add('svg-layer');if(item.animation)node.classList.add(`tacango-${item.animation}`);node.innerHTML=item.svg}else node.append(imageNode(item.file,item.animation?`tacango-${item.animation}`:'',item.fallback));stage.append(node)}
    else if(item.sig&&node.dataset.sig&&node.dataset.sig!==item.sig){/* se reacomoda sin repetir la caída */node.innerHTML=item.svg;node.classList.remove('is-rearranged');void node.offsetWidth;node.classList.add('is-rearranged')}
    if(item.sig)node.dataset.sig=item.sig
    const placedImage=node.querySelector('img');if(placedImage)placedImage.classList.add('tacango-placed')
    existing.delete(item.key)
    const [x,y,w,h]=item.box
    node.style.left=x/width*100+'%';node.style.top=y/height*100+'%';node.style.width=w/width*100+'%';node.style.height=h/height*100+'%';node.style.transform=`rotate(${item.angle}deg)`;node.style.zIndex=item.depth;node.style.setProperty('--tacango-delay',item.delay+'ms')
  }
  existing.forEach(node=>node.remove())
}

/** Render a ready-made full composition when its exact combination exists; otherwise reconcile layers. */
export function updateScene(container, selection){
  let stage=container.querySelector(':scope > .tacango-stage')
  if(!stage){stage=document.createElement('div');stage.className='tacango-stage';stage.setAttribute('aria-hidden','true');container.append(stage)}
  const done=container.dataset.done==='true'
  stage.classList.toggle('is-done',done)
  const complete=completeAssetFor(selection)
  if(complete&&loadedStates.has(complete)){
    if(stage.dataset.complete!==complete){stage.replaceChildren();const holder=document.createElement('div');holder.className='tacango-complete';holder.dataset.layer='complete';holder.append(imageNode(complete));stage.append(holder);stage.dataset.complete=complete}
    return
  }
  if(stage.dataset.complete){stage.replaceChildren();delete stage.dataset.complete}
  reconcileLayers(stage,selection,done)
}

/** Keep the current state visible and resolve only after contact; abort removes every temporary node. */
export async function animateIngredient(container,item,nextSelection,{reducedMotion=false,signal,onPhase=()=>{},origin=null}={}){
  const stage=container.querySelector(':scope > .tacango-stage')
  if(!stage||signal?.aborted)return false
  if(!reducedMotion)await preloadCompleteState(nextSelection)
  if(signal?.aborted)return false
  const spec=item.visual,overlay=document.createElement('div')
  overlay.className=`ingredient-flight flight-${item.group}`;overlay.setAttribute('aria-hidden','true');stage.append(overlay)
  onPhase('FALLING')
  const planned=arrangement(nextSelection)[item.id]
  const slots=planned&&!(item.id==='mani'||item.id==='miel')?planned.map(p=>({x:p.x/8,y:p.y/5,size:p.size,rot:p.rot})):null
  const animations=[],timers=[],rafIds=[],count=slots?slots.length:Math.max(1,spec.pieces||1)
  const stagger=slots?(count>1?Math.min(150,Math.max(60,Math.floor(320/(count-1)))):0):(spec.stagger||0)
  let done=false,finish
  const completion=new Promise(resolve=>{finish=resolve})
  const cleanup=(success)=>{
    if(done)return;done=true
    signal?.removeEventListener('abort',abort)
    animations.forEach(animation=>{try{animation.cancel()}catch{}})
    timers.forEach(clearTimeout);rafIds.forEach(cancelAnimationFrame)
    overlay.remove()
    if(success){stage.classList.add('ingredient-impact');setTimeout(()=>stage.classList.remove('ingredient-impact'),180)}
    finish(success)
  }
  const abort=()=>cleanup(false)
  signal?.addEventListener('abort',abort,{once:true})
  if(signal?.aborted){cleanup(false);return completion}
  const flights=[]
  for(let i=0;i<count;i++){
    const node=document.createElement('div');node.className='flight-piece';node.style.left=spec.start.x+'%';node.style.top=spec.start.y+'%';node.style.zIndex=spec.zIndex+i
    if(item.group==='base'){const b=shellBox(item.id);node.style.width=(b.w/8)+'%';node.style.aspectRatio=String(b.aspect)}else node.style.width=((slots?slots[i].size:spec.scale)/8)+'%'
    const img=imageNode(spec.dropAsset,'flight-image'),fallback=document.createElement('span');fallback.className='flight-label';fallback.textContent=item.name.toLocaleUpperCase('es-BO');{/* Respaldo de caída: drop definitivo → placed → miniatura actual → etiqueta. data-placeholder identifica recursos provisionales. */const chain=[spec.placedAsset,spec.fallbackPlacedAsset||spec.previewAsset].filter((f,k,a)=>f&&f!==spec.dropAsset&&a.indexOf(f)===k);img.onerror=()=>{node.dataset.placeholder='true';const nextFile=chain.shift();if(nextFile){img.src=asset(nextFile);return}img.onerror=null;img.hidden=true;fallback.hidden=false}};fallback.hidden=true;node.append(img,fallback);overlay.append(node)
    const contact=slots?slots[i]:(spec.dropTargets[i]||spec.contact),rot=slots?slots[i].rot:spec.rotation
    const x=Math.max(5,Math.min(95,contact.x)),y=contact.y
    const delay=i*stagger,duration=Math.max(450,spec.duration-stagger*(count-1)),startY=origin?origin.y:spec.effect==='particle-rain'?-10:spec.start.y,startX=origin?origin.x:x
    const startTransform=`translate(-50%,-50%) rotate(${rot-5}deg) scale(${spec.effect==='cream-apply'?.82:.94},${spec.effect==='cream-apply'?.55:.94})`
    const endTransform=`translate(-50%,-50%) rotate(${rot}deg) scale(1,1)`
    if(reducedMotion){node.style.left=x+'%';node.style.top=y+'%';flights.push(Promise.resolve())}
    else if(node.animate){
      const animation=node.animate(origin?[{left:`${startX}%`,top:`${startY}%`,transform:startTransform,opacity:.2},{offset:.5,left:`${(startX+x)/2}%`,top:`${Math.min(startY,y)-18}%`,opacity:1},{left:`${x}%`,top:`${y}%`,transform:endTransform,opacity:1}]:[{left:`${x}%`,top:`${startY}%`,transform:startTransform,opacity:0},{offset:.16,opacity:1},{left:`${x}%`,top:`${y}%`,transform:endTransform,opacity:1}],{duration,easing:'cubic-bezier(.18,.72,.25,1)',delay,fill:'forwards'})
      animations.push(animation);flights.push(animation.finished.catch(()=>{}))
    }else{
      node.style.left=x+'%';node.style.top=startY+'%';node.style.transition=`left ${duration}ms cubic-bezier(.18,.72,.25,1) ${delay}ms,top ${duration}ms cubic-bezier(.18,.72,.25,1) ${delay}ms`
      flights.push(new Promise(resolve=>{const raf=requestAnimationFrame(()=>{node.style.left=x+'%';node.style.top=y+'%';const timer=setTimeout(resolve,duration+delay);timers.push(timer)});rafIds.push(raf)}))
    }
  }
  Promise.all(flights).then(()=>{
    // Rebote del taco al recibir el ingrediente (aplasta y recupera).
    const st=document.querySelector('#scene-mount .tacango-stage')
    if(st&&!reducedMotion&&!signal?.aborted){st.classList.remove('is-bump');void st.offsetWidth;st.classList.add('is-bump');setTimeout(()=>st.classList.remove('is-bump'),460)}
    cleanup(!signal?.aborted)
  })
  return completion
}
