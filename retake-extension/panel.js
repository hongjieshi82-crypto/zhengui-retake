;(async()=>{
  if(document.querySelector('retake-cost'))return
  const api=chrome.runtime,storage=chrome.storage.local
  const host=document.createElement('retake-cost')
  host.style.cssText='all:initial!important;position:fixed!important;inset:0!important;z-index:2147483600!important;pointer-events:none!important'
  const root=host.attachShadow({mode:'closed'})
  const site='https://libtv-budget.hongjieshi82.chatgpt.site/'
  const groups=['个人月付','个人季付','个人年付','团队月付','团队季付','团队年付','通用充值','专属模型卡']
  root.innerHTML=`<style>
  *{box-sizing:border-box} [hidden]{display:none!important}
  #app{font:14px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:#faf9f4;--hi:#ff8350;--muted:#bdbdb9;--line:#ffffff1c;font-variant-numeric:tabular-nums}
  button,input,select,a{font:inherit;color:inherit;pointer-events:auto}
  button,a{cursor:pointer;border:none;text-decoration:none;background:none;padding:0}
  button:hover,a:hover{color:var(--hi)}:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
  #dock,#card,#tag{position:fixed;box-shadow:0 6px 24px #0004;pointer-events:auto;background:#212121;border:1px solid #ffffff23}
  #dock{display:flex;gap:9px;align-items:center;font-weight:650;padding:6.5px 14px 6.5px 9px;border-radius:30px;touch-action:none;user-select:none;white-space:nowrap}
  #dock img{display:block;width:26px;height:26px;pointer-events:none}
  #tag{border:1px solid #ff89544d;background:#30231e;color:#ffac7e;font-size:12px;line-height:24px;border-radius:7px;padding:0 8px;white-space:nowrap;pointer-events:none}
  #card{width:min(336px,calc(100vw - 20px));max-height:calc(100vh - 24px);overflow:auto;padding:17px 19px;border-radius:19px}
  header,.row,footer{display:flex;align-items:center;justify-content:space-between;gap:9px}
  header{font-size:16px;font-weight:750;letter-spacing:-.3px;margin-bottom:15px}
  header span,#bill strong{color:var(--hi)}
  #close{font-size:21px;width:26px;height:26px;line-height:24px;border-radius:50%;background:#ffffff10}
  #bill{border-radius:12px;background:#141413;padding:15px 16px;position:relative;overflow:hidden;border-right:9px solid #ff672d}
  #amount{font-weight:700;font-size:36px;letter-spacing:-1.3px;line-height:1.2;margin:6px 0;overflow-wrap:anywhere}
  #amount.note{font-size:20px;letter-spacing:0}
  small,#meta,.muted,label{font-size:12px;color:var(--muted);display:block}
  .row{margin:9px 0}.line,footer{border-top:1px dashed #ffffff2e;padding-top:12px;margin-top:14px}
  #edit,#apply{width:100%;border-radius:10px;background:#ff7037;color:#191815;padding:10px 12px;font-weight:650;margin-top:14px}
  #edit.set{background:#ffffff0e;color:#ffac7e;text-align:left}
  #edit:hover,#apply:hover{filter:brightness(1.15)}
  footer a{font-size:13px;padding:3px 0}
  input,select{display:block;width:100%;background:#141414;border:1px solid #ffffff26;border-radius:9px;padding:9px;margin:5px 0 11px;color:white;min-width:0;font-size:14px;color-scheme:dark}
  label{flex:1;min-width:0}
  #back{margin:2px 0 14px}#feedback{color:#ffb68a;margin-top:7px}
  #form p{margin:6px 0 10px}#hint{margin:6px 0;color:#ffc19c}#rate{margin-top:8px}
  </style>
  <div id="app" hidden>
  <div id="tag" hidden></div>
  <button id="dock" title="帧贵 · 点击查看成本，拖动调整位置" aria-label="打开帧贵成本助手"><img src="data:image/png;base64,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" alt="" draggable="false"><span id="mini">帧贵</span></button>
  <section id="card" hidden aria-label="帧贵实时成本助手">
  <header><div>帧贵 RE<span>:</span>TAKE</div><button id="close" aria-label="收起">×</button></header>
  <div id="main">
  <div id="bill"><small id="meta"></small><div id="amount" aria-live="polite"></div><strong id="points"></strong></div>
  <div id="runs"><div class="row">生成 3 次<b id="r3"></b></div><div class="row">生成 5 次<b id="r5"></b></div><div class="row">生成 10 次<b id="r10"></b></div></div>
  <div class="line" id="remaining"><div class="row">当前余额<b id="balance"></b></div><div class="row" id="times">预计还可生成<b id="count"></b></div></div>
  <small id="help"></small>
  <button id="edit"></button><small id="rate"></small>
  <footer><a target="_blank" rel="noopener noreferrer" href="${site}#budget">项目预算 ↗</a><a target="_blank" rel="noopener noreferrer" href="${site}#plans">智能充值推荐 ↗</a></footer>
  </div>
  <form id="form" hidden>
  <button type="button" id="back">‹ 返回</button>
  <label>我的积分从哪里来<select id="group"></select></label>
  <label id="pick">实付金额和总积分<select id="plan"></select></label>
  <small id="hint"></small>
  <div class="row"><label>实付（元）<input required id="cash" type="number" step=".01" min=".01" max="9999999" inputmode="decimal"></label><label>总积分（含赠送）<input required id="credit" type="number" min="1" max="999999999" step="1" inputmode="numeric"></label></div>
  <small id="unit"></small><p class="muted">按积分全部用完折算。请核对订单，专属卡只用于适用模型。只在本机保存。</p>
  <small id="source"></small><button id="apply">保存并使用</button><small id="feedback" role="status"></small>
  </form></section></div>`
  const $=id=>root.getElementById(id)
  const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
  const show=(id,v)=>$(id).hidden=!v
  const dock=$('dock'),card=$('card'),tag=$('tag')
  const valid=p=>p&&Number.isFinite(p.paid)&&p.paid>0&&Number.isInteger(p.credits)&&p.credits>0
  const fmt=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:4})
  const state=await storage.get(['price','side','height'])
  let price=valid(state.price)?state.price:null,side=state.side==='left'?'left':'right',y=state.height??.38
  let current=null,ready=false,seen=0,lastKey='',frame,manual=false,drag=null,moved=false
  let items=[],draft=[],confirmed=null
  for(const [i,n] of ['手填实际购买记录',...groups].entries())$('group').add(new Option(n,i-1))
  const preview=()=>{
    let rate=+$('cash').value/+$('credit').value
    text('unit',rate>0&&isFinite(rate)?'每积分约 ¥'+Number(rate.toFixed(7)):'请填写实付金额和到账积分')
  }
  function fill(item){
    $('cash').value=item?.paid??'';$('credit').value=item?.credits??''
    text('hint',item?.note||'');preview()
  }
  function choices(){
    let g=+$('group').value
    show('pick',g>=0);draft=items.filter(i=>i.group===g)
    $('plan').replaceChildren(new Option('请选择实际购买的档位',''))
    for(const [i,v] of draft.entries())$('plan').add(new Option(v.name+' · ¥'+v.paid+' / '+fmt(v.credits)+' 分',i))
    fill(null)
  }
  $('group').onchange=choices
  $('plan').onchange=()=>fill(draft[$('plan').value])
  for(const id of ['cash','credit'])$(id).oninput=()=>{
    $('group').value='-1';show('pick',false);text('hint','');preview()
  }
  async function edit(){
    show('main',false);show('form',true);$('group').value='-1';choices();fill(price)
    text('feedback','');text('source','正在读取套餐…')
    const offer=data=>{
      if(!data)return
      items=Retake.options(data.plans)
      text('source','帧贵套餐表 · '+data.release)
      if(+$('group').value>=0&&!draft.length)choices()
    }
    const local=await storage.get(['latest','bundled'])
    offer(local.latest||local.bundled)
    let data=await api.sendMessage('catalog').catch(()=>null)
    if(!data){if(!items.length)text('source','套餐暂不可用，请手填');return}
    if(!draft.length||!$('plan').value)offer(data)
  }
  function main(){show('main',true);show('form',false);draw()}
  $('edit').onclick=edit;$('back').onclick=main
  $('form').onsubmit=async e=>{
    e.preventDefault()
    let group=+$('group').value,picked=group<0?null:draft[$('plan').value]
    let next={paid:+$('cash').value,credits:+$('credit').value,group,name:picked?groups[group]+' · '+picked.name:'手填实付',limit:picked?.name||''}
    if(!valid(next)||group>=0&&!picked){text('feedback','请选择套餐或改用手填');return}
    try{await storage.set({price:next})}catch{text('feedback','未能保存，请刷新画布');return}
    price=next;confirmed=null;main()
  }
  storage.onChanged.addListener(c=>{if(c.price){price=valid(c.price.newValue)?c.price.newValue:null;confirmed=null;draw()}})
  function draw(){
    const q=current,pts=ready?q?.points:null,known=pts!=null,restricted=price?.group===7
    const usable=known&&price&&(!restricted||confirmed===lastKey)
    const cost=n=>Retake.money(pts*price.paid/price.credits,n)
    const amount=!q?'请选择一个生成节点':!known?'等待官方报价':!price?'请设置积分成本':!usable?'确认专属卡适用后估算':cost(1)
    const button=!price?'设置单价':usable?'≈ '+amount:known?'确认专属卡':'计价中…'
    text('mini',q?button:price?'帧贵':'设置单价');text('tag',button)
    text('amount',amount);$('amount').classList.toggle('note',!usable||amount.length>10)
    text('points',known?fmt(pts)+' 积分 / 本次':'')
    text('meta',q?[q.model,q.mode,q.desc].filter(Boolean).join(' · '):'LibTV 成本助手')
    show('runs',usable);for(const n of [3,5,10])text('r'+n,usable?cost(n):'')
    show('remaining',q?.balance!=null&&!restricted)
    if(q?.balance!=null){text('balance',fmt(q.balance)+' 分');show('times',known&&pts>0);text('count',pts>0?fmt(Math.floor(q.balance/pts))+' 次':'')}
    text('help',restricted?'仅当模型、时段和卡内余额均适用时确认。':!q?'选中一个视频、图片或音频节点后查看本次报价。':!known?'没有明确积分时暂停换算，避免沿用旧价。':'每次按当前整批报价估算，假定余额均可用。实际扣费以 LibTV 为准。')
    show('confirm',restricted&&known&&!usable)
    text('edit',price?price.name+'  ›':'设置我的充值套餐  →');$('edit').classList.toggle('set',!!price)
    text('rate',price?'¥'+price.paid+' / '+fmt(price.credits)+' 分 · ¥'+Number((price.paid/price.credits).toFixed(7))+' / 分':'')
    layout()
  }
  const confirm=document.createElement('button')
  confirm.id='confirm';confirm.textContent='此规格适用我的专属卡';confirm.style.color='#ffab81'
  confirm.onclick=()=>{confirmed=lastKey;draw()};$('help').after(confirm)
  function layout(){
    if($('app').hidden)return
    if(!drag){
      let box=card.hidden?dock:card
      box.style[side]='16px';box.style[side==='left'?'right':'left']='auto'
      box.style.top=Math.max(10,Math.min(y*innerHeight-(card.hidden?0:95),innerHeight-box.offsetHeight-12))+'px'
    }
    const b=current?.target
    if(!b?.isConnected||!ready||current.points==null){show('tag',false);return}
    const r=b.getBoundingClientRect()
    if(!r.width||r.top<34||r.right>innerWidth||r.left<0||r.bottom>innerHeight){show('tag',false);return}
    const under=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
    if(under&&!b.contains(under)&&!under.contains(b)&&!under.closest('.react-flow__node.selected')){show('tag',false);return}
    show('tag',true)
    tag.style.left=Math.max(4,r.right-tag.offsetWidth)+'px';tag.style.top=r.top-tag.offsetHeight-4+'px'
  }
  function toggle(open){
    show('card',open);show('dock',!open)
    if(open){if(!price)edit();else main()}
    layout()
  }
  $('close').onclick=()=>toggle(false)
  dock.onpointerdown=e=>{if(e.button!==0)return;let r=dock.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,l:r.left,t:r.top};moved=false;dock.setPointerCapture(e.pointerId)}
  dock.onpointermove=e=>{
    if(!drag)return
    let dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)<5&&!moved)return
    moved=true;dock.style.right='auto';dock.style.left=Math.min(innerWidth-dock.offsetWidth,Math.max(0,drag.l+dx))+'px'
    dock.style.top=Math.min(innerHeight-dock.offsetHeight,Math.max(0,drag.t+dy))+'px'
  }
  dock.onlostpointercapture=()=>{
    drag=null;if(moved){side=dock.offsetLeft+dock.offsetWidth/2<innerWidth/2?'left':'right';y=dock.offsetTop/innerHeight;storage.set({side,height:y});layout()}
  }
  dock.onclick=e=>{if(!moved||!e.detail)toggle(true);moved=false}
  root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')toggle(false)})
  for(const name of ['keyup','pointerdown','mousedown','wheel','click','paste'])root.addEventListener(name,e=>e.stopPropagation())
  function scan(){
    if(!api.id){observer.disconnect();clearInterval(timer);host.remove();return}
    const active=location.pathname.startsWith('/canvas')||!!document.querySelector('.react-flow__node.selected')
    show('app',active||manual)
    if(!active&&!manual){current=null;ready=false;confirmed=null;return}
    const q=active?Retake.read():null
    const key=q?JSON.stringify([q.kind,q.model,q.mode,q.desc,q.points]):''
    if(key!==lastKey||q?.node!==current?.node||q?.target!==current?.target){
      ready=false;seen=performance.now();confirmed=null
    }
    current=q;lastKey=key
    if(performance.now()-seen>=300)ready=true
    draw()
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(()=>{frame=null;scan()})
  }
  const observer=new MutationObserver(schedule)
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-busy','aria-selected']})
  const timer=setInterval(scan,450)
  addEventListener('resize',schedule);addEventListener('scroll',schedule,true)
  document.addEventListener('pointermove',e=>{if(e.buttons&&current)schedule()},{passive:true})
  api.onMessage.addListener((m,s,reply)=>{if(m==='toggle'){manual=true;scan();toggle(card.hidden);reply(true)}})
  document.body.append(host)
  new ResizeObserver(layout).observe(card)
  api.sendMessage('catalog').catch(()=>{})
  scan()
})()
