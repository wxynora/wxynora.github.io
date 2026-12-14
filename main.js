import {playground} from './field.js'
import {focusObject} from './focus.js'
import '@fontsource-variable/nunito/index.css'
import './style.css'
import {read} from './reader.js'

import { projects, profile, guides } from './collection.js'

const icons = {
  pocket: '<path d="M2 7h20v2a10 10 0 01-20 0z"/><path d="M3 11h18"/>',
  grid: [3,14].flatMap(x => [3,14].map(y => `<rect x="${x}" y="${y}" width="7" height="7" rx="2"/>`)).join(''),
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.57.1.79-.25.79-.55v-2.14c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.16.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05a4.47 4.47 0 0 1 1.19 3.1c0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.15c0 .3.21.66.8.55A11.5 11.5 0 0 0 12 .8z"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  shuffle: '<path d="M3 5h2C12 5 12 19 19 19h2m-3-3 3 3-3 3M3 19h2q2 0 4-3m6-8q2-3 4-3h2m-3-3 3 3-3 3"/>',
  go: '<path d="M6 18 18 6M6 6h12v12"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2"/>',
}
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`
const $ = s => document.querySelector(s)
document.querySelectorAll('i[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon))
$('#profile').href = profile
function device(name){
  const image=new Image()
  image.src='./pocket/'+name+'.webp'
  image.alt=''
  image.draggable=false
  return image
}
const stickers=[
  'M32 3 40 22 61 24 45 38 50 59 32 48 14 59 19 38 3 24 24 22Z',
  'M32 56 C20 46 4 35 4 20 C4 5 24 2 32 16 C40 2 60 5 60 20 C60 35 44 46 32 56Z',
  'M32 2 Q35 28 57 32 Q35 36 32 62 Q29 36 7 32 Q29 28 32 2Z',
  'M37 4 14 36 30 36 23 60 53 24 36 24 47 4Z',
  'M23 20 Q32 -10 41 20 Q71 12 53 37 Q70 60 39 49 Q30 78 22 49 Q-8 60 11 36 Q-7 10 23 20Z'
]
function sticker(type,i){
  const hue=['#ffe86c','#ff8fbd','#fdfdfd','#a5fff1','#bfa9ff'][i%5]
  return `<svg viewBox="0 0 64 64" style="color:${hue}"><path d="${stickers[type]}" fill="currentColor" stroke="#58334e" stroke-width="3"/>${type===4?'<circle cx="32" cy="34" r="9" fill="#ffec6f" stroke="#58334e"/>':'<ellipse cx="24" cy="23" rx="5" ry="2.5" fill="white" stroke="none" transform="rotate(-36 24 23)"/>'}</svg>`
}
const confetti=[[6,21,0],[31,19,1],[72,20,2],[93,27,4],[7,64,1],[23,43,3],[36,72,2],[62,74,1],[80,53,0],[96,74,3],[30,94,4],[66,93,0],[43,33,2],[57,32,2],[13,93,2],[90,93,1]]
confetti.forEach(([x,y,k],i)=>{
  const el=document.createElement('figure')
  el.style.cssText=`left:${x}%;top:${y}%;rotate:${(i*37)%60-30}deg;animation-delay:-${i*.38}s`
  el.innerHTML=sticker(k,k===2?2:i)
  $('.sparkles').append(el)
})
for(let i=0;i<74;i++){
  const el=document.createElement('b')
  el.style.cssText=`left:${(i*57.1+2)%100}%;top:${(i*31.46+8)%100}%;width:${i%3?5:17}px;animation-delay:-${i*.38}s`
  $('.sparkles').append(el)
}
function burst(e){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const root=document.querySelector('dialog[open] .panel')||document.body
  const box=root.getBoundingClientRect()
  for(let i=0;i<10;i++){
    const el=document.createElement('div')
    el.className='pop'
    el.style.left=(e.clientX-box.x)+'px'
    el.style.top=(e.clientY-box.y)+'px'
    el.innerHTML=sticker(i%4,i)
    root.append(el)
    const a=i*Math.PI/5
    el.animate([{transform:'scale(.3)'},{transform:`translate(${45*Math.cos(a)}px,${45*Math.sin(a)}px) rotate(50deg)`,offset:.36},{transform:`translate(${100*Math.cos(a)}px,${100*Math.sin(a)}px) scale(.05) rotate(130deg)`,opacity:0}],{duration:560}).onfinish=()=>el.remove()
  }
}
document.addEventListener('pointerdown',e=>{if(e.target.closest('.toy'))burst(e)})

const catalog = $('#catalog')
const details = $('#details')
const query = $('input')
const home=[...projects,...guides]
for (const [i,item] of home.entries()) {
  const btn = document.createElement('button')
  btn.className='toy '+item.toy
  btn.style.setProperty('--delay', -(i*1.64)+'s')
  const name=document.createElement('span')
  name.textContent=item.label||item.title
  if(item.adult)name.insertAdjacentHTML('afterbegin','<strong>18+</strong>')
  if(item.slug)name.insertAdjacentHTML('afterbegin',icon('book'))
  const anchor=device(item.toy)
  btn.append(anchor,name)
  btn.onclick=()=>show(item,anchor)
  $('.toys').append(btn)
}
playground()
function openCatalog(tab) {
  if(tab==='home') return
  const items=tab==='guides'? guides : tab==='projects'? projects : [...projects,...guides]
  $('#catalogTitle').textContent={projects:'项目清单', guides:'文字教程', search:'搜索百宝袋'}[tab]
  $('label').hidden=!items.length
  query.value=''
  function filter() {
    const results=$('.results')
    results.replaceChildren()
    for(const item of items) {
      if(![item.title,item.repo,item.summary,...(item.features||[])].join(' ').toLowerCase().includes(query.value.trim().toLowerCase()))continue
      const row=document.createElement('button')
      row.innerHTML='<span><strong></strong><small></small></span>'+icon('go')
      row.insertAdjacentHTML('afterbegin',icon(item.slug?'book':'github'))
      row.querySelector('strong').textContent=item.title+(item.adult?' · 18+':'')
      row.querySelector('small').textContent=item.summary
      row.onclick=()=>show(item)
      results.append(row)
    }
    results.scrollTop=0
    if(!results.childElementCount) {
      const empty=document.createElement('p')
      empty.textContent=items.length?'没有找到，换个关键词试试吧。':'教程还在整理，写好就放进来。'

      results.append(empty)
    }
  }
  query.oninput=filter
  filter()
  catalog.showModal()
  if(tab==='search')query.focus()
}
for(const btn of document.querySelectorAll('nav button')) btn.onclick=()=>openCatalog(btn.dataset.tab)
$('#search').onclick=()=>openCatalog('search')
for(const dlg of [catalog,$('#reader')]) {
  dlg.querySelector('.close').onclick=()=>dlg.close()
  dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
}
function show(item,origin) {
  if(item.slug&&!origin)return read(item,copy)
  details.dataset.kind=item.slug?'guide':'project'
  $('.openGuide').onclick=()=>read(item,copy)
  $('#details .type').textContent=item.slug?'文字教程':'GitHub 项目'+(item.adult?' · 18+':'')


  $('.number').textContent='NO. '+String(home.indexOf(item)+1).padStart(2,'0')
  $('#detailTitle').textContent=item.title
  $('article p').textContent=item.summary
  $('article ul').replaceChildren(...(item.features||[]).map(feature=>{
    const li=document.createElement('li')
    li.textContent=feature
    return li
  }))
  if(item.url)$('.visit').href=item.url
  $('.visit').innerHTML=(item.repo?'前往 GitHub':'阅读教程')+icon('go')
  $('[role=status]').replaceChildren()
  $('.copy').onclick=()=>copy(item.url)
  focusObject(device(item.toy),origin)
}
async function copy(url,dialog=details,message){
  const status=dialog.querySelector('[role=status]')
  try{
    await navigator.clipboard.writeText(url)
    status.textContent=message||(dialog===details?'链接已复制':'全文已复制')
  }catch{
    const field=document.createElement('textarea')
    field.readOnly=true
    field.value=url
    status.replaceChildren('请手动复制',field)
    field.select()
  }
}

const requested=guides.find(g=>'#read/'+g.slug===location.hash)
if(requested)show(requested)
