import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compare,apply} from './check.mjs'
import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('monitor/catalog.json'))
test('识别新增、消失、参数及优惠变化',()=>{
  const [a,b,c]=data
  assert.deepEqual(compare(data,data),[])
  assert.deepEqual(compare([a,b],[{...b,spec:'0'.repeat(64),labels:['首发特惠']},c]).map(x=>x.fields),[['labels','spec'],['新增'],['目录未列出，待复查']])
  assert.throws(()=>compare([],[{...a,name:'<script>'}]))
})
test('已复核报价只应用一次，旧值冲突时停止',()=>{
  const db={models:[{uid:'m0',p:100}],plans:[],log:[]}
  const update={source:'https://www.libtv.com/',section:'测试',date:'2027-01-01',note:'2027-01-01 单元测试',changes:[{uid:'m0',field:'p',from:100,to:90}]}
  for(let i=0;i<2;i++)apply(db,[update],update.date)
  assert.equal(db.models[0].p,90)
  assert.equal(db.log.length,1)
  assert.throws(()=>apply(db,[{...update,note:update.note+'2'}],update.date))
})
