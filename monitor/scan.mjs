import {mkdtempSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const home=mkdtempSync(join(tmpdir(),'retake-'))
function cli(...args){
  for(let i=0;i<3;i++){
    try{
      const result=execFileSync('libtv',args,{cwd:home,env:{PATH:process.env.PATH,HOME:home,LANG:'en_US.UTF-8'},timeout:18000,encoding:'utf8',stdio:['ignore','pipe','pipe']})
      return JSON.parse(result)
    }catch(e){
      if(i===2) throw Error('CLI 读取失败 '+args[0]+' '+String(e.stderr||'').slice(0,150))
    }
  }
}
assert.equal(cli('status').auth.loggedIn,false)
const entries=[]
for(const [type,min] of [['video',40],['image',24],['audio',8]]){
  const {matches}=cli('model','search','-t',type)
  console.log(type,matches.length)
  assert(matches.length>=min && matches.length<500,'目录不完整，拒绝发布')
  for(const row of matches){
    const id=row.modelKey.trim()
    assert(id && !id.startsWith('-'))
    entries.push({type,id,name:row.modelName.trim(),vip:row.vip??null,labels:row.labels||[],rule:row.pricingRule||'',restricted:!!row.requiresWhitelistPermission})
  }
}
assert.equal(new Set(entries.map(x=>x.id)).size,entries.length)
for(const item of entries){
  const {schema}=cli('model',item.id)
  assert(schema?.properties && typeof schema.properties==='object','模型缺少规格')
  const props=schema.properties
  item.sizes=(props.resolution?.enum||[]).map(x=>String(x.value??x))
  item.spec=createHash('sha256').update(JSON.stringify([props,schema.rules,schema.config?.generateTypes])).digest('hex')
}
entries.sort((a,b)=>a.id<b.id?-1:1)
writeFileSync('snapshot.json',JSON.stringify(entries,null,2)+'\n')
console.log('完整规格',entries.length)
