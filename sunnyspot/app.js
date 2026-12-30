{
const $=s=>document.querySelector(s), app=$('#app'), dlg=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const MOOD=['','Rough','Low','Meh','Okay','Good'], ENERGY=['','Empty','Low','Some','Plenty','Buzzing'];
const TAGS=['slept badly','skipped a meal','people','work','noise','hormones','unwell','moved my body','got outside','took meds'];
const FEELS=['overwhelmed','embarrassed','angry','anxious','sad','lonely','bored','guilty','rejected','restless','numb','jealous','disappointed','tired'];
const pad=n=>String(n).padStart(2,'0');
const dayKey=t=>{const d=new Date(t??Date.now());return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const localIn=t=>{const d=new Date(t);return dayKey(t)+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
const when=t=>new Date(t).toLocaleString([],{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const rid=p=>p+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const tick='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* ---------- storage: this device first, then the signed-in person's private space ---------- */
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let owner=load('sunny:last'), key=owner?'sunny:v1:'+owner:'sunny:v1', I=load(key)||{}, col=null, sync='device', canStore=true;
const dirty=new Set(); let flushing=false;
const save=()=>{canStore=store(key,I)};
const get=id=>I[id]&&!I[id].x?I[id]:null;
const put=(id,o)=>{I[id]={...o,id,u:Date.now()};save();dirty.add(id);flush()};
const del=id=>put(id,{x:1});                       // a removed item keeps only its id, so other devices drop it too
const kind=p=>Object.values(I).filter(i=>!i.x&&i.id.startsWith(p+'-'));
async function flush(){
  if(flushing||!col)return; flushing=true;
  while(dirty.size&&col){const id=[...dirty][0];dirty.delete(id);
    let ok=false,code;
    for(let n=0;n<2&&!ok;n++){try{await col.doc(id).set(I[id]);ok=true}catch(e){code=e?.code;if(code!=='unavailable'&&code!=='resource_exhausted')break;await new Promise(r=>setTimeout(r,1200+Math.random()*1500))}}
    if(!ok){dirty.add(id);if(code!=='unavailable'&&code!=='resource_exhausted')col=null;sync='device';break}
  }
  flushing=false;
}
async function connect(){
  try{
    const [db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);
    const uid=db&&user?await user.id():null; if(!uid)return;
    if(owner!==uid){
      const mine=load('sunny:v1:'+uid)||{};
      if(!owner){for(const i of Object.values(I))if(!mine[i.id]||mine[i.id].u<i.u)mine[i.id]=i;try{localStorage.removeItem('sunny:v1')}catch{}}
      I=mine;owner=uid;key='sunny:v1:'+uid;store('sunny:last',uid);save();refresh();
    }
    const c=db.collection('data/users/'+uid); let first=true;
    c.onSnapshot(s=>{
      let ch=false; const seen={};
      for(const d of s.docs){const v=d.data();if(!v||v.id!==d.id)continue;seen[d.id]=v.u;if(!I[d.id]||I[d.id].u<v.u){I[d.id]=structuredClone(v);ch=true}}
      if(ch){save();refresh()}
      if(!s.metadata.fromCache&&first){first=false;col=c;sync='account';for(const i of Object.values(I))if(!(seen[i.id]>=i.u))dirty.add(i.id);flush()}
    },()=>{col=null;sync='device'});
  }catch{}
}

/* ---------- state ---------- */
let S={v:'today',o:null,say:null,draft:load('sunny:draft')||null,range:14,q:'',demo:false};
const prof=()=>get('profile'), P=()=>prof()||{};
const voice=()=>P().voice||'soft', catName=()=>P().cat||CAT;
const order=()=>P().order||[...Object.keys(AREAS),'keep'];
const done=id=>get('lesson-'+id);
const low=()=>!!get('day-'+dayKey());
const pickOne=a=>a[Math.random()*a.length|0];
function line(){ // something the cat hasn't said lately
  const all=SAYS[voice()],old=load('sunny:said')||[],s=pickOne(all.filter(x=>!old.includes(x)&&x!==S.say))||pickOne(all);
  store('sunny:said',[...old,s].slice(-Math.floor(all.length*.7)));return s}
function current(){
  const o=order();
  for(let i=0;i<o.length;i++){const m=MISSIONS[o[i]];if(m.l.every(l=>done(l.id)))continue;
    const prev=i&&MISSIONS[o[i-1]].l.map(l=>done(l.id)?.t||0), t=i?Math.max(...prev):0;
    const started=m.l.some(l=>done(l.id));
    return {id:o[i],m,i,locked:!!i&&!started&&dayKey(t)===dayKey()&&!get('open-'+o[i]),prev:o[i-1]}}
  return null;
}
const focusH=()=>{const h=app.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
function go(top=true){render();if(top){scrollTo(0,0);focusH()}}
function refresh(){ // data arrived from another device: never redraw under someone who is typing or mid-exercise
  if(S.o?.k==='quiz'&&!S.o.redo&&prof())S.o=null;
  if(S.o||dlg.open||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;
  render();
}
let toastT;
function toast(t,undo){clearTimeout(toastT);const el=$('#toast');el.textContent=t;
  if(undo){const b=document.createElement('button');b.className='lnk';b.textContent='Undo';b.onclick=()=>{undo();el.textContent='';render()};el.append(b)}
  toastT=setTimeout(()=>el.textContent='',undo?8000:3500)}

/* ---------- installing and backups ---------- */
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
let deferred=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
const backupFile=()=>new File([JSON.stringify({app:'sunnyspot',v:1,items:I})],'sunny-spot-backup-'+dayKey()+'.json',{type:'application/json'});
const bk=()=>load('sunny:backup')||{}, backedUp=()=>store('sunny:backup',{...bk(),t:Date.now(),s:0});
const unsaved=()=>['check','note','lesson'].flatMap(k=>kind(k)).filter(i=>i.u>(bk().t||0));
// only when there's something to lose: eight or more entries, the oldest over two weeks old
const nudge=()=>{const b=bk(),L=unsaved();return sync==='device'&&canStore&&!b.off&&!(b.s>Date.now())&&L.length>7&&Date.now()-Math.min(...L.map(i=>i.u))>14*864e5};
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b?n:0;
function clean(i){ // a backup is a file from outside: accept only shapes the app itself writes
  if(!i||typeof i!=='object'||!/^(profile|quiz|(lesson|check|note|keep|day|open)-[\w-]{1,60})$/.test(i.id)||!Number.isFinite(i.u))return null;
  if(i.x)return{id:i.id,u:i.u,x:1};
  const o=structuredClone(i),k=i.id.split('-')[0];
  if(k!=='profile'&&k!=='quiz'&&!Number.isFinite(o.t))return null;
  if(k==='check'){o.m=int(o.m,1,5);o.e=int(o.e,1,5);o.n=String(o.n??'');o.tags=Array.isArray(o.tags)?o.tags.map(String):[];if(!o.m&&!o.e)return null}
  if(k==='note'){o.p=String(o.p??'');o.b=String(o.b??'')}
  if(k==='quiz'){const a={};for(const q of QUIZ){const v=o.a?.[q.id];if(q.pick?q.o.some(x=>x[0]===v):Number.isInteger(v)&&v>=0&&v<=3)if(q.id)a[q.id]=v}o.a=a;o.i=int(o.i,0,QUIZ.length-1)}
  if(k==='profile'){const all=[...Object.keys(AREAS),'keep'];if(!Array.isArray(o.order)||o.order.length!==all.length||!all.every(x=>o.order.includes(x)))delete o.order;
    const s={};for(const a in AREAS){const v=o.score?.[a];if(Number.isFinite(v)&&v>=0&&v<=3)s[a]=v}o.score=s;if(!Object.hasOwn(SAYS,o.voice))o.voice='soft'}
  return o;
}
async function restore(file){
  try{
    const d=JSON.parse(await file.text());if(d.app!=='sunnyspot'||!d.items)throw 0;let n=0;const first=!unsaved().length;
    for(const r of Object.values(d.items)){const i=clean(r);if(i&&!(I[i.id]?.u>=i.u)){I[i.id]=i;dirty.add(i.id);n++}}
    if(first)backedUp();save();flush();dlg.close();S.o=null;S.say=null;go();toast(n?'Entries added to this device':'Already up to date');
  }catch{toast('That doesn’t look like a backup from '+APP)}
}

/* ---------- views ---------- */
const btn=(a,t,c='',v='')=>`<button class="${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const back=(t='Back')=>btn('close',t,'lnk');
const faces=(a,sel)=>`<div class="faces" role="group" aria-label="Mood">${[1,2,3,4,5].map(n=>`<button data-a="${a}" data-v="${n}" aria-pressed="${sel===n}">${faceSvg(n)}${MOOD[n]}</button>`).join('')}</div>`;
const chips=(a,list,sel)=>`<div class="chips">${list.map(t=>`<button data-a="${a}" data-v="${esc(t)}" aria-pressed="${sel.includes(t)}">${esc(t)}</button>`).join('')}</div>`;

function scene(title,say,pose){return `<section class="scene"><div class="orb"></div><div class="floor"></div><div class="in"><div class="txt"><h1>${title}</h1><p class="say" id="say">${esc(say)}</p></div><button class="catb" data-a="pet" aria-label="Pet ${esc(catName())} the cat">${catPic(pose)}</button></div></section>`}

const V={
today(){
  if(!prof())return scene('Soft structure for scattered days',`Hi, I’m ${catName()}. I’m a cat. I’m here to help, mostly by sitting.`,'awake')+`<div class="wrap stack">
    <p>Short lessons, quick resets and a place to notice how you’re doing. No streaks, no levels, nothing to fall behind on.</p>
    <p>First, 40 quick taps so I know where to start. It takes about five minutes. Skip anything, stop whenever, your place is kept.</p>
    <div class="row">${btn('quiz',get('quiz')?'Carry on with the quiz':'Start the quiz','btn pri')}${btn('look','Just look around','btn')}</div>
    <p class="sm mut">${APP} is a self-help companion. It can’t diagnose ADHD or replace treatment.</p></div>`;
  const h=new Date().getHours(), hi=h<5?'Still up':h<12?'Morning':h<18?'Afternoon':'Evening', n=P().name;
  const acts=[...kind('check'),...kind('lesson'),...kind('note')].map(i=>i.t||0), last=Math.max(0,...acts);
  const c=current(), lo=low();
  if(!S.say)S.say=lo?pickOne(SAY_LOW[voice()]):last&&Date.now()-last>3*864e5?pickOne(SAY_BACK[voice()]):c?.locked?pickOne(SAY_DONE[voice()]):line();
  let b='';
  if(lo) b=`<h2>One small thing, or nothing</h2><p>You said today’s a low-battery day. Pick one if you like. Closing the app also counts.</p>
    <div class="row">${btn('pick','Just pick for me','btn pri')}</div><div class="grid">${tile('breathe')}${tile('sound')}${tile('sit')}</div>${btn('low','I’ve got a bit more in me','lnk')}`;
  else if(!c) b=`<h2>You’ve been through every mission</h2><p>Nothing left to finish. Revisit anything in Library, or keep using the bits that help.</p><a class="btn" href="#library">Open Library</a>`;
  else if(c.locked) b=`<h2>That’s today’s mission finished</h2><p>Next up is “${c.m.t}”. It opens tomorrow and waits as long as you need.</p>${btn('unlock','Open it now anyway','btn',c.id)}`;
  else{const nx=c.m.l.find(l=>!done(l.id));
    b=`<h2>${c.m.t}</h2><p class="mut">${(P().score?.[c.id]>=1.5)||c.id==='keep'?c.m.why:'Three short lessons. One is plenty.'}</p>
    <div class="next"><h3>${nx.t}</h3><p>About a minute, with one question and one tiny thing to try.</p>${btn('lesson','Start lesson','btn pri',nx.id)}</div>
    <ul class="list">${c.m.l.filter(l=>l!==nx).map(lessonRow).join('')}</ul>`}
  return scene(`${hi}${n?', '+esc(n):''}`,S.say,S.pose=lo?'asleep':h<9||h>20?'sleepy':last&&(dayKey(last)===dayKey()||Date.now()-last>3*864e5)?'smile':'awake')+`<div class="wrap stack">${lo?'':`<div class="row sp pick"><b>Rough moment?</b>${btn('pick','Just pick for me','btn')}</div>`}${b}
    <h2>How’s it going in there?</h2>${faces('quick')}
    ${lo?'':`<div class="row">${btn('low','It’s a low-battery day','btn')}</div>`}
    ${!lo&&nudge()?`<div class="next" id="nudge"><h3>Want to keep a copy?</h3><p>Everything you’ve added lives only on this device. A backup file means a lost phone doesn’t take it too.</p><div class="row">${btn('backup','Save a backup','btn pri')}${btn('bklater','Not now','lnk')}${btn('bkoff','Don’t remind me','lnk')}</div></div>`:''}</div>`;
},
reset(){return `<div class="wrap wide stack"><h1>Reset</h1><p>For when it’s too much, too loud or too stuck. Can’t choose? Tell me one thing and I’ll start something.</p>
  ${btn('pick','Just pick for me','btn pri')}
  <div class="grid">${Object.keys(TOOLS).map(tile).join('')}</div></div>`},
checkin(){
  const all=kind('check').sort((a,b)=>b.t-a.t);
  return `<div class="wrap stack"><h1>Check in</h1>${S.edit?'':'<p>Two taps is a full check-in. Everything else is optional.</p>'}<div id="form">${form()}</div>
  ${S.edit?'':patterns(all)}</div>`},
journal(){
  const d=S.draft||(S.draft={p:pickOne(PROMPTS[2][1]),b:''}), q=S.q.toLowerCase();
  const all=kind('note').sort((a,b)=>b.t-a.t), L=all.filter(n=>(n.p+' '+n.b).toLowerCase().includes(q));
  return `<div class="wrap stack"><h1>Journal</h1>
  <p class="big" style="font-size:24px">${esc(d.p||'Anything at all')}</p>
  ${d.id?'':`<div class="chips">${PROMPTS.map(([t],i)=>`<button data-a="prompt" data-v="${i}">${t}</button>`).join('')}<button data-a="prompt" data-v="x">No prompt</button></div>`}
  <textarea id="jtext" aria-label="Your entry" placeholder="One word is fine.">${esc(d.b)}</textarea>
  <div class="row">${btn('savenote',d.id?'Save changes':'Save entry','btn pri')}${d.id?btn('dropdraft','Cancel','btn'):'<span class="sm mut">Unsaved words stay here until you’re ready.</span>'}</div>
  ${all.length?`<h2>Earlier entries</h2>${all.length>3?`<input id="jsearch" type="search" aria-label="Search entries" placeholder="Search entries" value="${esc(S.q)}">`:''}<div id="notes">${notes(L)}</div>${btn('copyall','Copy all entries','lnk')}`:'<p class="mut">Entries you save appear here, visible only to you.</p>'}</div>`},
library(){
  const keeps=kind('keep').sort((a,b)=>b.t-a.t);
  return `<div class="wrap stack"><h1>Library</h1>
  <h2>Ideas you kept</h2>${keeps.length?`<ul class="list">${keeps.map(k=>{const l=lesson(k.id.slice(5));return l?`<li class="item"><div><h3>${l.x}</h3><p>${l.t}</p></div>${btn('unkeep','Remove','lnk sm',l.id)}</li>`:''}).join('')}</ul>`:'<p class="mut">At the end of a lesson you can keep the thing to try. It’ll wait here.</p>'}
  <h2>Worksheets</h2><div class="grid">${SHEETS.map(s=>`<button class="tile" data-a="sheet" data-v="${s.id}"><h3>${s.t}</h3><p>${s.d}</p></button>`).join('')}</div>
  <h2>Short guides</h2><ul class="list">${(get('quiz')?.a?.dx==='yes'?[...GUIDES].sort((a,b)=>(b.id==='tell')-(a.id==='tell')):GUIDES).map(g=>`<li><button class="item" data-a="guide" data-v="${g.id}"><div><h3>${g.t}</h3></div></button></li>`).join('')}</ul>
  <h2>All missions</h2><p class="mut">Open any lesson, in any order.</p>${order().map(k=>`<details><summary class="item" style="cursor:pointer"><div><h3>${MISSIONS[k].t}</h3><p>${MISSIONS[k].l.filter(l=>done(l.id)).length} of 3 read</p></div></summary><ul class="list">${MISSIONS[k].l.map(lessonRow).join('')}</ul></details>`).join('')}
  <h2>Trusted places to read more</h2><ul class="list">${LINKS.map(([t,d,u])=>`<li class="item"><div><h3><a href="${u}">${t}</a></h3><p>${d}</p></div></li>`).join('')}</ul>
  <h2>Where the facts come from</h2><ul class="list">${FACTS.map(f=>`<li class="item"><div><p>${f.t}</p><p><a href="${f.u}">${f.s}</a></p></div></li>`).join('')}</ul>
  <p class="sm mut">The lessons borrow ideas from CBT. They’re a first draft and haven’t been reviewed by a clinician.</p></div>`}
};
const lesson=id=>Object.values(MISSIONS).flatMap(m=>m.l).find(l=>l.id===id);
const lessonRow=l=>`<li><button class="item" data-a="lesson" data-v="${l.id}"><span class="dot ${done(l.id)?'on':''}">${done(l.id)?tick:''}</span><div><h3>${l.t}</h3><p>${done(l.id)?'Read. Open again any time.':'About a minute'}</p></div></button></li>`;
const notes=L=>L.length?`<ul class="list">${L.map(n=>`<li style="padding:16px 0"><p class="sm mut">${when(n.t)}</p>${n.p?`<h3>${esc(n.p)}</h3>`:''}<p class="note">${esc(n.b)}</p><div class="row">${btn('editnote','Edit','lnk sm',n.id)}${btn('delnote','Delete','lnk sm',n.id)}</div></li>`).join('')}</ul>`:'<p class="mut">No entries match that.</p>';
function form(){const c=S.c||(S.c={tags:[],n:''});
  return `<div class="stack"><h2>Mood</h2>${faces('mood',c.m)}<h2>Energy</h2>${`<div class="chips">${[1,2,3,4,5].map(n=>`<button data-a="energy" data-v="${n}" aria-pressed="${c.e===n}">${ENERGY[n]}</button>`).join('')}</div>`}
  <details ${c.tags.length||c.n||S.edit?'open':''} id="more"><summary class="lnk" style="cursor:pointer;padding:10px 0">Add what’s going on</summary><div class="stack">${chips('tag',TAGS,c.tags)}
  <label>A few words<input id="cnote" maxlength="400" value="${esc(c.n)}"></label><label>When<input id="cwhen" type="datetime-local" value="${c.t?localIn(c.t):''}"></label><p class="sm mut">Leave “When” empty for right now.</p></div></details>
  <div class="row">${btn('savecheck',S.edit?'Save changes':'Save check-in','btn pri')}${S.edit?btn('canceledit','Cancel','btn'):''}</div></div>`}
const BLOCKS=[['Early',5,9],['Late morning',9,12],['Midday',12,15],['Late afternoon',15,18],['Evening',18,22],['Night',22,29]];
const blockOf=t=>{let h=new Date(t).getHours();if(h<5)h+=24;return BLOCKS.findIndex(b=>h>=b[1]&&h<b[2])};
function demoData(){const o=[];for(let d=13;d>=0;d--){if([4,5,9].includes(d))continue;for(const h of [8,14,20]){if((d+h)%4===1)continue;const t=new Date();t.setDate(t.getDate()-d);t.setHours(h,20,0,0);if(t<Date.now())o.push({id:'x',t:+t,m:[3,4,2,5,3,4,1,4][(d*3+h)%8],e:h===8?2+(d%2):h===14?4-(d%3===0):2+(d%4===0),tags:[],n:''})}}return o.reverse()}
function patterns(all){
  const demo=S.demo&&!all.length, src=demo?demoData():all;
  if(!src.length)return `<h2>Your patterns</h2><p class="mut">After a few check-ins you’ll see your moods over time, and when in the day your energy tends to rise or crash.</p>${btn('demo','See an example','btn')}`;
  const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-S.range+1);const L=src.filter(c=>c.t>=+start);
  const en=BLOCKS.map((b,i)=>{const e=L.filter(c=>c.e&&blockOf(c.t)===i);return{n:b[0],k:e.length,a:e.length?e.reduce((s,c)=>s+c.e,0)/e.length:0}});
  const solid=en.filter(e=>e.k>=2).sort((a,b)=>b.a-a.a);
  const best=solid.length>1&&solid[0].a-solid.at(-1).a>=.75?`So far your energy tends to be highest in “${solid[0].n.toLowerCase()}” and lowest in “${solid.at(-1).n.toLowerCase()}”. Worth saving easy things for the dip.`:'';
  return `<h2>Your patterns</h2>${demo?`<p class="reply">These are made-up numbers, to show how it looks. ${btn('demo','Hide example','lnk')}</p>`:''}
  <div class="chips">${[14,30,90].map(n=>`<button data-a="range" data-v="${n}" aria-pressed="${S.range===n}">${n} days</button>`).join('')}</div>
  <h3>Mood</h3><div class="chart" id="mood" data-j="${esc(JSON.stringify(L.filter(c=>c.m).map(c=>[c.t,c.m])))}" data-s="${+start}"></div><p class="tip mut" id="tip">Tap a dot for details. Gaps are just gaps.</p>
  <h3>Energy through the day</h3><div class="en">${en.map(e=>`<button data-a="tip" data-v="${e.n}: ${e.k?`${ENERGY[Math.round(e.a)].toLowerCase()} on average, from ${e.k} check-in${e.k>1?'s':''}`:'no check-ins yet'}" aria-label="${e.n}, ${e.k?'average '+e.a.toFixed(1)+' out of 5':'no data'}"><span class="col">${e.k?e.a.toFixed(1):''}<i style="height:${e.a*20}px"></i></span>${e.n}</button>`).join('')}</div>
  <p class="tip" id="tip2">${best||'<span class="mut">Average energy, from 1 (empty) to 5 (buzzing).</span>'}</p>
  ${demo?'':`<h2>Past check-ins</h2><ul class="list">${all.slice(0,S.more?999:6).map(c=>`<li class="item"><span style="width:46px;flex:none">${c.m?faceSvg(c.m):''}</span><div><h3>${[c.m&&MOOD[c.m],c.e&&'energy '+ENERGY[c.e].toLowerCase()].filter(Boolean).join(', ')}</h3><p>${when(c.t)}${c.tags?.length?'. '+c.tags.map(esc).join(', '):''}</p>${c.n?`<p class="note">${esc(c.n)}</p>`:''}</div>${btn('editcheck','Edit','lnk sm',c.id)}${btn('delcheck','Delete','lnk sm',c.id)}</li>`).join('')}</ul>${all.length>6&&!S.more?btn('more','Show all','lnk'):''}`}`;
}
function drawMood(){const el=$('#mood');if(!el)return;const D=JSON.parse(el.dataset.j),s=+el.dataset.s,w=el.clientWidth,H=190,l=52,r=12,span=S.range*864e5;
  if(!w)return;const x=t=>l+(t-s)/span*(w-l-r),y=m=>H-30-(m-1)*34;
  const days={};for(const[t,m]of D)(days[dayKey(t)]??=[]).push([t,m]);
  const av=Object.values(days).map(a=>[a.reduce((q,b)=>q+b[0],0)/a.length,a.reduce((q,b)=>q+b[1],0)/a.length]).sort((a,b)=>a[0]-b[0]);
  let p='';av.forEach((a,i)=>p+=(i&&a[0]-av[i-1][0]<1.9*864e5?'L':'M')+x(a[0]).toFixed(1)+' '+y(a[1]).toFixed(1));
  const f=t=>new Date(t).toLocaleDateString([],{day:'numeric',month:'short'});
  el.innerHTML=`<svg height="${H}" role="img" aria-label="Mood over the last ${S.range} days. The same check-ins are listed below.">${[1,3,5].map(m=>`<path d="M${l} ${y(m)}H${w-r}" stroke="var(--line)" stroke-width="1.5"/><text x="0" y="${y(m)+4}">${MOOD[m]}</text>`).join('')}<path d="${p}" fill="none" stroke="var(--slate)" stroke-width="2" opacity=".6"/>${D.map(([t,m])=>`<circle cx="${x(t)}" cy="${y(m)}" r="5.5" fill="var(--slate)" stroke="var(--bg)" stroke-width="2"/><circle class="hit" cx="${x(t)}" cy="${y(m)}" r="14" fill="transparent" data-a="dot" data-v="${when(t)}: ${MOOD[m].toLowerCase()}"/>`).join('')}<text x="${l}" y="${H-4}">${f(s)}</text><text x="${w-r}" y="${H-4}" text-anchor="end">today</text></svg>`}

/* ---------- reset tools ---------- */
const TOOLS={
 breathe:['Sighing breath','Two breaths in, one long breath out. One minute or more.'],
 ground:['Five senses','Find your way back to the room you’re in.'],
 name:['Name the feeling','Put a word on it and take some heat out.'],
 dump:['Brain dump','Empty your head, then pick one thing.'],
 shake:['Shake it out','Sixty seconds of moving, no kit, no grace.'],
 sit:['Sit with me','The cat keeps you company while you start something.'],
 sound:['Purrs and noise','Steady sound to soften the background.']};
const tile=k=>`<button class="tile" data-a="tool" data-v="${k}"><h3>${TOOLS[k][0]}</h3><p>${TOOLS[k][1]}</p></button>`;
const GROUND=[[5,'things you can see','Even dull ones. Especially dull ones.'],[4,'things you can feel','Your feet, a sleeve, the chair.'],[3,'things you can hear','Near, far, and inside the room.'],[2,'things you can smell','Or two smells you like.'],[1,'thing you can taste','Or one slow sip of water.']];
const MOVES=['Shake your hands like they’re wet','Now your arms','Roll your shoulders, slowly','Bounce on your heels, or in your seat','Stretch up like a cat','Drop everything and breathe out'];
let tm=null,wl=null;const stopT=()=>{clearInterval(tm);tm=null;wl?.release().catch(()=>{});wl=null};
// keep the screen on while a timer runs (phones drop this when you switch away, so ask again on return)
const stayOn=async()=>{try{const l=await navigator.wakeLock?.request('screen');if(tm&&(!wl||wl.released))wl=l;else l?.release()}catch{}};
document.addEventListener('visibilitychange',()=>{if(tm&&document.visibilityState==='visible')stayOn()});
const chimeOn=()=>!load('sunny:nochime');
const chimeBtn=()=>btn('chime',`Chime at the end: ${chimeOn()?'on':'off'}`,'lnk sm');
const mmss=s=>Math.floor(s/60)+':'+pad(s%60);
const toolUI={
 breathe:o=>`<div class="mid"><h1>Sighing breath</h1><p>In through your nose, a little sip more, then a long slow breath out. If you feel dizzy, breathe normally.</p><div class="breath-c"><i id="bc"></i><b id="bt">Ready</b></div><p id="bs" class="mut" style="text-align:center">&nbsp;</p></div><div class="row">${o.on?btn('bstop','Stop','btn'):[1,3,5].map(n=>btn('bgo',n+' min',n===1?'btn pri':'btn',n)).join('')+chimeBtn()}</div>`,
 ground:o=>{const g=GROUND[o.i||0];return `<div class="mid"><p class="timer" aria-hidden="true">${g[0]}</p><h1>${g[0]} ${g[1]}</h1><p>${g[2]}</p></div><div class="row">${(o.i||0)<4?btn('gnext','Found them','btn pri'):btn('after','Done','btn pri')}</div>`},
 name:o=>{const f=o.f||(o.f=[]);return `<div class="mid"><h1>I notice I’m feeling ${f.length?esc(f.join(' and ')):'…'}</h1><p>Pick up to three. Close enough is fine.</p>${chips('feel',FEELS,f)}${f.length?`<p class="reply">You’re the one noticing it, so there’s more to you than this feeling. It’ll rise, peak and pass.</p>`:''}</div><div class="row">${f.length?btn('feelsave','Save to journal','btn pri'):''}${btn('after','Done','btn')}</div>`},
 dump:o=>o.L?(o.p!=null?`<div class="mid"><h1>${esc(o.L[o.p])}</h1><p>The rest can stay on the page. What’s the first thing your hands would do?</p><label>First tiny step<input id="step" placeholder="Open the drawer" value="${esc(o.step)}"></label></div><div class="row">${btn('dumpsit','Start, with the cat','btn pri')}${btn('dumpsave','Save it all to journal','btn')}</div>`
   :`<div class="mid"><h1>Which one would be the biggest relief to be rid of?</h1><div class="opt">${o.L.map((l,i)=>btn('dumppick',esc(l),'',i)).join('')}</div></div><div class="row">${btn('dumpsave','None, just save it','btn')}</div>`)
   :`<div class="mid"><h1>Get it all out</h1><p>One thing per line. Spelling is off duty.</p><textarea id="dumpt" aria-label="Everything on your mind" style="min-height:220px" placeholder="Reply to Sam&#10;that weird car noise&#10;what am I doing with my life">${esc(load('sunny:dump')||'')}</textarea></div><div class="row">${btn('dumpgo','That’s all of it','btn pri')}</div>`,
 shake:o=>`<div class="mid"><h1 id="mv">${o.on?MOVES[0]:'Shake it out'}</h1><p>Do it sitting down if that’s better. Skip anything that hurts.</p><p class="timer" id="cd">1:00</p></div><div class="row">${o.on?btn('tstop','Stop','btn'):btn('shakego','Start','btn pri')+chimeBtn()}</div>`,
 sit:o=>`<div class="mid"><div class="catb" style="width:min(250px,64%)">${catPic(o.on?'awake':'proud')}</div><h1>${o.step?esc(o.step):o.on?'I’m here. Carry on.':'What are we starting?'}</h1><p>${o.on?'You can stop any time. Starting was the hard part.':'You do the thing. I’ll sit here and not judge.'}</p>${o.on?`<p class="timer" id="cd">${mmss(o.m*60)}</p>`:''}</div><div class="row">${o.on?btn('tstop','Stop here','btn'):[5,10,25].map(n=>btn('sitgo',n+' min',n===5?'btn pri':'btn',n)).join('')+chimeBtn()}</div>`,
 sound:()=>`<div class="mid"><div class="catb" style="width:min(250px,64%)">${catPic('asleep')}</div><h1>Purrs and noise</h1><p>It keeps playing while you use the rest of the app.</p><div class="opt">${Object.entries(SOUNDS).map(([k,t])=>`<button data-a="play" data-v="${k}" aria-pressed="${snd?.k===k}">${t}</button>`).join('')}</div><label>Volume<input id="vol" type="range" min="0" max="100" value="${vol*100}"></label></div>`,
 after:()=>`<div class="mid"><div class="catb" style="width:min(250px,64%)">${catPic('happy')}</div><h1>That’s a reset</h1><p>How is it now? Same as before is a fine answer.</p>${faces('quick')}</div>`
};
const SOUNDS={purr:'Cat purr',brown:'Brown noise (deep, like a far-off waterfall)',pink:'Pink noise (softer, like steady rain)'};
let snd=null,vol=.5,AC;
// On iPhones, "playback" is heard even with the phone on silent but pauses other audio; "ambient" is the reverse.
const session=t=>{try{navigator.audioSession.type=t}catch{}};
const wakeAudio=()=>{AC??=new (window.AudioContext||window.webkitAudioContext)();AC.resume?.()};
// Browsers only allow sound after a tap, so timers call this from their Start button, without disturbing any music.
const readyChime=()=>{if(chimeOn())try{if(!snd)session('ambient');wakeAudio()}catch{}};
function chime(){if(!chimeOn()||!AC||S.o?.hush)return;try{
  if(!snd)session('playback');AC.resume?.();
  [[523.25,0],[659.25,.28],[783.99,.56]].forEach(([f,d])=>{const t=AC.currentTime+.15+d;[[1,.22],[2.76,.04]].forEach(([m,v])=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+2);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+2.1)})});
  setTimeout(()=>{if(!snd)session('ambient')},3200)}catch{}}
function play(k){
  const same=snd?.k===k;session(same?'ambient':'playback');wakeAudio();
  if(snd){snd.n.forEach(n=>{try{n.stop()}catch{}});snd.g.disconnect();snd=null}if(same)return;
  const sr=AC.sampleRate,N=sr*8,X=sr,raw=new Float32Array(N+X);let b=0,p0=0,p1=0,p2=0;
  for(let i=0;i<N+X;i++){const w=Math.random()*2-1;if(k==='pink'){p0=.99765*p0+w*.099;p1=.963*p1+w*.2965;p2=.57*p2+w*1.0527;raw[i]=(p0+p1+p2+w*.1848)*.09}else{b=(b+.02*w)/1.02;raw[i]=b*3}}
  const buf=AC.createBuffer(1,N,sr),o=buf.getChannelData(0);for(let i=0;i<N;i++)o[i]=i<X?raw[i]*Math.sqrt(i/X)+raw[N+i]*Math.sqrt(1-i/X):raw[i];
  const src=AC.createBufferSource(),g=AC.createGain(),n=[src];src.buffer=buf;src.loop=true;g.gain.value=vol;let out=src;
  if(k==='purr'){const f=AC.createBiquadFilter(),t=AC.createGain(),br=AC.createGain(),l1=AC.createOscillator(),d1=AC.createGain(),l2=AC.createOscillator(),d2=AC.createGain();
    f.type='lowpass';f.frequency.value=420;t.gain.value=.9;l1.type='triangle';l1.frequency.value=25;d1.gain.value=.9;br.gain.value=.75;l2.frequency.value=.38;d2.gain.value=.35;
    l1.connect(d1).connect(t.gain);l2.connect(d2).connect(br.gain);src.connect(f).connect(t).connect(br);out=br;l1.start();l2.start();n.push(l1,l2)}
  out.connect(g).connect(AC.destination);src.start();snd={k,g,n};
}
function countdown(sec,each){stopT();const end=Date.now()+sec*1000;tm=setInterval(()=>{const l=Math.max(0,Math.ceil((end-Date.now())/1000)),c=$('#cd');if(c)c.textContent=mmss(l);each?.(sec-l);if(!l){stopT();chime();S.o={k:'tool',t:'after'};go()}},250);stayOn()}
function breathe(min){const end=Date.now()+min*60000,ph=[['Breathe in',3000,.8],['A sip more',1500,1],['Long breath out',7000,.4]];let i=0,next=0;
  stopT();tm=setInterval(()=>{const now=Date.now();if(now<next)return;if(now>=end&&i%3===0){stopT();chime();S.o={k:'tool',t:'after'};return go()}
    const[t,ms,s]=ph[i++%3],c=$('#bc');if(!c)return stopT();$('#bt').textContent=t;c.style.transition=`transform ${ms}ms ease-in-out`;c.style.transform=`scale(${s})`;next=now+ms;$('#bs').textContent=Math.max(1,Math.ceil((end-now)/60000))+' min left'},100);stayOn()}

/* ---------- focus screens ---------- */
const O={
 quiz(o){const q=QUIZ[o.i],A=get('quiz')?.a||{},n=QUIZ.slice(0,o.i+1).filter(x=>x.id).length,count=Object.keys(A).length;
  const top=`<div class="row">${back('Save and close')}<span class="prog" role="progressbar" aria-label="Quiz progress" aria-valuenow="${n}" aria-valuemax="40"><i style="width:${n/40*100}%"></i></span><span class="sm mut">${n} of 40</span></div>`;
  if(q.fact!=null){const f=FACTS[q.fact];return `<div class="focus">${top}<div class="mid"><div class="fact"><h1 class="big">${f.big}</h1><p>${f.t}</p><p class="sm"><a href="${f.u}">${f.s}</a></p></div></div><div class="row sp">${btn('qback','Back','btn')}${btn('qnext','Keep going','btn pri')}</div></div>`}
  const opts=q.pick?q.o:SCALE.map((s,i)=>[i,s]);
  return `<div class="focus">${top}<div class="mid"><h1>${q.pick||q.q}</h1><div class="opt">${opts.map(([v,t])=>`<button data-a="ans" data-v="${v}" aria-pressed="${A[q.id]===v}">${t}</button>`).join('')}</div></div>
  <div class="row sp">${o.i?btn('qback','Back','btn'):'<span></span>'}<span class="row">${count>=10?btn('qdone','That’s enough, show my plan','lnk'):''}${btn('qnext','Skip','btn')}</span></div></div>`},
 plan(){const s=P().score||{},A=get('quiz')?.a||{},o=order().filter(k=>s[k]!=null),t=AREAS[o[0]];
  return `<div class="wrap stack"><h1>${t?t.name+' looks like the best place to begin':'Here’s a gentle place to begin'}</h1><p>${t?t.line:'You skipped most of it, which is completely fine.'+(WHY[A.why]?.a?'':' We’ll go in the usual order.')}</p>
  ${[WHY[A.why]?.t,DX[A.dx]].filter(Boolean).map(x=>`<p>${x}</p>`).join('')}
  ${o.length?`<h2>How often each one gets in the way</h2><div class="bars">${o.map(k=>`<div><div class="row sp"><b>${AREAS[k].name}</b><span class="mut sm">${SCALE[Math.round(s[k])].toLowerCase()}</span></div><div class="t" style="width:${s[k]/3*100}%"></div></div>`).join('')}</div><p class="sm mut">These come only from your answers just now. They show where to start, and they aren’t a diagnosis.</p>`:''}
  <h2>Your track</h2><p>Seven missions, three short lessons each. A new one opens the day after you finish the last, whenever that is.${{morning:' Mornings are your good stretch, so that’s a nice time to look in.',afternoon:' Afternoons are your good stretch, so that’s a nice time to look in.',evening:' Evenings are your good stretch, so that’s a nice time to look in.'}[P().best]||''}</p>
  <ul class="list">${order().map(k=>`<li class="item"><div><h3>${MISSIONS[k].t}</h3><p>${MISSIONS[k].l.map(l=>l.t).join(', ')}</p></div></li>`).join('')}</ul>
  <label>What should ${esc(catName())} call you? (optional)<input id="pname" maxlength="30" value="${esc(P().name)}"></label>
  <div class="row">${btn('begin','Take me to today','btn pri')}</div></div>`},
 lesson(o){const l=lesson(o.id),n=l.c.length+2,i=o.i;
  const top=`<div class="row">${back('Close')}<span class="prog" role="progressbar" aria-label="Lesson progress" aria-valuenow="${i+1}" aria-valuemax="${n}"><i style="width:${(i+1)/n*100}%"></i></span></div>`;
  let b,f=btn('lnext','Next','btn pri');
  if(i<l.c.length)b=`<p class="mut">${l.t}</p><h1>${l.c[i][0]}</h1><p style="font-size:19px">${l.c[i][1]}</p>`;
  else if(i===l.c.length){b=`<h1>${l.q[0]}</h1><div class="opt">${l.q.slice(1).map((q,j)=>`<button data-a="lans" data-v="${j}" aria-pressed="${o.p===j}">${q[0]}</button>`).join('')}</div><div aria-live="polite">${o.p!=null?`<p class="reply">${l.q[o.p+1][1]}</p>`:''}</div>`;if(o.p==null)f=btn('lnext','Skip','btn')}
  else{b=`<div class="catb" style="width:min(230px,60%)">${catPic('proud')}</div><p class="mut">One tiny thing to try, if you like</p><h1>${l.x}</h1>`;f=btn('lkeep','Keep this idea','btn pri',1)+btn('lkeep','Finish','btn','')}
  return `<div class="focus">${top}<div class="mid">${b}</div><div class="row sp">${i?btn('lback','Back','btn'):'<span></span>'}<span class="row">${f}</span></div></div>`},
 pick(){return `<div class="focus"><div>${back()}</div><div class="mid"><h1>What’s it like right now?</h1><p>Closest one wins. I’ll start something right away, and you can swap it.</p><div class="opt">${Object.entries(PICKS).map(([k,p])=>btn('pickgo',p.t,'',k)).join('')}</div></div></div>`},
 tool(o){return `<div class="focus"><div class="row sp">${back(o.t==='after'?'Close':'Back to '+(S.v==='today'?'Today':'Reset'))}${S.pick?btn('pickother','Try something else','lnk'):''}</div>${toolUI[o.t](o)}</div>`},
 sheet(o){const s=SHEETS.find(x=>x.id===o.id);return `<div class="wrap stack">${back()}<h1>${s.t}</h1><p>${s.d} Leave blanks if you like.</p>${s.f.map(([l,p],i)=>`<label>${l}<input id="sf${i}" maxlength="500" placeholder="${esc(p)}" value="${esc(o.f?.[i])}"></label>`).join('')}<div class="row">${btn('sheetsave',o.n?'Save changes':'Save to journal','btn pri')}</div></div>`},
 guide(o){const g=GUIDES.find(x=>x.id===o.id);return `<div class="wrap stack">${back()}<h1>${g.t}</h1><ol class="stack" style="padding-left:1.3em">${g.b.map(x=>`<li>${x}</li>`).join('')}</ol></div>`}
};

const NAV=[['today','Today','M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z'],['reset','Reset','M12 21c5 0 8-3 8-7 0-5-8-11-8-11S4 9 4 14c0 4 3 7 8 7z'],['checkin','Check in','M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20z'],['journal','Journal','M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6zM10 8h5M10 12h5'],['library','Library','M4 5h5v15H4zM9 5h5v15H9zM15 6l4-1 3 14-4 1z']];
function render(){
  $('#brand').textContent=APP;
  $('#tools').innerHTML=(snd?btn('play','Stop sound','',snd.k):'')+btn('help','Get help')+btn('settings','Settings');
  $('#nav').innerHTML=NAV.map(([k,t,d])=>`<a href="#${k}" ${S.v===k?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${t}</a>`).join('');
  if(!/^(tool|pick)$/.test(S.o?.k))S.pick=null;
  document.body.classList.toggle('solo',/^(quiz|lesson|pick)$/.test(S.o?.k)||!!S.o?.on); // no tabs while reading, answering or timing
  app.innerHTML=S.o?O[S.o.k](S.o):V[S.v]();drawMood();
}
function openDlg(h){dlg.innerHTML=`<div class="stack">${h}</div>`;if(!dlg.open)dlg.showModal()}
// iPhones can't add a web app for you, so this can only show the way. Opens every visit until told not to.
const canAdd=()=>iOS&&!installed()&&!window.claude;
const openSteps=()=>openDlg(`<h2 tabindex="-1" autofocus>Give me a spot on your Home Screen</h2><p>I’ll be easier to find, and I won’t lose your things.</p>
 <ol class="steps"><li><span>Tap the Share button <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M8 10H5v11h14V10h-3"/></svg>. If you can’t see it, tap ••• first.</span></li><li><span>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</span></li><li><span>Open me from the new icon.</span></li></ol>
 <p class="sm mut">${prof()?'The icon version starts empty. To bring your entries along, save a backup in Settings here, then add it there.':'Do this before you begin: the icon version keeps its own entries.'} If you stay in the browser, your iPhone can erase them after about a week without a visit.</p>
 <div class="row">${btn('dclose','Close','btn pri')}${btn('stepsoff','Don’t show this again','btn')}</div>`);
const settings=()=>openDlg(`<h2>Settings</h2><label>Your name<input id="sname" maxlength="30" value="${esc(P().name)}"></label><label>The cat’s name<input id="scat" maxlength="30" value="${esc(catName())}"></label>
 <label>How the cat talks<select id="svoice">${[['soft','Gently'],['silly','Like a silly cat'],['quiet','Barely at all']].map(([v,t])=>`<option value="${v}" ${voice()===v?'selected':''}>${t}</option>`).join('')}</select></label>
 <div class="row">${btn('setsave','Save','btn pri')}${btn('redo','Take the quiz again','btn')}</div>
 <h3>Your data</h3><p class="sm">${sync==='account'?'Saved privately to your Claude account, so it follows you between devices. Other people using this page, including whoever shared it, can’t see it in the app.':canStore?installed()?'Saved only on this device. Nobody else can see it, including whoever sent you the app. Removing the app will erase it, so save a backup first.':'Saved only in this browser. Nobody else can see it, including whoever sent you the link. Clearing your browser data will erase it.':'This browser won’t let the app save anything, so what you write will be lost when you close it.'}</p>
 <p class="sm">To use ${APP} on another device, save a backup here, send it to yourself, then add it there. Do it again whenever you want them to match. Anyone who has the file can read it.${bk().t?` Last backup on this device: ${new Date(bk().t).toLocaleDateString([],{day:'numeric',month:'long'})}.`:''}</p>
 <div class="row">${btn('backup','Save a backup','btn')}${btn('pickfile','Add a backup','btn')}<input id="bfile" type="file" accept=".json,application/json" hidden></div>
 ${canAdd()?btn('homesteps','How to add me to your Home Screen','btn'):''}
 ${deferred?btn('install','Install as an app','btn'):''}
 ${btn('wipe','Delete everything','lnk')}<div>${btn('dclose','Close','btn')}</div>`);

/* ---------- actions ---------- */
const setP=o=>put('profile',{...P(),...o});
const saveDraft=()=>store('sunny:draft',S.draft);
function scoreQuiz(){const a=get('quiz')?.a||{},s={};
  for(const k in AREAS){const v=QUIZ.filter(q=>q.a===k&&a[q.id]!=null).map(q=>a[q.id]);if(v.length)s[k]=v.reduce((x,y)=>x+y,0)/v.length}
  const lead=k=>(s[k]??-1)+(WHY[a.why]?.a===k?.5:0), ord=Object.keys(AREAS).sort((x,y)=>lead(y)-lead(x));
  setP({quiz:Object.keys(s).length>0,score:s,order:[...ord,'keep'],voice:a.voice||P().voice||'soft',best:a.best||'',t:Date.now()});S.o={k:'plan'};S.say=null;go()}
function qMove(d){const o=S.o;o.i+=d;if(o.i>=QUIZ.length)return scoreQuiz();put('quiz',{a:get('quiz')?.a||{},i:o.i});go()}
function addNote(p,b,x={}){put(rid('note'),{t:Date.now(),p,b,...x})}
const keepForm=()=>{if($('#cnote')){S.c.n=$('#cnote').value;S.c.t=$('#cwhen').value?+new Date($('#cwhen').value):null}};
const reform=()=>{const open=$('#more')?.open;$('#form').innerHTML=form();if(open)$('#more').open=true};
const refocus=(a,v)=>[...document.querySelectorAll(`[data-a="${a}"]`)].find(b=>b.dataset.v===String(v))?.focus({preventScroll:true});
// start whatever comes next for this feeling, and remember it, so next time begins with what they settled on
function startPick(){const{k,i}=S.pick,[t,v]=PICKS[k].go[i];stopT();store('sunny:pick',{...load('sunny:pick'),[k]:i});
  S.o={k:'tool',t,hush:k==='sleep'}; // no chime for someone trying to sleep
  if(t==='breathe')A.bgo(v);else if(t==='shake')A.shakego();else if(t==='sit'){S.o.step=PICK_STEP;A.sitgo(v)}
  else{if(t==='sound'&&snd?.k!==v)try{play(v)}catch{}go()}}
const A={
 close(){stopT();S.o=null;go()}, dclose(){dlg.close()},
 pet(v,b){const t=line();S.say=t;$('#say').textContent=t;b.innerHTML=catPic('happy');b.firstElementChild.classList.add('hop');clearTimeout(S.pt);S.pt=setTimeout(()=>{if(b.isConnected)b.innerHTML=catPic(prof()?S.pose||'awake':'awake')},1600)},
 quiz(){S.o={k:'quiz',i:Math.min(get('quiz')?.i||0,QUIZ.length-1)};go()},
 look(){setP({t:Date.now()});go()},
 redo(){dlg.close();S.o={k:'quiz',i:0,redo:1};go()},
 ans(v){const q=QUIZ[S.o.i];put('quiz',{a:{...get('quiz')?.a,[q.id]:q.pick?v:+v},i:S.o.i});qMove(1)},
 qnext(){qMove(1)},qback(){qMove(-1)},qdone(){scoreQuiz()},
 begin(){setP({name:$('#pname').value.trim()});S.o=null;go()},
 low(){const k='day-'+dayKey();low()?del(k):put(k,{t:Date.now()});S.say=null;go()},
 unlock(v){put('open-'+v,{t:Date.now()});S.say=null;go()},
 lesson(v){S.o={k:'lesson',id:v,i:0};go()},
 lnext(){S.o.i++;go()},lback(){S.o.i--;go()},lans(v){S.o.p=+v;render();refocus('lans',v)},
 lkeep(v){const id=S.o.id;if(!done(id))put('lesson-'+id,{t:Date.now()});if(v){put('keep-'+id,{t:Date.now()});toast('Kept in Library')}S.o=null;S.say=null;go()},
 unkeep(v){const o=I['keep-'+v];del('keep-'+v);render();toast('Removed',()=>put('keep-'+v,o))},
 quick(v){stopT();S.c={m:+v,tags:[],n:''};S.edit=null;S.o=null;S.v='checkin';if(location.hash!=='#checkin')history.replaceState(null,'','#checkin');go()},
 mood(v){keepForm();S.c.m=+v;reform();refocus('mood',v)},energy(v){keepForm();S.c.e=+v;reform();refocus('energy',v)},
 tag(v){keepForm();const t=S.c.tags;S.c.tags=t.includes(v)?t.filter(x=>x!==v):[...t,v];reform();refocus('tag',v)},
 savecheck(){keepForm();const c=S.c;if(!c.m&&!c.e)return toast('Tap a mood or an energy level first');put(S.edit||rid('check'),{m:c.m||0,e:c.e||0,tags:c.tags,n:c.n.trim(),t:c.t||Date.now()});
  const sad=c.m===1&&!S.edit;S.c=null;S.edit=null;S.demo=false;go();if(sad)openDlg(`<h2>That sounds rough</h2><p>Thanks for saying so. Want something small, or someone real?</p><div class="row">${btn('dtool','Sighing breath','btn pri','breathe')}${btn('help','Talk to a person','btn')}${btn('dclose','Neither, thanks','lnk')}</div>`);else toast('Saved')},
 dtool(v){dlg.close();A.tool(v)},
 editcheck(v){S.edit=v;S.c=structuredClone(get(v));S.c.tags||=[];go()},canceledit(){S.edit=null;S.c=null;go()},
 delcheck(v){const o=I[v];del(v);render();toast('Check-in deleted',()=>put(v,o))},
 more(){S.more=1;render()},range(v){keepForm();S.range=+v;render();refocus('range',v)},demo(){keepForm();S.demo=!S.demo;render()},
 dot(v){$('#tip').textContent=v},tip(v){$('#tip2').textContent=v},
 prompt(v){const d=S.draft;d.b=$('#jtext').value;if(v==='x')d.p='';else{let p;do p=pickOne(PROMPTS[v][1]);while(p===d.p);d.p=p}saveDraft();render();$('#jtext').focus({preventScroll:true})},
 savenote(){const d=S.draft;d.b=$('#jtext').value.trim();if(!d.b)return toast('Nothing written yet, and that’s okay');d.id?put(d.id,{...I[d.id],b:d.b}):addNote(d.p,d.b);S.draft=null;saveDraft();go();toast('Saved')},
 dropdraft(){S.draft=S.held||null;S.held=null;saveDraft();go()},
 editnote(v){const w=get(v),s=w.sheet&&SHEETS.find(x=>x.t===w.p);
  if(s){const L=w.b.split('\n');S.o={k:'sheet',id:s.id,n:v,f:s.f.map(([l])=>L.find(x=>x.startsWith(l+': '))?.slice(l.length+2)||'')};return go()}
  if(S.draft?.b&&!S.draft.id)S.held=S.draft;const n=get(v);S.draft={id:v,p:n.p,b:n.b};go()},
 delnote(v){const o=I[v];del(v);if(S.draft?.id===v)S.draft=null;render();toast('Entry deleted',()=>put(v,o))},
 async copyall(){const t=kind('note').sort((a,b)=>a.t-b.t).map(n=>[when(n.t),n.p,n.b].filter(Boolean).join('\n')).join('\n\n');try{await navigator.clipboard.writeText(t);toast('Copied')}catch{toast('This browser blocked copying')}},
 pick(){S.o={k:'pick'};go()},
 pickgo(v){const n=load('sunny:pick')?.[v]||0;S.pick={k:v,i:n%PICKS[v].go.length};startPick()},
 pickother(){if(PICKS[S.pick.k].go[S.pick.i][0]==='sound'&&snd)A.play(snd.k);S.pick.i=(S.pick.i+1)%PICKS[S.pick.k].go.length;startPick()},
 tool(v){S.o={k:'tool',t:v};go()},after(){A.tool('after')},
 bgo(v){readyChime();S.o.on=1;go();breathe(+v)},bstop(){stopT();S.o={k:'tool',t:'breathe'};go()},
 chime(){store('sunny:nochime',chimeOn()?1:0);render();refocus('chime','')},
 gnext(){S.o.i=(S.o.i||0)+1;go()},
 feel(v){const f=S.o.f;S.o.f=f.includes(v)?f.filter(x=>x!==v):[...f,v].slice(-3);render();refocus('feel',v)},
 feelsave(){addNote('','I notice I’m feeling '+S.o.f.join(' and ')+'.');toast('Saved to journal');A.after()},
 dumpgo(){const L=$('#dumpt').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!L.length)return toast('Write one thing, even “no idea”');S.o.L=L;S.pick?.k==='sleep'?A.dumpsave():go()},
 dumppick(v){S.o.p=+v;go()},
 dumpsave(){addNote('Brain dump',S.o.L.join('\n'));store('sunny:dump','');toast('Saved to journal');A.after()},
 dumpsit(){const s=$('#step').value.trim();addNote('Brain dump',S.o.L.join('\n'));store('sunny:dump','');S.o={k:'tool',t:'sit',step:s||S.o.L[S.o.p]};go();toast('List saved to journal')},
 shakego(){readyChime();S.o.on=1;go();countdown(60,e=>{const m=$('#mv'),t=MOVES[Math.min(5,Math.floor(e/10))];if(m&&m.textContent!==t)m.textContent=t})},
 sitgo(v){readyChime();S.o.on=1;S.o.m=+v;go();countdown(v*60)},tstop(){stopT();A.after()},
 play(v){try{play(v)}catch{toast('Sound isn’t available here')}S.o?.t==='sound'?(render(),refocus('play',v)):$('#tools').querySelector('[data-a=play]')?.remove()},
 sheet(v){S.o={k:'sheet',id:v};go()},guide(v){S.o={k:'guide',id:v};go()},
 sheetsave(){const s=SHEETS.find(x=>x.id===S.o.id),b=s.f.map(([l],i)=>[l,$('#sf'+i).value.trim()]).filter(x=>x[1]).map(x=>x.join(': ')).join('\n');if(!b)return toast('Fill in one line first');const n=S.o.n;n?put(n,{...I[n],b}):addNote(s.t,b,{sheet:1});S.o=null;go();toast(n?'Saved':'Saved to journal')},
 help(){openDlg(`<h2>Talk to a person</h2><p>If you might hurt yourself or you’re in danger, call your local emergency number now: 911 in the US and Canada, 999 in the UK, 112 across the EU.</p>
  <ul class="list"><li class="item"><div><h3>US and Canada: 988</h3><p>Call or text, any time. <a href="https://988lifeline.org/">988lifeline.org</a></p></div></li><li class="item"><div><h3>UK and Ireland: 116 123</h3><p>Samaritans, free, any time. <a href="https://www.samaritans.org/">samaritans.org</a></p></div></li><li class="item"><div><h3>Anywhere else</h3><p>Look up a helpline by country at <a href="https://findahelpline.com/">findahelpline.com</a></p></div></li></ul>
  <p class="sm mut">Nobody watches what you write in ${APP}, so it can’t call for help on your behalf.</p>${btn('dclose','Close','btn')}`)},
 homesteps(){openSteps()},stepsoff(){store('sunny:nosteps',1);dlg.close();toast('Okay. The steps are in Settings if you want them')},
 async install(){const d=deferred;deferred=null;dlg.close();await d?.prompt()},
 async backup(){const f=backupFile();if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});backedUp();S.o||render();return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);backedUp();S.o||render();toast('Backup saved')},
 bklater(){store('sunny:backup',{...bk(),s:Date.now()+30*864e5});render();toast('Okay. Settings has it whenever you like')},bkoff(){store('sunny:backup',{...bk(),off:1});render();toast('Okay, I won’t bring it up. It’s in Settings')},
 pickfile(){$('#bfile').click()},
 settings,setsave(){const c=$('#scat').value.trim();setP({name:$('#sname').value.trim(),cat:c===CAT?'':c,voice:$('#svoice').value});S.say=null;dlg.close();S.o||render();toast('Saved')},
 wipe(){openDlg(`<h2>Delete everything?</h2><p>Your quiz, lessons, check-ins and journal will be erased. This can’t be undone.</p><div class="row">${btn('wipeyes','Delete it all','btn pri')}${btn('settings','Keep it','btn')}</div>`)},
 wipeyes(){stopT();if(owner)Object.keys(I).forEach(id=>del(id));else{I={};save()}try{for(const k of Object.keys(localStorage))if(/^sunny:(?!v1|last)/.test(k))localStorage.removeItem(k)}catch{}S={...S,o:null,say:null,draft:null,held:null,c:null,edit:null,v:'today'};dlg.close();go();toast('Everything’s deleted')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('mouseover',e=>{const b=e.target.closest('[data-a=dot],[data-a=tip]');if(b)A[b.dataset.a](b.dataset.v)});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='jtext'){S.draft.b=t.value;saveDraft()}
  if(t.id==='dumpt')store('sunny:dump',t.value);
  if(t.id==='jsearch'){S.q=t.value;$('#notes').innerHTML=notes(kind('note').sort((a,b)=>b.t-a.t).filter(n=>(n.p+' '+n.b).toLowerCase().includes(S.q.toLowerCase())))}
  if(t.id==='vol'){vol=t.value/100;if(snd)snd.g.gain.value=vol}
  if(t.id==='step')S.o.step=t.value;
  if(/^sf\d/.test(t.id))(S.o.f??=[])[t.id.slice(2)]=t.value;
  if(t.id==='cnote'||t.id==='cwhen')keepForm();
  window.claude?.hot?.snapshot?.(snap)});
document.addEventListener('keydown',e=>{if(S.o?.k==='quiz'&&!dlg.open&&/^[1-4]$/.test(e.key))app.querySelectorAll('.opt button')[e.key-1]?.click();if(e.key==='Escape'&&S.o&&!dlg.open)A.close()});
document.addEventListener('change',e=>{if(e.target.id==='bfile'&&e.target.files[0]){restore(e.target.files[0]);e.target.value=''}});
const route=()=>{const h=location.hash.slice(1);S.v=V[h]?h:'today'};
addEventListener('hashchange',()=>{stopT();route();S.o=null;go()});
// tapping the tab you're already on closes whatever is open
for(const id of ['#nav','#brand'])$(id).addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash==='#'+S.v&&S.o){stopT();S.o=null;go()}});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const ro=new ResizeObserver(drawMood);ro.observe(app);
const snap=()=>({o:S.o&&!S.o.on?S.o:null,c:S.c||null,edit:S.edit||null});
function start(d){route();if(d?.o&&O[d.o.k])S.o=d.o;if(d?.c)S.c=d.c;if(d?.edit&&get(d.edit))S.edit=d.edit;render();connect();if(canAdd()&&!load('sunny:nosteps'))openSteps()}
window.claude?.hot?.snapshot?.(snap);
if('serviceWorker' in navigator&&!window.claude&&self===top)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(installed())navigator.storage?.persist?.();
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}
