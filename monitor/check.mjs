import assert from 'node:assert/strict'
import fs from 'node:fs'
import {isDeepStrictEqual as equal} from 'node:util'
import {fileURLToPath} from 'node:url'
const read=f=>fs.readFileSync(f,'utf8'), json=f=>JSON.parse(read(f))
const save=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,2)+'\n')
const clean=s=>typeof s==='string'&&s.length<=250&&!/[<>\x00-\x1f]/.test(s)
const day=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&new Date(s).toISOString().slice(0,10)===s
const prefix='window.LIBTV_DATA = '
export function compare(before,now){
  const byId=new Map(before.map(x=>[x.id,x]))
  const diff=[]
  for(const x of now){
    assert(/^[\w.-]{1,128}$/.test(x.id)&&/^[a-f0-9]{64}$/.test(x.spec))
    assert([x.name,x.rule,...x.labels,...x.sizes].every(clean)&&x.name.trim())
    assert(['video','image','audio'].includes(x.type))
    const old=byId.get(x.id)
    if(!equal(old,x))diff.push({id:x.id,name:x.name,fields:old?Object.keys(x).filter(k=>!equal(old[k],x[k])):['新增']})
    byId.delete(x.id)
  }
  for(const x of byId.values())diff.push({id:x.id,name:x.name,fields:['目录未列出，待复查']})
  return diff
}
export function apply(db,batches,today){
  const seen=new Set(db.log)
  for(const batch of batches){
    if(seen.has(batch.note))continue
    assert(day(batch.date)&&batch.date<=today&&batch.note.startsWith(batch.date)&&clean(batch.note))
    assert(/^https:\/\/www\.libtv\.com\//.test(batch.source)&&batch.section)
    for(const {uid,field,from,to} of batch.changes){
      const item=[...db.models,...db.plans].find(x=>x.uid===uid)
      assert(item&&!item.off&&['p','rp','r'].includes(field)&&Object.hasOwn(item,field))
      assert(item[field]===from&&Number.isFinite(to)&&to>0&&to<=1e8)
      item[field]=to
      item.date=batch.date
    }
    db.log.push(batch.note)
    seen.add(batch.note)
  }
  if(db.log.length>new Set(db.log).size)throw Error('重复记录')
}
function main(){
  const today=new Date(Date.now()+8*3600000).toISOString().slice(0,10)
  const current=json('snapshot.json'),previous=json('monitor/catalog.json')
  assert(current.length<=500&&new Set(current.map(x=>x.id)).size===current.length)
  for(const [type,n] of Object.entries({video:40,image:24,audio:8}))assert(current.filter(x=>x.type===type).length>=n)
  const diff=compare(previous,current)
  const raw=read('prices.js')
  assert(raw.startsWith(prefix)&&raw.length<2000000)
  const db=JSON.parse(raw.slice(prefix.length).trim().replace(/;$/,''))
  const old=structuredClone(db)
  apply(db,json('monitor/verified.json'),today)
  if(!equal(db,old)){
    const [date,num]=db.release.split('.')
    assert(day(date)&&date<=today&&/^\d{1,4}$/.test(num))
    db.release=today+'.'+(date===today?Number(num)+1:1)
    assert(db.release.split('.')[1].length<=4)
    assert(equal(old.models.map(x=>x.uid),db.models.map(x=>x.uid)))
    assert(equal(old.plans.map(x=>x.uid),db.plans.map(x=>x.uid)))
    fs.writeFileSync('prices.js',prefix+JSON.stringify(db,null,2)+';\n')
  }
  const history=fs.existsSync('monitor/review.json')?json('monitor/review.json'):[]
  const changes=[...diff]
  for(const e of db.events.filter(x=>!x.off)){
    const state=today>e.to?'到期':today>=e.from?'生效':'未开始'
    if(state!=='未开始'&&!history.some(x=>x.event===e.uid&&x.state===state&&x.to===e.to))
      changes.push({event:e.uid,name:e.n,state,to:e.to})
  }
  if(changes.length)save('monitor/review.json',[...history,...changes.map(x=>({date:today,...x}))])
  if(diff.length)save('monitor/catalog.json',current)
  const summary=['## 帧贵巡检 '+today,'匿名读取 '+current.length+' 项模型，变更 '+changes.length+' 项。报价版本 '+db.release+'。','仅依据已核实记录更新报价，目录变化单独复核。',...changes.map(x=>'- '+JSON.stringify(x).replace(/[^a-zA-Z0-9\u4e00-\u9fff .,，。-]/g,' '))].join('\n')
  console.log(summary)
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary+'\n')
  if(changes.length)console.log('::warning::模型或活动发生变化，请查看 monitor/review.json')
  if(db.release!==old.release||diff.length||today.endsWith('-01')||!fs.existsSync('monitor/health.json')) save('monitor/health.json',{month:today.slice(0,7),models:current.length,release:db.release})
}
if(process.argv[1]===fileURLToPath(import.meta.url))main()
