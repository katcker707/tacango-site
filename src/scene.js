import { ingredientById, completeStates } from './catalog.js'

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
function layersFor(selection){
  const layers=[makeLayer('plate','/assets/builder/plato.webp',fullScene,0)]
  const {base,cream,fruits=[],toppings=[]}=selection
  if(!base)return layers
  layers.push(makeLayer('shadow','/assets/builder/sombra.webp',fullScene,1,'base'))
  {const node=makeLayer('base-'+base,layerPath(base),fullScene,2,'base');node.fallback=layerFallback(base);layers.push(node)}
  if(cream){const node=makeLayer('cream-'+cream,layerPath(cream),placementFor(cream,[28,19,46,44]),4,'cream');node.fallback=layerFallback(cream);layers.push(node)}
  fruits.forEach((id,index)=>{
    const spec=ingredientById[id]?.visual
    if(!spec)return
    const [px,py,pw,ph]=spec.placement, pieces=Math.max(1,spec.pieces)
    for(let i=0;i<pieces;i++){
      const contact=spec.dropTargets[i]||spec.contact,dx=(contact.x-pw/2-px)*width/100
      const box=[px*width/100+dx,py*height/100,pw*width/100,ph*height/100]
      {const node=makeLayer(`fruit-${id}-${i}`,layerPath(id),box,12+index*pieces+i,'piece',spec.rotation+(i%3-1)*5);node.fallback=layerFallback(id);layers.push(node)}
    }
  })
  toppings.forEach((id,index)=>{
    const spec=ingredientById[id]?.visual
    if(!spec)return
    const [px,py,pw,ph]=spec.placement, pieces=Math.max(1,spec.pieces)
    for(let i=0;i<pieces;i++){
      const contact=spec.dropTargets[i]||spec.contact,fullStage=px===0&&py===0&&pw===100&&ph===100,dx=fullStage?0:(contact.x-pw/2-px)*width/100,dy=fullStage?0:(contact.y-ph/2-py)*height/100
      const box=[px*width/100+dx,py*height/100+dy,pw*width/100,ph*height/100]
      {const node=makeLayer(`topping-${id}-${i}`,layerPath(id),box,22+index*pieces+i,'piece',(i%3-1)*7,i*(spec.stagger||35));node.fallback=layerFallback(id);layers.push(node)}
    }
  })
  layers.push(makeLayer('rim-'+base,`/assets/builder/${base}-borde.webp`,fullScene,45,'base'))
  return layers
}

function imageNode(src,className='',fallback=''){
  const img=new Image();img.alt='';img.draggable=false;img.src=asset(src);img.className=className
  if(fallback)img.onerror=()=>{img.onerror=null;img.src=asset(fallback)}
  return img
}
function reconcileLayers(stage, selection){
  const existing=new Map(Array.from(stage.children,node=>[node.dataset.layer,node]))
  for(const item of layersFor(selection)){
    let node=existing.get(item.key)
    if(!node){node=document.createElement('div');node.dataset.layer=item.key;node.className='tacango-layer';node.append(imageNode(item.file,item.animation?`tacango-${item.animation}`:'',item.fallback));stage.append(node)}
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
  const complete=completeAssetFor(selection)
  if(complete&&loadedStates.has(complete)){
    if(stage.dataset.complete!==complete){stage.replaceChildren();const holder=document.createElement('div');holder.className='tacango-complete';holder.dataset.layer='complete';holder.append(imageNode(complete));stage.append(holder);stage.dataset.complete=complete}
    return
  }
  if(stage.dataset.complete){stage.replaceChildren();delete stage.dataset.complete}
  reconcileLayers(stage,selection)
}

/** Keep the current state visible and resolve only after contact; abort removes every temporary node. */
export async function animateIngredient(container,item,nextSelection,{reducedMotion=false,signal,onPhase=()=>{}}={}){
  const stage=container.querySelector(':scope > .tacango-stage')
  if(!stage||signal?.aborted)return false
  if(!reducedMotion)await preloadCompleteState(nextSelection)
  if(signal?.aborted)return false
  const spec=item.visual,overlay=document.createElement('div')
  overlay.className=`ingredient-flight flight-${item.group}`;overlay.setAttribute('aria-hidden','true');stage.append(overlay)
  onPhase('FALLING')
  const animations=[],timers=[],rafIds=[],count=Math.max(1,spec.pieces||1)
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
    const node=document.createElement('div');node.className='flight-piece';node.style.left=spec.start.x+'%';node.style.top=spec.start.y+'%';node.style.width=(spec.scale/8)+'%';node.style.zIndex=spec.zIndex+i
    const img=imageNode(spec.dropAsset,'flight-image'),fallback=document.createElement('span');fallback.className='flight-label';fallback.textContent=item.name.toLocaleUpperCase('es-BO');img.onerror=()=>{img.hidden=true;fallback.hidden=false};fallback.hidden=true;node.append(img,fallback);overlay.append(node)
    const contact=spec.dropTargets[i]||spec.contact
    const x=Math.max(5,Math.min(95,contact.x)),y=contact.y
    const delay=i*(spec.stagger||0),duration=Math.max(450,spec.duration-(spec.stagger||0)*(count-1)),startY=spec.effect==='particle-rain'?-10:spec.start.y
    const startTransform=`translate(-50%,-50%) rotate(${spec.rotation-5}deg) scale(${spec.effect==='cream-apply'?.82:.94},${spec.effect==='cream-apply'?.55:.94})`
    const endTransform=`translate(-50%,-50%) rotate(${spec.rotation}deg) scale(1,1)`
    if(reducedMotion){node.style.left=x+'%';node.style.top=y+'%';flights.push(Promise.resolve())}
    else if(node.animate){
      const animation=node.animate([{left:`${x}%`,top:`${startY}%`,transform:startTransform,opacity:0},{offset:.16,opacity:1},{left:`${x}%`,top:`${y}%`,transform:endTransform,opacity:1}],{duration,easing:'cubic-bezier(.18,.72,.25,1)',delay,fill:'forwards'})
      animations.push(animation);flights.push(animation.finished.catch(()=>{}))
    }else{
      node.style.left=x+'%';node.style.top=startY+'%';node.style.transition=`left ${duration}ms cubic-bezier(.18,.72,.25,1) ${delay}ms,top ${duration}ms cubic-bezier(.18,.72,.25,1) ${delay}ms`
      flights.push(new Promise(resolve=>{const raf=requestAnimationFrame(()=>{node.style.left=x+'%';node.style.top=y+'%';const timer=setTimeout(resolve,duration+delay);timers.push(timer)});rafIds.push(raf)}))
    }
  }
  Promise.all(flights).then(()=>cleanup(!signal?.aborted))
  return completion
}
