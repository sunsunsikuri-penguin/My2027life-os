'use strict';
const KEY='lifeos2027',$=s=>document.querySelector(s);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const date=s=>new Date(s+'T12:00'),add=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return iso(d)},today=()=>iso(new Date());
const monday=s=>add(s,-((date(s).getDay()+6)%7)),diff=(a,b)=>Math.round((date(b)-date(a))/864e5),DAY=/^\d{4}-\d\d-\d\d$/;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CATS=['Financial independence','Remote career and digital skills','Education and intellectual growth','Physical wellbeing','Emotional healing','Self-discipline','Enjoyment and creativity','Independence and future security'];
const WHEN=['Morning','Afternoon','Evening','Flexible'];
const PAL={neutral:['#f5f1e8','#ffffff','#566b55','#1d1f1c','#282b26','#a9c0a4'],pink:['#fbf0f2','#ffffff','#98485f','#211a1c','#2d2326','#eeadbf'],lavender:['#f3f0fa','#ffffff','#665093','#1c1a22','#27242f','#c5b1ee'],mono:['#f3f3f3','#ffffff','#333333','#151515','#222222','#dddddd']};
const WIDGETS={priorities:'Priorities',habits:'Habits',progress:'Progress',cycle:'12-week cycle',message:'Message'};
const MSG=['Start small. Two minutes counts.','A missed day is information, not failure.','Do the next tiny thing.','Rest is part of the plan.','You are building evidence, one tick at a time.'];
// Field lists drive the edit forms: key, label, type or options.
const F={habit:[['name','Habit name'],['cat','Life area',CATS],['tiny','2-minute starter version'],['mini','Low-energy (minimum) version'],['min','Minutes (start at 2–5)','number'],['freq','Days per week','number'],['stack','Routine',WHEN],['after','Habit stack: After I… (existing routine)'],['cue','Make it obvious: cue, time or place'],['craving','Make it attractive: pair it with'],['identity','Identity: I am someone who…'],['reward','Make it satisfying: reward']],
goal:[['name','Quarterly goal'],['cat','Life area',CATS],['why','Why it matters'],['start','Cycle start date','date'],['actions','Weekly actions (one per line)','area'],['reflection','Cycle-end reflection','area']]};
const H=(name,cat,tiny,mini,stack,after,o={})=>({id:uid(),name,cat,tiny,mini,min:2,freq:5,stack,after,cue:'',craving:'',identity:'',reward:'',paused:false,created:today(),...o});
const G=()=>({id:uid(),name:'Start an emergency buffer',cat:CATS[0],why:'Breathing room and independence',start:monday(today()),actions:'Write down this week’s spending\nSet aside any small amount',reflection:'',paused:false,checks:{}});
const fresh=()=>({habits:[H('Money check',CATS[0],'Write down one expense','Open your money notes','Evening','eat dinner',{freq:4}),H('Skill practice',CATS[1],'Do one 2-minute lesson','Open the lesson','Afternoon','finish lunch',{identity:'learns every week'}),H('Move gently',CATS[3],'Stretch for 2 minutes','Take one slow stretch','Morning','get out of bed'),H('Calm check-in',CATS[4],'Name one feeling','Take one slow breath','Evening','brush my teeth')],goals:[G()],log:{},low:{},pri:{},reviews:{},prefs:{theme:'neutral',mode:'system',accent:'',size:17,compact:false,motivate:true,calm:false,order:Object.keys(WIDGETS),hidden:{}}});
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
const byDay=(o,ok)=>Object.fromEntries(Object.entries(obj(o)).filter(([k,v])=>DAY.test(k)&&ok(v)));
// Sanitises saved data and imported backups.
function clean(d){if(!Array.isArray(d?.habits)||!Array.isArray(d.goals))throw Error('bad');const f=fresh(),p={...f.prefs,...obj(d.prefs)};
const item=(x,type)=>{const o={id:String(x.id||'').replace(/\W/g,'')||uid(),paused:!!x.paused};for(const[k,,t]of F[type])o[k]=Array.isArray(t)?(t.includes(x[k])?x[k]:t[0]):String(x[k]??'');return o};
p.theme=PAL[p.theme]?p.theme:'neutral';p.mode=['system','light','dark'].includes(p.mode)?p.mode:'system';p.accent=/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:'';p.size=[15,17,19,21].includes(+p.size)?+p.size:17;
p.order=[...new Set([...(Array.isArray(p.order)?p.order:[]),...f.prefs.order])].filter(k=>WIDGETS[k]);p.hidden=obj(p.hidden);
return{prefs:p,habits:d.habits.map(x=>({...item(x,'habit'),min:Math.min(240,Math.max(1,+x.min||2)),freq:Math.min(7,Math.max(1,+x.freq||5)),created:DAY.test(x.created)?x.created:today()})),
goals:d.goals.map(x=>({...item(x,'goal'),start:DAY.test(x.start)?x.start:monday(today()),checks:obj(x.checks)})),log:byDay(d.log,v=>v&&typeof v==='object'),low:byDay(d.low,v=>v),
pri:Object.fromEntries(Object.entries(byDay(d.pri,Array.isArray)).map(([k,v])=>[k,v.filter(x=>x&&typeof x.t==='string')])),reviews:byDay(d.reviews,v=>v&&typeof v==='object')}}
let db,broken=false,view='today',month=today().slice(0,7),sel=today(),note='',editing=null;
try{const r=localStorage.getItem(KEY);db=r?clean(JSON.parse(r)):fresh()}catch(e){db=fresh();broken=true}
const save=()=>{if(!broken)try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('Could not save. Export a backup.')}};
const dark=matchMedia('(prefers-color-scheme: dark)');
const lum=c=>[1,3,5].map(i=>{const v=parseInt(c.slice(i,i+2),16)/255;return v<=.04?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return(x+.05)/(y+.05)};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function theme(){const p=db.prefs,isDark=p.mode==='dark'||p.mode==='system'&&dark.matches,c=PAL[p.theme],[bg,card,base]=isDark?c.slice(3):c.slice(0,3),ink=isDark?'#f2f0ea':'#2d2f2c';
let acc=p.accent||base;for(let i=0;i<20&&ratio(acc,card)<4.5;i++)acc=mix(acc,isDark?'#ffffff':'#000000',.1);
const v={bg,card,ink,mute:mix(ink,card,.25),line:mix(card,ink,.18),soft:mix(card,acc,.22),accent:acc,onacc:ratio(acc,'#ffffff')>ratio(acc,'#000000')?'#ffffff':'#000000',pad:p.compact?'.6rem':'1.1rem',gap:p.compact?'.4rem':'.9rem',tap:p.compact?'2.6rem':'3rem'},r=document.documentElement;
for(const k in v)r.style.setProperty('--'+k,v[k]);r.style.fontSize=p.size+'px';r.style.colorScheme=isDark?'dark':'light';r.classList.toggle('calm',!!p.calm);$('meta[name=theme-color]').content=bg}
const done=(h,d)=>db.log[d]?.[h.id]||0;
const weekCount=(h,w)=>[0,1,2,3,4,5,6].filter(i=>done(h,add(w,i))).length;
const weekPct=w=>{const a=db.habits.filter(h=>!h.paused&&h.created<=add(w,6));const goal=a.reduce((n,h)=>n+h.freq,0);return goal?Math.round(a.reduce((n,h)=>n+Math.min(h.freq,weekCount(h,w)),0)/goal*100):0};
const lines=g=>g.actions.split('\n').map(s=>s.trim()).filter(Boolean);
const score=(g,n)=>{const a=lines(g);return a.length?Math.round(a.filter(x=>g.checks[n]?.[x]).length/a.length*100):0};
const btn=(act,label,id='',cls='',aria='')=>`<button type="button" data-act="${act}" data-id="${esc(id)}" class="${cls}"${aria?` aria-label="${esc(aria)}"`:''}>${label}</button>`;
const bar=p=>`<div class="bar" role="progressbar" aria-valuenow="${p}"><i style="width:${p}%"></i></div>`;
const card=(t,body)=>`<section class="card">${t?`<h2>${t}</h2>`:''}${body}</section>`;
const tickRow=(h,d)=>{const v=done(h,d),low=db.low[d];return `<div class="item">${btn('tick',v?'✓':'',h.id,v?'on':'',h.name+(v?', done':', not done'))}<div><b>${esc(h.name)}</b><div>${esc((low?h.mini:h.tiny)||h.tiny)}</div><div class="mute">${h.after?'After I '+esc(h.after)+', I will do this. ':''}${low?'Minimum counts.':h.min+' min'} · ${weekCount(h,monday(d))}/${h.freq} this week</div>${[h.cue&&'Cue: '+h.cue,h.craving&&'Pair with: '+h.craving,h.identity&&'I am someone who '+h.identity,h.reward&&'Reward: '+h.reward].filter(Boolean).map(x=>`<div class="mute">${esc(x)}</div>`).join('')}</div></div>`};
const routines=d=>WHEN.map(w=>{const a=db.habits.filter(h=>h.stack===w&&!h.paused&&(h.created<=d||done(h,d)));return a.length?`<h2>${w}</h2>`+a.map(h=>tickRow(h,d)).join(''):''}).join('')||'<p>No habits for this day.</p>';
const gWeek=g=>Math.floor(diff(g.start,today())/7)+1;
const goalChecks=g=>{const n=gWeek(g);if(n<1)return '<p class="mute">Starts '+esc(g.start)+'.</p>';if(n>12)return '<p>12 weeks complete. Edit to add your reflection, then start a new cycle.</p>';return `<p class="mute">Week ${n} of 12 · ${score(g,n)}%</p>${bar(score(g,n))}`+lines(g).map((a,i)=>`<label class="item"><input type="checkbox" data-check="${g.id}" data-i="${i}" ${g.checks[n]?.[a]?'checked':''}><span>${esc(a)}</span></label>`).join('')};
const widgets={
priorities:()=>card('Today’s priorities',(db.pri[today()]||[]).map((x,i)=>`<div class="item">${btn('pri',x.done?'✓':'',i,x.done?'on':'',x.t)}<div style="flex:1">${esc(x.t)}</div>${btn('pridel','×',i,'','Remove '+x.t)}</div>`).join('')+((db.pri[today()]||[]).length<3?'<form id="pform" class="row"><input name="t" placeholder="One small priority (up to 3)" aria-label="New priority" required><button class="on">Add</button></form>':'')),
habits:()=>{const next=db.habits.find(h=>!h.paused&&!done(h,today()));return card('Habits',`<p><b>Next action:</b> ${next?esc(next.tiny||next.name):'All done. Enjoy your day.'}</p>${btn('low',db.low[today()]?'Low-energy mode is on':'Turn on low-energy mode','',db.low[today()]?'on':'')}${routines(today())}`)},
progress:()=>{const p=weekPct(monday(today()));return card('This week',`<p>${p}% of weekly habit goals</p>${bar(p)}`)},
cycle:()=>card('12-week cycle',db.goals.filter(g=>!g.paused).map(g=>`<p><b>${esc(g.name)}</b></p>${goalChecks(g)}`).join('')||'<p>Add a goal in Goals.</p>'),
message:()=>db.prefs.motivate?card('',MSG[date(today()).getDay()%MSG.length]):''};
const monthNav=()=>`<div class="row" style="justify-content:space-between">${btn('month','‹','-1','','Previous month')}<b>${date(month+'-01').toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b>${btn('month','›','1','','Next month')}</div>`;
const controls=(type,x)=>`<div class="row">${btn('edit','Edit',type+':'+x.id)}${btn('pause',x.paused?'Resume':'Pause',type+':'+x.id)}${btn('del','Delete',type+':'+x.id)}</div>`;
const opts=(list,v)=>list.map(([k,l])=>`<option value="${k}" ${String(v)===String(k)?'selected':''}>${l}</option>`).join('');
const views={
today:()=>`<h1>My 2027 Life OS</h1><p>${date(today()).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}</p>`+db.prefs.order.filter(k=>!db.prefs.hidden[k]).map(k=>widgets[k]()).join(''),
habits:()=>`<h1>Habits</h1><p class="mute">Start at 2 minutes. Add more only when it feels easy.</p>${btn('edit','+ New habit','habit:new','on')}<p></p>`+WHEN.map(w=>db.habits.filter(h=>h.stack===w).map(h=>card(esc(h.name)+(h.paused?' (paused)':''),`<div class="mute">${w} · ${h.cat} · ${h.min} min · ${h.freq} days a week</div>${h.after?`<p>After I ${esc(h.after)}, I will ${esc(h.tiny)}.</p>`:''}${weekCount(h,monday(today()))>=h.freq?'<p>Weekly goal met. Ready for one more minute?</p>':''}<div class="row">${btn('up','+1 min',h.id)}${btn('down','−1 min',h.id)}</div>${controls('habit',h)}`)).join('')).join(''),
goals:()=>`<h1>12-Week Year</h1>${btn('edit','+ New goal','goal:new','on')}<p></p>`+db.goals.map(g=>card(esc(g.name)+(g.paused?' (paused)':''),`<div class="mute">${g.cat} · ${g.start} to ${add(g.start,83)}</div>${g.why?`<p>${esc(g.why)}</p>`:''}${g.paused?'':goalChecks(g)}<p class="mute">Scorecard: ${[...Array(Math.max(0,Math.min(12,gWeek(g))))].map((_,i)=>`W${i+1} ${score(g,i+1)}%`).join(' · ')||'not started'}</p>${g.reflection?`<p>Reflection: ${esc(g.reflection)}</p>`:''}${gWeek(g)>12?btn('cycle','Start new cycle',g.id,'on'):''}${controls('goal',g)}`)).join(''),
progress:()=>{const first=date(month+'-01'),len=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();let cells=[...'MTWTFSS'].map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat((first.getDay()+6)%7),ticks=0,days=0,mins=0;
for(let i=1;i<=len;i++){const d=month+'-'+String(i).padStart(2,'0'),v=Object.values(db.log[d]||{});ticks+=v.length;days+=v.length>0;mins+=v.filter(x=>x===2).length;cells+=`<button data-act="day" data-id="${d}" class="${d===sel?'on':v.length?'some':''}" ${d>today()?'disabled':''} aria-label="${d}, ${v.length} done">${i}</button>`}
const w=monday(today()),r=db.reviews[w]||{};
return `<h1>Progress</h1>`+card('Calendar',monthNav()+`<div class="cal">${cells}</div>`)+card('Check in: '+sel,routines(sel))+card('Monthly summary',`<p>${ticks} check-ins on ${days} days, ${mins} at minimum effort.</p>${db.habits.map(h=>`<div class="mute">${esc(h.name)}: ${Object.keys(db.log).filter(d=>d.startsWith(month)&&done(h,d)).length}</div>`).join('')}`)+card('Last 8 weeks',[7,6,5,4,3,2,1,0].map(i=>{const s=add(w,-7*i),p=weekPct(s);return `<div class="mute">${s}: ${p}%</div>${bar(p)}`}).join(''))+card('Weekly review',`<form id="rform">${[['win','What went well?'],['hard','What was hard?'],['next','One small change for next week']].map(([k,l])=>`<label>${l}<textarea name="${k}">${esc(r[k])}</textarea></label>`).join('')}<button class="on">Save review</button> <span role="status">${note}</span></form>`+Object.keys(db.reviews).filter(k=>k!==w).sort().reverse().map(k=>`<p class="mute">${k}: ${esc(['win','hard','next'].map(f=>db.reviews[k][f]).filter(Boolean).join(' | '))}</p>`).join(''))},
settings:()=>{const p=db.prefs,pick=(k,l,list)=>`<label>${l}<select data-pref="${k}">${opts(list,p[k])}</select></label>`,flag=(k,l)=>`<label class="item"><input type="checkbox" data-pref="${k}" ${p[k]?'checked':''}><span>${l}</span></label>`;
return `<h1>Settings</h1>`+card('Appearance',pick('mode','Light or dark',[['system','Follow my phone'],['light','Light'],['dark','Dark']])+pick('theme','Colour theme',[['neutral','Neutral beige and sage'],['pink','Soft pink'],['lavender','Lavender'],['mono','Minimal monochrome']])+`<label>Custom accent colour<input type="color" data-pref="accent" value="${p.accent||PAL[p.theme][2]}"></label><p class="mute">Shades are adjusted if needed so text stays readable.</p>${btn('noaccent','Use theme accent')}<p></p>`+pick('size','Font size',[[15,'Small'],[17,'Normal'],[19,'Large'],[21,'Extra large']])+flag('compact','Compact layout')+flag('motivate','Show motivational messages')+flag('calm','Reduce animation and colour intensity'))+
card('Dashboard sections',p.order.map((k,i)=>`<div class="item"><input type="checkbox" data-show="${k}" aria-label="Show ${WIDGETS[k]}" ${p.hidden[k]?'':'checked'}><div style="flex:1">${WIDGETS[k]}</div>${i?btn('move','↑',k,'','Move '+WIDGETS[k]+' up'):''}</div>`).join(''))+
card('Backup',`<p class="mute">Data stays on this phone. Export weekly.</p>${btn('export','Export backup','','on')}<label>Import backup<input type="file" id="file" accept=".json,application/json"></label><p role="status">${note}</p>`)}};
function render(){theme();$('#nav').innerHTML=Object.keys(views).map(v=>`<button data-go="${v}" class="${v===view?'on':''}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('');$('#app').innerHTML=(broken?card('','Saved data could not be read and has not been overwritten. Import a backup in Settings.'):'')+views[view]()}
function form(type,id){const x=db[type+'s'].find(i=>i.id===id)||(type==='habit'?H('',CATS[0],'','','Flexible',''):{...G(),name:'',why:'',actions:''});editing={type,id,x};
$('#dlg').innerHTML=`<form id="eform"><h2>${id==='new'?'New':'Edit'} ${type}</h2>${F[type].map(([k,l,t])=>`<label>${l}${Array.isArray(t)?`<select name="${k}">${opts(t.map(o=>[o,o]),x[k])}</select>`:t==='area'?`<textarea name="${k}" rows="3">${esc(x[k])}</textarea>`:`<input name="${k}" type="${t||'text'}" value="${esc(x[k])}" ${k==='name'?'required':''} ${t==='number'?`min="1" max="${k==='freq'?7:240}"`:''}>`}</label>`).join('')}<div class="row"><button class="on">Save</button>${btn('close','Cancel')}</div></form>`;$('#dlg').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{go,act,id}=b.dataset;if(go){view=go;note='';sel=today();month=sel.slice(0,7);render();scrollTo(0,0);return}if(!act)return;
if(act==='close')return $('#dlg').close();const[type,xid]=(id||'').split(':');if(act==='edit')return form(type,xid);
const d=view==='progress'?sel:today(),h=db.habits.find(x=>x.id===id),list=db[type+'s'],x=list?.find(i=>i.id===xid);
if(act==='tick'){const l=db.log[d]||(db.log[d]={});l[id]?delete l[id]:l[id]=db.low[d]?2:1}
if(act==='low')db.low[d]?delete db.low[d]:db.low[d]=true;
if(act==='pri')db.pri[today()][id].done^=1;if(act==='pridel')db.pri[today()].splice(+id,1);
if(act==='up')h.min=Math.min(240,h.min+1);if(act==='down')h.min=Math.max(1,h.min-1);
if(act==='pause')x.paused=!x.paused;
if(act==='del'){if(!confirm('Delete this '+type+'?'))return;list.splice(list.indexOf(x),1)}
if(act==='cycle'){const g=db.goals.find(g=>g.id===id);g.paused=true;db.goals.unshift({...g,id:uid(),start:monday(today()),checks:{},reflection:'',paused:false})}
if(act==='day')sel=id;
if(act==='month'){const m=date(month+'-01');m.setMonth(m.getMonth()+ +id);month=iso(m).slice(0,7)}
if(act==='noaccent')db.prefs.accent='';
if(act==='move'){const o=db.prefs.order,i=o.indexOf(id);[o[i-1],o[i]]=[o[i],o[i-1]]}
if(act==='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download=`life-os-backup-${today()}.json`;a.click();return}
save();render()});
document.addEventListener('submit',e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));
if(e.target.id==='pform'){if(!v.t.trim())return;(db.pri[today()]||(db.pri[today()]=[])).push({t:v.t.trim(),done:0})}
if(e.target.id==='rform'){db.reviews[monday(today())]=v;note='Saved.'}
if(e.target.id==='eform'){if(!v.name.trim())return;const{type,id,x}=editing,list=db[type+'s'];if(id==='new')list.push({...x,...v,id:uid()});else Object.assign(x,v);db=clean(db);$('#dlg').close()}
save();render()});
document.addEventListener('change',async e=>{const t=e.target,{pref,show,check,i}=t.dataset;
if(pref)db.prefs[pref]=t.type==='checkbox'?t.checked:pref==='size'?+t.value:t.value;
else if(show)db.prefs.hidden[show]=!t.checked;
else if(check){const g=db.goals.find(g=>g.id===check),n=gWeek(g);(g.checks[n]||(g.checks[n]={}))[lines(g)[i]]=t.checked}
else if(t.id==='file'&&t.files[0]){try{const d=clean(JSON.parse(await t.files[0].text()));if(!confirm('Replace current data with this backup?'))return;db=d;broken=false;note='Backup imported.'}catch(x){note='That is not a Life OS backup.'}}
else return;save();render()});
dark.addEventListener('change',theme);let last=today();document.addEventListener('visibilitychange',()=>{if(today()!==last){last=sel=today();month=last.slice(0,7);render()}});
render();save();navigator.storage?.persist?.();if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js');
