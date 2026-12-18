'use strict';
const appRelease=8;
const seed=null;
const $=s=>document.querySelector(s), main=$('main'), sheet=$('dialog'), aside=$('aside');
const icons={
 trend:'M3 17l6-6 4 4 8-10M15 5h6v6',
 home:'M4 7v10M1.5 10v4M7 5v14M17 5v14M20 7v10M22.5 10v4M7 12h10',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4M17 3v4M3 10h18M8 14h1m3 0h1m3 0h.1M8 17h1m3 0h1',
 plan:'M10 6h11M10 12h11M10 18h11M3 5l1.5 1.5L7 4M3 11l1.5 1.5L7 10M3 17l1.5 1.5L7 16',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h5M12 7v5l3 2',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l3.5 2',
 timer:'M12 6a8 8 0 1 0 .01 0M10 2h4M12 2v4M19 8l1.5-2M12 14l3-4',
 play:'M7 4l12 8-12 8z', pause:'M7 5v14M17 5v14',right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',
 close:'M6 6l12 12M18 6L6 18',check:'M4 12l5 5 11-11',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 up:'M6 14l6-6 6 6',down:'M6 10l6 6 6-6',more:'M5 12h.1M12 12h.1M19 12h.1',
 hill:'M2 19l6-10 3 5 5-9 7 14H2',repeat:'M4 11V8a2 2 0 0 1 2-2h14l-3-3M20 13v3a2 2 0 0 1-2 2H4l3 3',
 download:'M4 16v4h16v-4M12 3v12M7 10l5 5 5-5',upload:'M4 16v4h16v-4M12 15V3M7 8l5-5 5 5',edit:'M4 16L16 4l4 4L8 20H4zM13 7l4 4',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
};
function I(k,s=20){return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${k==='more'?3.5:k==='pause'?3:1.85}" fill="${k==='play'?'currentColor':'none'}" d="${icons[k]}"/></svg>`}
function esc(x){return String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
const pad=n=>String(n).padStart(2,'0'), dateKey=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const today=()=>dateKey(new Date()),dt=k=>new Date(k+'T12:00:00'),add=(k,n)=>{let d=dt(k);d.setDate(d.getDate()+n);return dateKey(d)};
const month=(k,n=0)=>{let d=dt(k);return dateKey(new Date(d.getFullYear(),d.getMonth()+n,1,12))};
const wd=k=>(dt(k).getDay()+6)%7, week='一二三四五六日',md=k=>`${dt(k).getMonth()+1}月${dt(k).getDate()}日`;
const names=['胸、肩、三头','背、二头','腿部','爬坡'], short=['胸','背','腿','休'],phase=p=>p===3?'休息日':'训练日 '+(p+1);
const key='xunlian.v1.'+location.pathname.replace(/index\.html$/,'');
let currentCover='',coverList=[],coverIndex=0,coverUrls=[];
const prefKey=key+'.gallery.v1';
const galleryNames=['健身房','户外球场','室内球馆'];
function validCover(data){
 return typeof data==='string'&&data.length<18000000&&/^data:image\/(?:png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/)/.test(data)&&
  data.split(',')[1].length%4===0&&!/[^a-zA-Z0-9+/=]/.test(data.split(',')[1])
}
function photoUrl(data){
 const raw=atob(data.split(',')[1]),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return URL.createObjectURL(new Blob([bytes],{type:data.slice(5,data.indexOf(';'))}))
}
function selectCover(i,remember=false){
 if(!coverList[i])return;
 coverIndex=i;currentCover=coverList[i];
 document.documentElement.style.setProperty('--photo','url("'+coverUrls[i]+'")');
 document.documentElement.dataset.cover=String(i);
 if(remember)try{localStorage.setItem(prefKey,String(i))}catch{toast('本次可见，无法保存偏好')}
 for(const b of document.querySelectorAll('[data-a^="chooseCover:"]'))b.setAttribute('aria-pressed',String(b.dataset.a==='chooseCover:'+i));
 for(const b of document.querySelectorAll('.galleryNext'))b.setAttribute('aria-label',galleryLabel())
}
function galleryLabel(){return '当前封面为'+galleryNames[coverIndex]+'，轻点切换至'+galleryNames[(coverIndex+1)%3]}
function galleryButton(){
 return '<button class="galleryNext" data-a="nextCover" aria-label="'+galleryLabel()+'"><span><i></i><i></i><i></i></span></button>'
}
function installCovers(x,initial=false){
 const list=[x.cover,...(x.courtCovers||[])];
 if(!list.every(validCover))return;
 let idx=x.coverIndex;
 if(initial)try{const val=localStorage.getItem(prefKey);if(['0','1','2'].includes(val))idx=+val}catch{}
 const old=coverUrls;
 coverUrls=list.map(photoUrl);coverList=list;
 document.documentElement.classList.toggle('hasGallery',list.length===3);
 selectCover(Number.isInteger(idx)&&list[idx]?idx:0,!initial);
 old.forEach(url=>URL.revokeObjectURL(url));
 if($('#galleryPanel'))$('#galleryPanel').innerHTML=choosePanel()
}
function coverPack(){
 return {cover:coverList[0],courtCovers:coverList.length===3?coverList.slice(1):undefined,coverIndex}
}
function choosePanel(){
 if(coverList.length!==3)return '<p>首页封面</p><div class="muted" id="galleryStatus">正在读取本机封面…</div>';
 return `<p>首页封面</p><div class="covers">${coverUrls.map((src,i)=>`<button data-a="chooseCover:${i}" aria-pressed="${i===coverIndex}"><img alt="" src="${src}"><span>${galleryNames[i]}</span>${I('check',14)}</button>`).join('')}</div>`
}
// The public site only holds ciphertext. Derive its key locally from the original private portrait.
async function upgradeGallery(x){
 if(x.courtCovers)return x;
 const cover=x.altCover||x.cover;
 if(!validCover(cover))throw Error('Missing portrait');
 const base={cover,coverIndex:0};
 try{
  if(seed&&cover===coverList[0]&&coverList.length===3)return {...coverPack(),coverIndex:0};
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('xunlian/courts/v1/'+cover));
  const k=await crypto.subtle.importKey('raw',digest,'AES-GCM',false,['decrypt']);
  const res=await fetch('./courts-v1.bin');
  if(!res.ok)throw Error('Missing gallery');
  const bytes=new Uint8Array(await res.arrayBuffer());
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12)},k,bytes.subarray(12));
  const photos=JSON.parse(new TextDecoder().decode(raw));
  if(photos.length===2&&photos.every(validCover))base.courtCovers=photos
 }catch{
  // Older personal photos can still be used without the matching court expansion.
 }
 return base
}

function coverStore(data){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(key+'.personal',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('images');
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const db=request.result;
   const tx=db.transaction('images',data?'readwrite':'readonly');
   const store=tx.objectStore('images');
   const result=data?store.put(data,'cover'):store.get('cover');
   tx.oncomplete=()=>{db.close();resolve(result.result)};
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
let galleryGeneration=0;
async function saveCover(data,initial=false){
 const gen=++galleryGeneration;
 const next=await upgradeGallery(data);
 if(gen!==galleryGeneration)return false;
 installCovers(next,initial);
 if(initial&&data.courtCovers)return true;
 try{await coverStore(coverPack());return true}catch{return false}
}
const galleryReady=(async()=>{
 if(seed?.cover){
  installCovers(seed,true);
  delete seed.cover;delete seed.courtCovers;delete seed.coverIndex;
  return
 }
 const data=await coverStore();
 if(data&&!galleryGeneration)await saveCover(typeof data==='string'?{cover:data}:data,true)
})().catch(()=>{});

let state, storageError=false;
try{state=JSON.parse(localStorage.getItem(key))||seed}catch(e){storageError=true;state=seed}
function migrate(data){
 if(!data)return data;
 if(!data.owner&&seed?.owner)data.owner=seed.owner;
 if(data.timer?.kind==='climb')data.timer=null;
 for(const [date,l] of Object.entries(data.logs))if(l.p===3&&!l.done)delete data.logs[date];
 return data
}
migrate(state);
function firstName(){return esc((state.owner||'').slice(-2))}
function greeting(){
 const hr=new Date().getHours();
 const time=hr<6?'你好':hr<11?'早上好':hr<14?'中午好':hr<18?'下午好':'晚上好';
 return time+(firstName()?'，'+firstName():'')
}
let day=today(),lastDate=day,tab='home',plan=0,expanded='',cal=month(day),chosen=day,offline=false,sound;
const calc=d=>((Date.parse(d)-Date.parse(state.anchor))/86400000%4+4)%4;
const phaseAt=d=>state.logs[d]?.p??calc(d), count=l=>l?.items?.reduce((n,a)=>n+a.sets.filter(s=>s.done).length,0)||0;
const finished=l=>l&&(l.p===3?l.done:l.items.length&&count(l)===4*l.items.length);
const total=(a,w=a.w)=>a.bar==null||w==null?'':Math.round((2*w+a.bar)*100)/100;
const weight=w=>w==null?'自重':w+' kg';
const formula=a=>a.bar==null?'仅标记重量':'2 × 标记重量'+(a.bar?' + '+a.bar:'');
const btn=(a,t,cl='',title='')=>`<button class="${cl}" data-a="${a}" ${title?'aria-label="'+esc(title)+'"':''}>${t}</button>`;
const round=(a,i,t)=>btn(a,I(i),'round',t);
function toast(msg){(sheet.open?sheet:document.body).append($('#toast'));$('#toast').textContent=msg;$('#toast').className='on';clearTimeout(toast.id);toast.id=setTimeout(()=>$('#toast').className='',2700)}
function save(){
 try{if(storageError)throw Error();localStorage.setItem(key,JSON.stringify(state));return true}
 catch{toast('未能保存，请立即导出备份');return false}
}
function modal(title,inside){
 document.body.append($('#toast'));sheet.onclick=null;sheet.innerHTML=`<div class="between"><h2>${title}</h2>${round('close','close','关闭')}</div>${inside}`;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
function ask(title,msg,yes,cb){modal(title,`<p>${msg}</p>${btn('confirm',yes,'primary full')}`);sheet.querySelector('[data-a=confirm]').onclick=()=>{sheet.close();cb()}}
function head(title,sub='',end=''){
 return `<div class="heading between"><div><h1>${title}</h1>${sub?`<div class="sub">${sub}</div>`:''}</div><div class="row">${end}${round('settings','settings','设置')}</div></div>`
}
function nav(){
 if(!state){$('header').innerHTML="";return}
 $('header').innerHTML=`<div class="bar"><b class="brand"><svg width="34" height="25" viewBox="0 0 68 44"><path d="M1 42 24 1 35 21 29 32 24 23 13 42ZM21 42 44 1 67 42H54L44 23 33 42Z"/></svg>循练</b><nav>${['home','cal','plan','history'].map((a,i)=>btn('tab:'+a,I(a,23)+['训练','日历','计划','记录'][i],a===tab?'active':'')).join('')}</nav><span class="brand small">${I('repeat',17)}练三休一</span></div>`;
}
function weekStrip(){
 let start=add(day,-wd(day));
 return `<div class="week">${[...week].map((w,i)=>{
  let d=add(start,i);
  return btn('day:'+d,`<span>${w}</span><b>${dt(d).getDate()}</b><small>${finished(state.logs[d])?I('check',14):short[phaseAt(d)]}</small>`,(day===d?'selected ':'')+(d===today()?'today':''),md(d)+names[phaseAt(d)])
 }).join('')}</div>`
}
function line(d,history=false){
 const p=phaseAt(d),l=state.logs[d],sub=history?(p===3?(l.done?'已完成':'进行中'):count(l)+' 组已完成'):phase(p);
 return btn('day:'+d,`<span class="stamp"><small>${d===add(today(),1)?'明天':month(d)!==month(day)&&!history?(dt(d).getMonth()+1)+'月':'周'+week[wd(d)]}</small><strong>${dt(d).getDate()}</strong></span><span class="grow"><b>${names[p]}</b><small>${sub}${history?' · '+d:p===3?' · 40 分钟':''}</small></span>${finished(l)?I('check',17):''}${I('right',16)}`,'line')
}
function upcoming(){
 return `<section class="future"><div class="between"><h2>接下来</h2>${btn('tab:cal','查看日历'+I('right',13),'link')}</div><div class="box">${[1,2,3,4].map(n=>line(add(day,n))).join('')}</div></section>`
}
function home(){
 const p=phaseAt(day),l=state.logs[day],future=day>today();
 let rest=p===3, items=l?.items||state.plans[p];
 let hero=rest?`<div class="hero">${galleryButton()}<span class="kicker">${I('hill',19)} 休息日</span><h2>爬坡</h2><div class="duration">目标 40 分钟</div>
 <div class="actions">${future?'':btn(l?.done?'undoClimb':'finishClimb',I('check',18)+(l?.done?'已打卡':'完成打卡'),'white')}</div></div>`:
 ` <section class="hero lift">${galleryButton()}<span class="kicker">${I('home',19)} ${phase(p)}</span>
 <h2>${names[p]}</h2>
 <div class="duration">${items.length} 个动作 · ${finished(l)?'已完成':count(l)+' / '+items.length*4+' 组'}</div>
 <div class="track"><div style="width:${100*count(l)/(items.length*4||1)}%"></div></div>
 <div class="actions">${btn('toPlan:'+p,I('edit',16)+'编辑计划','white')}</div></section>

 <div class="box exercises">${items.map((a,i)=>exercise(a,i,false,future)).join('')||'<p>暂无动作</p>'}</div>${btn('new:'+p,I('plus',18)+'添加动作','secondary full')}`;
 return head(day===today()?greeting():(future?'接下来的训练':'这一天的训练'),md(day)+'　星期'+week[wd(day)],day===today()?'':btn('day:'+today(),'今天','secondary'))+
 `<div class="layout"><div>${weekStrip()}${hero}</div>${upcoming()}</div>`
}
function monthGrid(){
 let start=add(cal,-wd(cal)),n=Math.round((Date.parse(month(cal,1))-Date.parse(start))/86400000);
 return `<div class="box month"><div class="between">${round('prev','left','上个月')}<b>${cal.slice(0,4)} 年 ${+cal.slice(5,7)} 月</b>${round('next','right','下个月')}</div>
 <div class="grid">${[...week].map(w=>'<small>'+w+'</small>').join('')}${Array.from({length:Math.ceil(n/7)*7},(_,i)=>{
 const d=add(start,i);return btn('select:'+d,`<b>${dt(d).getDate()}</b><small>${short[phaseAt(d)]}${finished(state.logs[d])?' ✓':''}</small>`,[d===chosen?'selected':'',d===today()?'today':'',month(d)===cal?'':'dim'].join(' '),md(d)+names[phaseAt(d)])
 }).join('')}</div></div>
`
}
function calendar(){
 return head('你的日历','练三休一 · 胸 / 背 / 腿 / 休',btn('select:'+today(),'今天','secondary'))+
 `<div class="layout">${monthGrid()}<div><div class="box detail"><small>${md(chosen)} · ${phase(phaseAt(chosen))}</small><h2>${names[phaseAt(chosen)]}</h2>${phaseAt(chosen)===3?'<p>目标 40 分钟</p>':(state.logs[chosen]?.items||state.plans[phaseAt(chosen)]).map(a=>`<div class="between"><span>${esc(a.name)}</span><span>${weight(a.w)}</span></div>`).join('')}${btn('day:'+chosen,'查看训练'+I('right',16),'primary full')}</div>${btn('align:'+chosen,I('repeat',18)+'校准训练周期','secondary full')}</div></div>`
}
function plans(){
 return head('你的计划','每个动作 4 组 · 重量单位 kg')+`<div class="single"><div class="seg">${[0,1,2,3].map(i=>btn('plan:'+i,phase(i),i===plan?'active':'')).join('')}</div><h2>${names[plan]}</h2>${plan===3?'<div class="hero"><span class="kicker">休息日</span><h2>爬坡</h2><div class="duration">目标 40 分钟</div></div>':`<div class="box exercises">${state.plans[plan].map((a,i)=>exercise(a,i,true)).join('')||'<p>尚无动作</p>'}</div>${btn('new:'+plan,I('plus',18)+'添加动作','primary full')}<p>点击动作可编辑名称、计算公式和间歇，或调整动作顺序。修改计划会同步到今天未完成的组。</p>`}</div>`
}
let trendId='',trendDate=null,metric='',slot=-1,span=12;
function catalog(){
 const all=new Map(state.plans.flat().map(a=>[a.id,a]));
 for(const l of Object.values(state.logs))for(const a of l.items||[])if(!all.has(a.id)&&a.sets.some(s=>s.done))all.set(a.id,a)
 return all
}
function workouts(id){
 const rows=[];
 for(const date of Object.keys(state.logs).sort()){
  const item=state.logs[date].items?.find(a=>a.id===id)
  if(item?.sets.some(s=>s.done))rows.push({date,item})
 }
 return rows
}
function points(rows,mode,index){
 const values=[];
 for(const {date,item} of rows){
  const numbers=item.sets.filter((s,i)=>s.done&&(index===-1||i===index))
   .map(s=>mode==='w'?s.w:mode==='total'?total(s):s.reps).filter(Number.isFinite);
  if(!numbers.length)continue;
  const avg=numbers.reduce((a,b)=>a+b,0)/numbers.length;
  values.push({date,item,value:Math.round(avg*100)/100})
 }
 return values
}
function graph(series,current,unit){
 const nums=series.map(p=>p.value),min=Math.min(...nums),max=Math.max(...nums);
 let step=[.25,.5,1,2,2.5,5,10,20,25,50,100,200,500,1000,2000,5000,10000].find(s=>s>=(max-min)/3&&(unit!=='次'||s>=1));
 let low=Math.max(0,Math.floor((min+max)/2/step)*step-step*2);
 if(low>min)low=Math.floor(min/step)*step;
 if(low+4*step<max)low=Math.ceil(max/step)*step-4*step;
 const n=series.length,x=i=>n===1?50:i/(n-1)*100,y=v=>100-25*(v-low)/step;
 const xy=series.map((p,i)=>x(i)+','+y(p.value)).join(' ');
 const i=series.findIndex(p=>p.date===current.date);
 const ticks=[0,1,2,3,4].map(k=>`<span class="tickline" style="top:${100-k*25}%"><span>${low+step*k}</span></span>`).join('');
 let marks=n===1?[0]:n<=4?series.map((_,i)=>i):[0,Math.floor((n-1)/2),n-1];
 return `<div class="chart">${ticks}
 <div class="guide" style="left:${x(i)}%"></div>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="shade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".18"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
 ${n>1?`<polygon points="0,100 ${xy} 100,100" fill="url(#shade)"/><polyline points="${xy}" fill="none" vector-effect="non-scaling-stroke" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`:''}</svg>
 ${series.map((p,k)=>`<button style="left:${x(k)}%;top:${y(p.value)}%;width:${Math.min(16,100/Math.max(1,n-1))}%" class="dot ${k===i?'picked':''}" data-a="point:${p.date}" aria-label="${p.date}，${p.value} ${unit}"></button>`).join('')}
 ${marks.map(k=>`<small style="left:${x(k)}%">${series[k].date.slice(5).replace('-','/')}</small>`).join('')}</div>`
}
function progress(){
 const all=catalog();
 if(!all.size)return '<p>先在计划中添加动作，再记录你的训练。</p>';
 if(!all.has(trendId)){
  trendId=Object.keys(state.logs).sort().reverse().map(d=>state.logs[d].items?.find(a=>a.sets.some(s=>s.done))?.id).find(Boolean)||all.keys().next().value
 }
 const a=all.get(trendId),rows=workouts(trendId);
 const opts=[['w','标记重量'],['total','总重'],['reps','次数']].filter(([key])=>key==='reps'||(key==='total'?total(a)!=='':a.w!=null)||points(rows,key,-1).length);
 if(!opts.some(([key])=>key===metric))metric=a.w==null?'reps':'w';
 const unit=metric==='reps'?'次':'kg';
 const series=points(rows,metric,slot).slice(-span);
 const curr=series.find(p=>p.date===trendDate)||series.at(-1),idx=series.indexOf(curr);
 const caption=slot===-1?'已完成组的平均'+opts.find(o=>o[0]===metric)[1]:'第 '+(slot+1)+' 组 · '+opts.find(o=>o[0]===metric)[1];
 const diff=idx>0?Math.round((curr.value-series[idx-1].value)*100)/100:null;
 const hint=diff===null?'':diff===0?'与上次持平':'较上次 '+(diff>0?'+':'')+diff+' '+unit;
 return `<div class="between selectrow"><select id="movement" aria-label="选择动作">${Array.from(all.values()).map(o=>`<option value="${o.id}" ${o.id===a.id?'selected':''}>${esc(o.name)}</option>`).join('')}</select>
 <select id="window" aria-label="显示范围">${[6,12,24,0].map(n=>`<option value="${n}" ${span===n?'selected':''}>${n?'近 '+n+' 次':'全部'}</option>`).join('')}</select></div>
 ${opts.length>1?`<div class="seg">${opts.map(([key,name])=>btn('metric:'+key,name,key===metric?'active':'')).join('')}</div>`:''}
 <div class="slots">${['平均','第 1 组','第 2 组','第 3 组','第 4 组'].map((label,k)=>btn('slot:'+(k-1),label,k-1===slot?'chosen':'')).join('')}</div>
 ${curr?`<div class="between reading"><div><small>${caption}</small><strong>${curr.value}</strong> <span>${unit}</span></div><div><small>${curr.date.replaceAll('-','.')}</small><b>${hint}</b></div></div>
 ${graph(series,curr,unit)}
 <div class="between pointhead"><b>${md(curr.date)} · 训练明细</b>${btn('day:'+curr.date,'查看当天'+I('right',14),'link')}</div>
 <div class="breakdown">${curr.item.sets.map((s,j)=>`<div><small>第 ${j+1} 组</small><b>${s.done?weight(s.w):'—'}</b><small>${s.done&&s.reps!=null?s.reps+' 次':'—'}</small></div>`).join('')}</div>
 ${series.length===1?'<p>已有一个数据点。再记录一次，就能看到变化。</p>':''}`:
 `<div class="nodata">${I('trend',34)}<h3>${rows.length?'还没有这项数据':'从第一组开始'}</h3>
 <p>${metric==='reps'?'填好次数并勾选完成后，就能在这里对比。':rows.length?'切换组别或指标，看看已有的记录。':'当前计划为 '+weight(a.w)+'。完成一组后，这里就会出现第一个数据点。'}</p></div>`}`
}
function openTrend(id){
 trendId=id;metric='';slot=-1;trendDate=null;
 modal('你的进步','<div id="quickTrend" class="trend"></div>');
 refreshTrend()
}
function refreshTrend(){
 const el=$('#quickTrend')||$('#trend');
 if(el)el.innerHTML=progress()
}
document.addEventListener('change',e=>{
 if(e.target.id==='movement'){
  trendId=e.target.value;metric='';slot=-1;trendDate=null;refreshTrend()
 }else if(e.target.id==='window'){
  span=+e.target.value;trendDate=null;refreshTrend()
 }
})
function history(){
 const keys=Object.keys(state.logs).sort().reverse();
 return head('你的进步','已完成 '+keys.filter(d=>finished(state.logs[d])).length+' 天 · 累计 '+keys.reduce((s,d)=>s+count(state.logs[d]),0)+' 组')+
 `<div class="layout"><div class="box trend" id="trend">${progress()}</div><div class="journal"><h2>训练足迹</h2><div class="box">${keys.map(k=>line(k,true)).join('')||'<div class="empty">'+I('history',36)+'<p>完成第一组训练或爬坡打卡后，记录会出现在这里。</p>'+btn('tab:home','回到今天','primary')+'</div>'}</div>${btn('export',I('download',18)+'导出备份','secondary full')}</div></div>`
}

function exercise(a,i,edit=false,future=false){
 const n=(a.sets||[]).filter(s=>s.done).length,open=expanded===a.id&&!edit,raw=weight(a.w);
 return `<article class="${open?'open':''}"><div class="ex">
 ${btn(edit?'edit:'+a.id:'expand:'+a.id,`<span class="num">${n===4?I('check',18):pad(i+1)}</span><span class="grow"><b>${esc(a.name)}</b><small>${edit||future?'4 组':n+'/4 组'}　${I('timer',14)} ${a.rest} 秒</small></span>`,'name')}
 ${btn('weight:'+a.id,`<b>${raw}</b>${total(a)!==''?'<small>总重 '+total(a)+' kg</small>':''}`,'load','调整'+a.name+'标记重量')}
 ${btn(edit?'edit:'+a.id:'expand:'+a.id,I(edit?'more':open?'up':'down',19),'chev',edit?'编辑':'展开或收起')}</div>
 ${open?sets(a,future):''}</article>`
}
function latest(id,d){
 for(const k of Object.keys(state.logs).filter(k=>k<d).sort().reverse()){
  let prev=state.logs[k].items?.find(a=>a.id===id);
  if(prev?.sets.some(s=>s.done))return prev
 }
}
function blank(a,d){
 let prev=latest(a.id,d);
 return {...a,sets:Array.from({length:4},(_,i)=>({w:a.w,bar:a.bar,reps:prev?.sets[i]?.done?prev.sets[i].reps:null,done:false}))}
}
function sets(a,future){
 let s=a.sets||blank(a,day).sets,prev=latest(a.id,day);
 const inspect=btn('trend:'+a.id,I('trend',17)+'进步曲线','link');
 if(future)return `<div class="sets"><p>${a.w===null?'自重':formula(a)} · 4 组 · 组间休息 ${a.rest} 秒</p>${btn('toPlan:'+phaseAt(day),'调整计划','secondary')+inspect}</div>`;
 return `<div class="sets"><div class="set cols"><span>组</span><span>上次</span><span>标记 kg</span><span>次数</span><span>完成</span></div>
 ${s.map((v,j)=>{
 const old=prev?.sets[j];
 return `<div class="set ${v.done?'done':''}"><b>${j+1}</b><small>${old?.done?(old.w??'自重')+' × '+(old.reps??'–'):'—'}</small>
 ${btn('single:'+a.id+':'+j,(v.w??'自重')+(total(v)!==''?'<small>总 '+total(v)+'</small>':''),'cell','第'+(j+1)+'组标记重量')}
 <input aria-label="第${j+1}组次数" inputmode="numeric" data-id="${a.id}" data-j="${j}" value="${v.reps??''}" placeholder="–" maxlength="3">
 ${btn('check:'+a.id+':'+j,I('check',19),'tick',v.done?'撤销第'+(j+1)+'组':'完成第'+(j+1)+'组')}</div>`}).join('')}
 <div class="between">${inspect}${btn('rest:'+a.id,I('timer',16)+'休息 '+a.rest+' 秒','link')}</div></div>`
}
function render(top=false){
 nav();main.innerHTML=state?({home,cal:calendar,plan:plans,history}[tab]()):
 `<div class="welcome box"><div class="hero"><h1>循练</h1><p>练三休一 · 训练日志</p></div><h2>导入你的训练计划</h2><p>请先从 Safari 分享菜单添加到主屏幕，再通过桌面图标打开，选择「我的计划.json」或已有备份。记录仅保存在当前设备上。</p>${btn('import','选择计划或备份','primary full')}<p id="offline">${offlineText()}</p></div>`;
 if(storageError)main.insertAdjacentHTML('afterbegin','<p>本机存储无法读取，请先导出备份。</p>');
 drawTimer();if(top)window.scrollTo(0,0);
}
function activeDay(d=day){
 let p=phaseAt(d);
 return state.logs[d]??=(p===3?{p,done:false}:{p,items:state.plans[p].map(a=>blank(a,d))})
}
function current(id){
 return (tab==='plan'?state.plans[plan]:state.logs[day]?.items||state.plans[phaseAt(day)]).find(a=>a.id===id)
}
function mutable(id){return activeDay().items.find(a=>a.id===id)}
function syncPlan(p){
 let l=state.logs[today()];
 if(l?.p!==p||finished(l))return;
 const old=l.items;
 l.items=state.plans[p].map(a=>{
  const e=old.find(v=>v.id===a.id);
  if(!e)return blank(a,today());
  return {...a,sets:e.sets.map(s=>s.done||e.w===a.w&&e.bar===a.bar?s:{...s,w:a.w,bar:a.bar})}
 });
 for(const e of old)if(!l.items.some(x=>x.id===e.id)&&e.sets.some(s=>s.done))l.items.push(e)
}
function commit(msg){save();sheet.close();render();if(msg)toast(msg)}
function weightEdit(id,j){
 const a=current(id),one=j!==undefined,v=one?a.sets?.[j]||a:a;
 let value=v.w;
 const edit=tab==='plan'||day>=today(),p=tab==='plan'?plan:phaseAt(day);
 const target=state.plans[p].find(x=>x.id===id);
 modal(esc(a.name),`<p>${one?'只改第 '+(+j+1)+' 组':edit&&target?'更新计划和今天未完成的组，已完成的组保留原重量。':'仅修改这一天未完成的组。'}</p>
 <div class="seg">${btn('weighted','标记重量（kg）')+btn('body','自重')}</div>
 <div id="picker"><div class="counter">${round('less','minus','减少重量')}<input id="kg" aria-label="标记重量" inputmode="decimal" value="${value??0}">${round('more','plus','增加重量')}</div>
 <div class="steps">${[.5,1,2.5,5].map(n=>btn('step',n+' kg',n===2.5?'active':'')).join('')}</div><p id="computed"></p></div>
 ${btn('apply','保存','primary full')}`);
 let body=value==null,step=2.5,kg=$('#kg');
 function show(){
 $('#picker').hidden=body;$('[data-a=weighted]').classList.toggle('active',!body);$('[data-a=body]').classList.toggle('active',body);
 $('#computed').textContent=v.bar==null?'仅记录标记重量':formula(v)+'　总重 '+total(v,+kg.value||0)+' kg'
 }
 kg.oninput=show;show();
 sheet.onclick=e=>{
 let b=e.target.closest('button');if(!b)return;
 switch(b.dataset.a){
 case 'body':case 'weighted':body=b.dataset.a==='body';break;
 case 'step':step=parseFloat(b.textContent);sheet.querySelectorAll('.steps button').forEach(x=>x.classList.toggle('active',x===b));break;
 case 'more':case 'less':kg.value=Math.max(0,Math.round(((Number(kg.value)||0)+step*(b.dataset.a==='less'?-1:1))*100)/100);break;
 case 'apply':{
 if(!body&&!validKg(kg.value))return toast('请输入 0 至 9999 的数字，最多两位小数');
 let w=body?null:Number(kg.value);
 if(one)mutable(id).sets[j].w=w;
 else{
 if(edit&&target)target.w=w;
 let l=state.logs[edit?today():day],item=l?.items?.find(x=>x.id===id);
 if(item&&(!edit||!finished(l))){item.w=w;item.sets.forEach(s=>{if(!s.done)s.w=w})}
 }
 commit('重量已更新');return
 }
 default:return
 }show()
 }
}
const validKg=x=>/^\d{1,4}(\.\d{1,2})?$/.test(String(x));
function editor(p,id){
 const list=state.plans[p],idx=list.findIndex(a=>a.id===id),a=list[idx]||{name:'',w:null,bar:null,rest:90};
 modal(id?'编辑动作':'添加动作',`<form id="editor">
 <label>动作名称<input name="name" maxlength="36" value="${esc(a.name)}" placeholder="输入动作名称" required></label>
 <div class="pair"><label>标记重量（kg）<input name="weight" inputmode="decimal" value="${a.w??''}" placeholder="留空为自重"></label>
 <label>组间休息（秒）<input name="rest" type="number" min="1" max="3600" value="${a.rest}" required></label></div>
 <label>总重计算<select name="bar">${[null,0,10,20].map(v=>`<option value="${v??''}" ${a.bar===v?'selected':''}>${formula({bar:v})}</option>`).join('')}</select></label>
 ${id?`<div class="between">${btn('remove',I('trash',17)+'删除动作','link')}<div class="row">${idx>0?round('raise','up','上移'):''}${idx<list.length-1?round('lower','down','下移'):''}</div></div>`:''}
 <button type="submit" class="primary full">保存动作</button></form>`);
 let form=$('#editor');
 form.querySelectorAll('button[data-a]').forEach(b=>b.type='button');
 form.onsubmit=e=>{
 e.preventDefault();let f=new FormData(form),name=f.get('name').trim(),weight=f.get('weight').trim();
 if(!name||weight&&!validKg(weight))return toast('请检查名称和标记重量');
 let x={id:id||'u'+Date.now(),name,w:weight===''?null:+weight,bar:f.get('bar')===''?null:+f.get('bar'),rest:+f.get('rest')};
 if(id)list[idx]=x;else list.push(x);
 syncPlan(p);commit('计划已保存')
 };
 sheet.onclick=e=>{
 const action=e.target.closest('button')?.dataset.a;
 if(action==='remove')ask('删除动作？','从计划中移除「'+esc(a.name)+'」，已经记录的组会保留。','确认删除',()=>{list.splice(idx,1);syncPlan(p);commit()});
 if(['raise','lower'].includes(action)){let k=idx+(action==='raise'?-1:1);list.splice(idx,1);list.splice(k,0,a);syncPlan(p);commit('顺序已调整')}
 }
}


function unlock(){
 try{sound??=new (window.AudioContext||window.webkitAudioContext)();sound.resume().catch(()=>{})}catch{}
}
function beep(){
 if(!sound)return;
 try{for(let i=0;i<2;i++){let o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime+i*.2;o.frequency.value=830;g.gain.value=.13;g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(sound.destination);o.start(t);o.stop(t+.16)}}catch{}
}
const remaining=t=>t.end===null?t.left:Math.max(0,t.end-Date.now());
const format=ms=>pad(Math.floor(Math.ceil(ms/1000)/60))+':'+pad(Math.ceil(ms/1000)%60);
function startTimer(seconds,kind,id='',j=''){
 unlock();let t={date:day,kind,id,j,end:Date.now()+seconds*1000};

 state.timer=t;save();drawTimer()
}
function drawTimer(){
 let t=state?.timer;
 document.body.classList.toggle('timing',!!t);
 if(!t){aside.innerHTML='';return}
 aside.innerHTML=`<div class="timer"><div><small>组间休息</small><strong id="time">${format(remaining(t))}</strong></div>${btn('extend','+15 秒','dark')}${btn('pause',I(t.end==null?'play':'pause'),'dark',t.end==null?'继续':'暂停')}${btn('stop','跳过','light')}</div>`
}
function stopTimer(){state.timer=null;save();drawTimer()}
function tick(){
 if(!state)return;
 let t=state.timer;
 if(t){
 let left=remaining(t);if($('#time'))$('#time').textContent=format(left);
 if(left<=0){
 beep();stopTimer();toast('休息结束');
 }
 }
 if(lastDate!==today()&&!sheet.open){
 if(day===lastDate)day=today();
 lastDate=today();render()
 }
}
function align(d){
 modal('校准训练周期',`<p>选择这一天在循环中的位置，日历会自动重排。已有训练记录的日期会保留原安排。</p>
 <label>日期<input type="date" id="anchor" value="${d}"></label>
 <label>当天安排<select id="phase">${names.map((x,i)=>`<option value="${i}" ${i===phaseAt(d)?'selected':''}>${phase(i)} · ${x}</option>`).join('')}</select></label>
 ${btn('alignSave','更新日历','primary full')}`)
}
function settings(){
 modal(state.owner?esc(state.owner)+'的设置':'设置',`<div class="prefs"><div id="galleryPanel">${choosePanel()}</div><p>训练安排</p>
 ${btn('align:'+today(),I('repeat')+'校准训练周期<span class="grow"></span>'+I('right',16),'line')}
 <p>数据与备份</p>
 ${btn('export',I('download')+'导出备份','line')+btn('import',I('upload')+'导入计划或恢复备份','line')}
 <p>个人封面和记录保存在这个设备上，导出的备份也会包含封面。请定期导出到「文件」或 iCloud 云盘，尤其是换机和清理数据前。</p>
 <p>循练 · v${appRelease}</p><div class="between"><b id="offline">${offlineText()}</b>${canUpdate?btn('checkUpdate',updateLabel(),'link'):''}</div><p>在 iPhone 上，请先添加到主屏幕，再从桌面图标打开并导入计划。切到后台或锁屏时提示音可能无法播放，返回后会校准计时。</p></div>`)
 galleryReady.then(showGalleryStatus)
}
function showGalleryStatus(){
 const el=$('#galleryStatus');
 if(el)el.innerHTML='尚未加载三张封面。请联网重试，或导入新版计划并选择「只更新封面，保留训练记录」。'+(currentCover&&canUpdate?btn('retryGallery','重新加载封面','link'):'')
}
const offlineText=()=>location.protocol==='file:'?'单文件版 · 已内置全部资源':offline?'离线资源已就绪':'离线资源尚未确认';
async function backup(){
 await galleryReady;
 const a=document.createElement('a'),data={...state,timer:null,...coverPack()};
 let url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
 a.download='循练-'+today()+'.json';a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function validate(x){
 const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&dateKey(dt(d))===d;
 const w=v=>v===null||typeof v==='number'&&validKg(v);
 const gear=a=>w(a.w)&&[null,0,10,20].includes(a.bar);
 const rows=(l,sets=false)=>Array.isArray(l)&&new Set(l.map(a=>a.id)).size===l.length&&l.every(a=>
 typeof a.id==='string'&&/^[a-z0-9_-]{1,45}$/i.test(a.id)&&typeof a.name==='string'&&a.name.length<=36&&gear(a)&&Number.isInteger(a.rest)&&a.rest>0&&a.rest<=3600&&(!sets||
 Array.isArray(a.sets)&&a.sets.length===4&&a.sets.every(s=>gear(s)&&typeof s.done==='boolean'&&(s.reps===null||Number.isInteger(s.reps)&&s.reps>=0&&s.reps<=999))));
 return (x.owner==null||typeof x.owner==='string'&&x.owner.length<=24)&&x.version===1&&date(x.anchor)&&Array.isArray(x.plans)&&x.plans.length===3&&x.plans.every(l=>rows(l))&&x.logs&&Object.getPrototypeOf(x.logs)===Object.prototype&&x.plans.flat().every(a=>!("sets" in a))&&Object.entries(x.logs).every(([d,l])=>date(d)&&(l.p===3?typeof l.done==='boolean':[0,1,2].includes(l.p)&&rows(l.items,true)))
}
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue) {try{let x=JSON.parse(e.newValue);if(validate(x)){state=migrate(x);if(sheet.open)sheet.close();render()}}catch{}}});
$('#file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';
 try{
 let x=JSON.parse(await f.text());if(!validate(x)||x.cover&&!validCover(x.cover)||x.altCover&&!validCover(x.altCover)||x.courtCovers&&(!validCover(x.cover)||!Array.isArray(x.courtCovers)||x.courtCovers.length!==2||!x.courtCovers.every(validCover)))throw Error();
 ask('导入训练数据？','包含 '+x.plans.flat().length+' 个动作和 '+Object.keys(x.logs).length+' 天记录。'+(state?'将替换当前全部数据，建议先导出原备份。':''),'确认导入',async()=>{
 let prev=state;state=migrate({version:1,owner:x.owner||state?.owner||'',plans:x.plans,anchor:x.anchor,logs:x.logs,timer:null});
 if(!save()){state=prev;return}
 let ok=!x.cover||await saveCover(x);day=today();tab='home';expanded='';render(true);toast(ok?'导入成功':'计划已保存，封面仅本次可见')
 })
 if(state&&x.cover){
 const only=document.createElement('button');only.className='secondary full';only.textContent='只更新封面，保留训练记录';only.dataset.a='coverOnly';only.onclick=async()=>{sheet.close();const ok=await saveCover(x);toast(ok?'封面已更新':'本机未保存，封面仅本次可见')};sheet.append(only)
 }
 }catch{toast('无法读取，请选择循练导出的 JSON 文件')}
}
document.addEventListener('input',e=>{
 let {id,j}=e.target.dataset;if(!id)return;
 let input=e.target;input.value=input.value.replace(/\D/g,'').slice(0,3);
 let s=mutable(id).sets[j];s.reps=input.value===''?null:Number(input.value);save()
});
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-a]');if(!b)return;
 let [a,v,j]=b.dataset.a.split(':');
 switch(a){
 case 'close':sheet.close();return;
 case 'checkUpdate':checkUpdate(true);return;
 case 'retryGallery':{
  b.disabled=true;b.textContent='正在加载…';
  saveCover(coverPack(),true).then(()=>{showGalleryStatus();toast(coverList.length===3?'封面已更新':'封面尚未就绪')}).catch(showGalleryStatus);return
 }
 case 'nextCover':selectCover((coverIndex+1)%3,true);return;
 case 'chooseCover':selectCover(+v,true);return;
 case 'settings':settings();return;
 case 'align':align(v);return;
 case 'alignSave':{
 let d=$('#anchor').value;if(!d||d.length!==10)return toast('请选择日期');
 state.anchor=add(d,-Number($('#phase').value));commit('周期已更新，已记录的日期保持原样');return
 }
 case 'export':backup();return;
 case 'import':$('#file').click();return;
 case 'trend':openTrend(v);return;
 case 'metric':metric=v;trendDate=null;refreshTrend();return;
 case 'slot':slot=Number(v);trendDate=null;refreshTrend();return;
 case 'point':trendDate=v;refreshTrend();return;
 case 'span':span=+v;trendDate=null;refreshTrend();return;
 case 'tab':tab=v;expanded='';if(v==='home')day=today();if(v==='cal'){chosen=day;cal=month(day)}if(v==='plan')plan=phaseAt(day);render(true);return;
 case 'prev':case 'next':cal=month(cal,a==='prev'?-1:1);chosen=cal;break;
 case 'select':chosen=v;cal=month(v);break;
 case 'day':if(sheet.open)sheet.close();day=v;expanded='';tab='home';render(true);return;
 case 'plan':case 'toPlan':tab='plan';plan=+v;render(true);return;
 case 'edit':editor(plan,v);return;
 case 'new':editor(+v);return;
 case 'expand':{
 const offset=b.closest('article').getBoundingClientRect().top;
 expanded=expanded===v?'':v;render();
 if(expanded){
 const row=document.querySelector('article.open'),r=row.getBoundingClientRect();
 const bottom=innerHeight-(innerWidth<=700?90:12)-(state.timer?90:0);
 const top=Math.max(12,Math.min(offset,bottom-r.height));
 if(r.bottom>bottom||r.top<0)window.scrollBy(0,r.top-top)
 }
 return
 }
 case 'weight':case 'single':weightEdit(v,j);return;
 case 'check':{
 trendId=v;trendDate=null;metric='';slot=-1;
 let item=mutable(v),s=item.sets[j],t=state.timer;s.done=!s.done;
 if(s.done&&!item.sets.every(s=>s.done)&&day===today())startTimer(item.rest,'rest',v,j);
 else if(t?.kind==='rest'&&t.date===day&&t.id===v&&(s.done||t.j===j))stopTimer();
 save();break
 }
 case 'rest':startTimer(current(v).rest,'rest',v);return;
 case 'finishClimb':if(day>today())return;activeDay().done=true;save();break;
 case 'undoClimb':ask('撤销这次打卡？','可以随时重新打卡。','撤销打卡',()=>{delete state.logs[day];commit()});return;
 case 'extend':{
 let t=state.timer,ms=15000;if(t.end==null)t.left+=ms;else t.end+=ms;save();drawTimer();return
 }
 case 'pause':{
 let t=state.timer;unlock();
 if(t.end==null)t.end=Date.now()+t.left;else{t.left=remaining(t);t.end=null}save();drawTimer();return
 }
 case 'stop':stopTimer();return;
 default:return
 }
 render()
});
sheet.addEventListener('close',()=>{if($('#toast'))document.body.append($('#toast'))});
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)sheet.close()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
const canUpdate=location.protocol!=='file:'&&'serviceWorker' in navigator;
let newer=false,checking=false,lastCheck=0;
function updateLabel(){return newer?'打开新版':checking?'正在检查…':'检查更新'}
function updateButton(){
 const b=$('[data-a="checkUpdate"]');
 if(b){b.disabled=checking&&!newer;b.textContent=updateLabel()}
}
async function checkUpdate(manual=false){
 if(manual&&newer){location.reload();return}
 if(checking||newer||!manual&&Date.now()-lastCheck<300000)return;
 if(!navigator.onLine){if(manual)toast('请联网后再检查更新');return}
 checking=true;lastCheck=Date.now();updateButton();
 try{
  const reg=await navigator.serviceWorker.getRegistration();
  if(!reg)throw Error();
  await reg.update();
  const worker=reg.installing||reg.waiting;
  if(worker)await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>{worker.removeEventListener('statechange',done);reject(Error())},30000);
   function done(){
    if(!['activated','redundant'].includes(worker.state))return;
    clearTimeout(timeout);worker.removeEventListener('statechange',done);
    worker.state==='activated'?resolve():reject(Error())
   }
   worker.addEventListener('statechange',done);done()
  });
  reg.active?.postMessage('ready');
  if(manual&&!newer&&!worker)toast('当前为 v'+appRelease+'，未检测到新版')
 }catch{if(manual)toast('检查未完成，请稍后重试')}
 finally{checking=false;updateButton()}
}
if(canUpdate){
 const sw=navigator.serviceWorker;
 sw.addEventListener('message',e=>{
  offline=!!e.data?.ready;if($('#offline'))$('#offline').textContent=offlineText();
  if(e.data?.release>appRelease&&!newer){
   newer=true;updateButton();toast('新版已就绪，可在设置中打开')
  }
 });
 sw.addEventListener('controllerchange',()=>sw.controller?.postMessage('ready'));
 const existing=!!sw.controller;
 sw.register('./sw.js',{updateViaCache:'none'}).then(()=>sw.ready).then(r=>{
  r.active.postMessage('ready');if(existing)checkUpdate()
 }).catch(()=>toast('尚未开启离线使用'));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
 window.addEventListener('online',()=>checkUpdate())
}
render();tick();setInterval(tick,300)
