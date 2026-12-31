const upstream='https://raw.githubusercontent.com/hongjieshi82-crypto/zhengui-retake/main/prices.js'
chrome.runtime.onInstalled.addListener(async()=>{
  const bundled=await (await fetch(chrome.runtime.getURL('catalog.json'))).json()
  await chrome.storage.local.set({bundled})
})
let inFlight
async function catalog(){
  const base=await (await fetch(chrome.runtime.getURL('catalog.json'))).json()
  const {latest,checked}=await chrome.storage.local.get(['latest','checked'])
  const order=v=>Number(v.release.replace(/-/g,'').split('.')[0])*10000+Number(v.release.split('.')[1])
  const fallback=latest && order(latest)>=order(base)?latest:base
  if(Date.now()-checked<6*3600000)return fallback
  try{
    // Only parse public data. No page or account data in the request.
    const res=await fetch(upstream,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4200)})
    if(!res.ok)throw Error()
    const txt=await res.text(),prefix='window.LIBTV_DATA = '
    if(txt.length>2000000||!txt.startsWith(prefix))throw Error()
    const {release,plans}=JSON.parse(txt.slice(prefix.length).trim().replace(/;$/,''))
    if(!/^\d{4}-\d{2}-\d{2}\.\d{1,4}$/.test(release)||!Array.isArray(plans)||plans.length>500||
      !base.plans.every((p,i)=>plans[i]?.uid===p.uid)||!plans.every(p=>Number.isInteger(p.g)&&p.g>=0&&p.g<=7&&
        typeof p.n==='string'&&p.n.length<65&&p.p>0&&Number.isFinite(p.p)&&
        (p.g<6?[p.m,p.d].every(n=>Number.isInteger(n)&&n>0)&&Number.isInteger(p.b)&&p.b>=0:Number.isInteger(p.c)&&p.c>0)))throw Error()
    const next={release,plans}
    if(order(next)<order(fallback))throw Error()
    await chrome.storage.local.set({latest:next,checked:Date.now()})
    return next
  }catch{return fallback}
}
chrome.runtime.onMessage.addListener((m,sender,send)=>{
  if(m==='catalog'){(inFlight??=catalog().finally(()=>{inFlight=null})).then(send,()=>send(null));return true}
})
chrome.action.onClicked.addListener(async tab=>{
  try{if(await chrome.tabs.sendMessage(tab.id,'toggle'))return}catch{}
  await chrome.tabs.create({url:'https://www.libtv.com/'})
})
