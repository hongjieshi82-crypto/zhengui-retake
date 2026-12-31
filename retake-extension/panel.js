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
  #dock{display:flex;gap:9px;align-items:center;font-weight:650;padding:9px 14px 9px 10px;border-radius:30px;touch-action:none;user-select:none;white-space:nowrap}
  #dock svg{color:#ff6a2b}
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
  <button id="dock" title="帧贵 · 点击查看成本，拖动调整位置" aria-label="打开帧贵成本助手"><svg width="21" height="21" viewBox="0 0 36 36" fill="currentColor"><path fill-rule="evenodd" d="M14 2H27L13 34H0L14 2M15 6L13 11H20L22 6M11 15L9 20H16L18 15M7 24L5 29H12L14 24"/><path d="M29 2H36L22 34H15Z"/></svg><span id="mini">帧贵</span></button>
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
