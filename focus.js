// One sheet, 48 orthographic views of the same Blender object.
const dialog=document.querySelector('#details')
const stage=dialog.querySelector('.model')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let active

function flight(origin){
  const a=origin?.getBoundingClientRect(),b=stage.getBoundingClientRect()
  if(!a||!a.width||a.bottom<0||a.top>innerHeight)return 'scale(.4)'
  const dx=a.left+a.width/2-b.left-b.width/2
  const dy=a.top+a.height/2-b.top-b.height/2
  return `translate(${dx}px,${dy}px) scale(${Math.max(a.width,a.height)/b.height})`
}

export function focusObject(img,origin){
  const book=img.src.endsWith('/reader.webp')
  stage.setAttribute('aria-label',book?'左右拖动或按方向键翻书':'拖动或按左右键旋转物件')
  const sheet=new Image()
  sheet.src=img.src.replace('/pocket/','/spin/')
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  const state={origin,angle:0,raf:0,closing:false,ready:false}
  active=state
  stage.replaceChildren(img,canvas)
  origin?.closest('button')?.classList.add('chosen')
  dialog.showModal()
  dialog.scrollTop=0
  if(!reduced.matches){
    const initial=flight(origin)
    stage.animate([
      {transform:initial,easing:'ease-out'},
      {transform:initial+' rotate(-19deg) scale(.74)',offset:.16,easing:'cubic-bezier(.75,0,.97,.6)'},
      {transform:'translate(-6%,4%) rotate(14deg) scale(1.37)',offset:.45},
      {transform:'translate(-6%,4%) rotate(14deg) scale(1.37)',offset:.50,easing:'cubic-bezier(.08,.79,.24,1)'},
      {transform:'rotate(-8deg) scale(.94)',offset:.78,easing:'ease-out'},
      {transform:'none'}],{duration:805})
  }
  const paint=angle=>{
    if(book)angle=Math.max(0,Math.min(47,angle))
    state.angle=angle
    if(!state.ready)return
    const n=((Math.round(angle)%48)+48)%48
    if(canvas.dataset.frame===String(n))return
    canvas.dataset.frame=n
    const w=canvas.width
    ctx.clearRect(0,0,w,w)
    ctx.drawImage(sheet,n%8*w,Math.floor(n/8)*w,w,w,0,0,w,w)
  }
  function turn(target,ms){
    cancelAnimationFrame(state.raf)
    const begin=state.angle, start=performance.now()
    if(reduced.matches)return paint(target)
    function tick(now){
      const p=Math.min(1,Math.max(0,(now-start)/ms))
      paint(begin+(target-begin)*(1-(1-p)**2))
      if(p<1)state.raf=requestAnimationFrame(tick)
    }
    state.raf=requestAnimationFrame(tick)
  }
  state.front=()=>turn(book?0:Math.round(state.angle/48)*48,320)
  function reveal(){
    cancelAnimationFrame(state.raf)
    if(reduced.matches)return paint(book?47:0)
    const start=performance.now()
    const points=book?[[0,0],[.19,0],[.53,35],[.86,45],[1,47]]:[[0,0],[.14,-3],[.37,20],[.49,40],[.56,40],[.86,49],[1,48]]
    function step(now){
      const t=Math.min(1,Math.max(0,(now-start)/(book?1050:825)))
      const i=points.findIndex(([x],i)=>i>0&&x>=t)
      const [x,a]=points[i-1],[y,b]=points[i]
      paint(a+(b-a)*(t-x)/(y-x))
      if(t<1)state.raf=requestAnimationFrame(step)
    }
    state.raf=requestAnimationFrame(step)
  }
  let drag
  sheet.decode().then(()=>{
    if(state!==active||state.closing)return
    canvas.width=canvas.height=sheet.naturalWidth/8
    state.ready=true
    paint(state.angle)
    img.hidden=true
    if(!drag&&state.angle===0)reveal()
  }).catch(()=>{if(state===active)stage.setAttribute('aria-label','旋转视图加载失败')})
  stage.onpointerdown=e=>{
    if(e.button!==0||drag)return
    cancelAnimationFrame(state.raf)
    stage.setPointerCapture(e.pointerId)
    drag={x:e.clientX,t:e.timeStamp,id:e.pointerId,v:0}
  }
  stage.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const delta=(e.clientX-drag.x)*48/(stage.offsetWidth*1.15)
    drag.v=delta/Math.max(8,e.timeStamp-drag.t)
    drag.t=e.timeStamp
    drag.x=e.clientX
    paint(state.angle+delta)
  }
  stage.onlostpointercapture=e=>{
    if(!drag)return
    if(!reduced.matches&&e.timeStamp-drag.t<90)turn(state.angle+Math.max(-10,Math.min(10,drag.v*65)),390)
    drag=null
  }
  stage.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault()
      cancelAnimationFrame(state.raf)
      paint(state.angle+(e.key==='ArrowRight'?2:-2))
    }
  }
}

export async function putBack(){
  const state=active
  if(!state||state.closing)return
  state.closing=true
  cancelAnimationFrame(state.raf)
  if(!reduced.matches){
    state.front()
    dialog.classList.add('leaving')
    await stage.animate([{transform:'none'},{transform:flight(state.origin)}],
      {duration:355,easing:'cubic-bezier(.54,.02,.63,.98)',fill:'forwards'}).finished
  }
  cancelAnimationFrame(state.raf)
  state.origin?.closest('button')?.classList.remove('chosen')
  dialog.close()
  dialog.classList.remove('leaving')
  for(const animation of stage.getAnimations())animation.cancel()
  stage.replaceChildren()
  stage.onpointerdown=stage.onpointermove=stage.onlostpointercapture=stage.onkeydown=null
  active=null
}
dialog.oncancel=e=>{e.preventDefault();putBack()}
dialog.querySelector('.close').onclick=putBack
dialog.onclick=e=>{if(e.target===dialog||e.target.matches('.panel,.display'))putBack()}
