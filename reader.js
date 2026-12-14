const assets = import.meta.env?.BASE_URL ?? './public/'
const reader=document.querySelector('#reader')
const content=reader.querySelector('#content')
export async function read(item,copy){
  const head=reader.querySelector('.paper-head')
  const image=head.querySelector('img')||new Image()
  image.alt=''
  image.src=assets+'pocket/'+item.toy+'.webp'
  head.prepend(image)
  reader.querySelector('.paper-head span').textContent=item.label
  const file=assets+'guides/'+item.slug
  const link=reader.querySelector('a')
  link.href=file+'.md'
  link.download=item.title+'.md'
  const button=reader.querySelector('.textCopy')
  button.disabled=true
  reader.querySelector('[role=status]').replaceChildren()
  content.textContent='正在打开…'
  reader.showModal()
  reader.scrollTop=0
  try{
    const resp=await fetch(file+(item.markdown?'.md':'.json'))
    if(!resp.ok)throw new Error('Guide unavailable')
    const data=item.markdown?sections(await resp.text()):await resp.json()
    if(link.getAttribute('href')!==file+'.md')return
    content.replaceChildren()
    const text=[]
    for(const [tag,value] of data){
      const el=document.createElement(tag)
      if(tag==='table'){
        value.forEach((row,i)=>{
          const line=el.insertRow()
          for(const cell of row){
            const td=document.createElement(i?'td':'th')
            td.textContent=cell
            line.append(td)
          }
        })
        text.push(value.map(row=>row.join('\t')).join('\n'))
        const scroll=document.createElement('div')
        scroll.append(el)
        content.append(scroll)
      }else{
        const cardPrompt=item.slug==='read-together' && tag==='pre'
        const action=cardPrompt
          ? (value.startsWith('你是')?'复制 System Prompt':value.startsWith('请根据')?'复制 User 模板':'复制输入示例')
          : (tag==='pre' && item.slug==='speech-prompt' && value.startsWith('你要')?'复制 Prompt':'')
        if(action){
          const prompt=document.createElement('button')
          prompt.className='copyPrompt'
          prompt.textContent=action
          prompt.onclick=()=>copy(value,reader,action.slice(2).trim()+' 已复制')
          content.append(prompt)
        }
        el.textContent=value
        text.push(value)
        content.append(el)
      }
    }
    button.disabled=false
    button.onclick=()=>copy(text.join('\n\n'),reader)
  }catch{
    content.textContent='正文加载失败，可以直接下载 Markdown。'
  }
}

function sections(markdown){
  const result=[]
  markdown.split(/^```\w*\s*$/gm).forEach((part,i)=>{
    if(i%2)result.push(['pre',part.replace(/^\n|\n$/g,'')])
    else for(const line of part.split('\n').filter(Boolean)){
      if(line.startsWith('## '))result.push(['h2',line.slice(3)])
      else if(line.startsWith('# '))result.push(['h1',line.slice(2)])
      else if(line.startsWith('- '))result.push(['li',line.slice(2)])
      else result.push(['p',line])
    }
  })
  return result
}
