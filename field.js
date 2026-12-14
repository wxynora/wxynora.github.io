// Manual carousel. Each device has one stable position until an input arrives.
export function playground(){
  const stage=document.querySelector('.stage')
  const items=[...stage.querySelectorAll(".toy")]
  let current=0,gesture,suppress=false
  function select(i){
    current=(i+items.length)%items.length
    items.forEach((el,j)=>{
      const d=(j-current+items.length*1.5)%items.length-items.length/2
      el.dataset.slot=String(Math.max(-3,Math.min(3,d)))
      el.inert=Math.abs(d)>2
    })
    document.querySelector('.count').textContent=String(current+1).padStart(2,'0')+' / '+items.length
    document.querySelector('.announce').textContent=items[current].textContent.trim()
  }
  function open(){items[current].querySelector('img').click()}
  const move=d=>select(current+d)
  for(const btn of document.querySelectorAll('[data-step]'))btn.onclick=()=>move(+btn.dataset.step)
  document.querySelector('[data-tab=home]').addEventListener('click',()=>select(0))
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      move(e.key==='ArrowRight'?1:-1)
      items[current].focus({preventScroll:true})
    }else if(e.key==='Enter'&&(e.target===document.body||e.target===items[current]||e.target.matches('[data-step]'))){
      e.preventDefault()
      open()
    }
  })
  stage.onpointerdown=e=>{
    suppress=false
    if(e.button===0&&!e.target.closest('[data-step]'))gesture={x:e.clientX,y:e.clientY,id:e.pointerId}
  }
  stage.onpointermove=e=>{
    if(gesture?.id!==e.pointerId)return
    const dx=e.clientX-gesture.x
    if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(e.clientY-gesture.y)){
      stage.setPointerCapture(e.pointerId)
      suppress=true
      gesture=null
      move(dx<0?1:-1)
    }
  }
  stage.onpointerup=stage.onpointercancel=()=>{gesture=null}
  stage.addEventListener('click',e=>{
    if(suppress&&e.detail)e.stopImmediatePropagation()
  },true)
  select(0)
}
