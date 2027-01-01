import fs from 'node:fs'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
const source='https://raw.githubusercontent.com/hongjieshi82-crypto/zhengui-retake/main/prices.js'
const url='https://libtv-budget.hongjieshi82.chatgpt.site/'
const expected=fs.readFileSync('prices.js','utf8')
assert(fs.readFileSync('retake-extension/worker.js','utf8').includes(source))
for(let i=0;i<10;i++){
  try{
    const read=async u=>{
      const r=await fetch(u,{signal:AbortSignal.timeout(14000),cache:'no-store'})
      if(!r.ok)throw Error('HTTP '+r.status)
      return r.text()
    }
    const [live,raw]=await Promise.all([read(url),read(source)])
    assert(live.includes(source)&&live.includes('checkRemote()'),'线上站点报价源不匹配')
    assert(raw===expected,'公开报价缓存尚未同步')
    console.log('站点引用和公开报价全文一致，插件引用相同源')
    break
  }catch(e){
    if(i===9)throw e
    console.log(e.message);await wait(30000)
  }
}
