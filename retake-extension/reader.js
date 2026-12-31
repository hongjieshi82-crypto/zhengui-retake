const Retake=(()=>{
  const visible=e=>!!e?.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).opacity!=='0'
  function number(s){
    s=s.trim()
    if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s))return null
    const n=Number(s.replaceAll(',',''))
    return n<=1e9?n:null
  }
  function quote(el){
    if(!el||!visible(el)||el.closest('[aria-busy=true]'))return null
    const leaves=[...el.querySelectorAll('span,del,s')].filter(x=>!x.children.length&&visible(x)&&/[0-9]/.test(x.innerText))
    const live=leaves.filter(e=>{
      for(let x=e;x&&x!==el.parentElement;x=x.parentElement)
        if(getComputedStyle(x).textDecorationLine.includes('line-through'))return false
      return true
    })
    if(leaves.length!==live.length)return live.length===1?number(live[0].innerText):null
    return number(el.innerText)
  }
  function read(){
    const nodes=[...document.querySelectorAll('.react-flow__node.selected')].filter(visible)
    if(nodes.length!==1)return null
    const node=nodes[0],kind=['video','image','audio'].find(k=>node.classList.contains('react-flow__node-'+k))
    if(!kind)return null
    const one=(el,sel)=>{const xs=[...el.querySelectorAll(sel)].filter(visible);return xs.length===1?xs[0]:null}
    let target,points=null,desc='',model='',mode=''
    if(kind==='audio'){
      const adv=one(node,'button[aria-label="高级设置"]')
      if(!adv)return null
      const tools=adv.parentElement,row=tools.parentElement
      model=row.querySelector('button')?.innerText.trim()||''
      mode=node.querySelector('[role=tab][aria-selected=true]')?.innerText.trim()||'音频'
      const area=adv.nextElementSibling
      if(area&&!area.matches('button')&&one(area,'button')){
        target=one(area,'button')
        const prices=[...area.children].filter(x=>!x.matches('button')&&visible(x)&&x.innerText.trim())
        if(prices.length===1)points=quote(prices[0])
      }
    }else{
      target=one(node,'button[aria-label="生成"]')
      const spec=one(node,'button[aria-label="生成参数"]')
      if(!target||!spec)return null
      let row=target.parentElement
      while(row!==node&&!row.contains(spec))row=row.parentElement
      if(row===node)return null
      const labels=[...row.querySelectorAll('button')].filter(x=>x!==target&&x!==spec&&visible(x)&&!x.ariaLabel).map(x=>x.innerText.trim()).filter(Boolean)
      model=labels[0]||''
      mode=labels[1]||''
      desc=spec.innerText.trim().split(/\s+/).join(' · ')
      points=quote(target)
    }
    const header=document.querySelector('header[aria-label="画布顶部功能区"]')
    const balances=header?[...header.querySelectorAll('button')].filter(visible).map(b=>number(b.innerText)).filter(x=>x!==null):[]
    return {node,target,kind,model,mode,desc,points,balance:balances.length===1?balances[0]:null}
  }
  function options(plans){
    return plans.flatMap(p=>{
      if(p.off||p.g>7||p.n==='自定义示例')return []
      const item={group:p.g,name:p.n,paid:p.p,credits:p.g<6?p.m*p.d+3*p.b:p.c,note:p.g>=6?[p.gate,p.exp].filter(Boolean).join(' · '):[p.g>=3?'每席':'',p.b?'含前 3 月赠分':''].filter(Boolean).join(' · ')}
      return [item,...(p.g<3&&p.r&&(p.r!==p.p||p.b)?[{...item,name:p.n+'（续费）',paid:p.r,credits:p.m*p.d,note:'续费不含首购赠分'}]:[])]
    })
  }
  const money=(p,n=1)=>{const v=p*n;return '¥'+(Math.round(v*100+Math.abs(v*100)*Number.EPSILON*2)/100).toFixed(2)}
  return {read,number,quote,options,money}
})()
