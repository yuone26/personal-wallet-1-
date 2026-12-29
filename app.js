'use strict';
/* app.js — UI. All balances come from Ledger.balances(accounts, transactions). Amounts are integer centavos. */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const peso=c=>(c<0?'-':'')+'₱'+(Math.abs(c)/100).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const fdate=i=>{const[y,m,d]=String(i||'').split('-');return y&&m&&d?`${m}/${d}/${y.slice(-2)}`:''};
const ftime=ts=>ts?new Date(ts).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const toCents=v=>Math.round(parseFloat(String(v).replace(/,/g,''))*100);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const mName=m=>MN[+m.slice(5)-1]+' '+m.slice(0,4);
const addM=(m,k)=>{let y=+m.slice(0,4),mo=+m.slice(5)+k;y+=Math.floor((mo-1)/12);mo=((mo-1)%12+12)%12+1;return y+'-'+String(mo).padStart(2,'0')};
const EMO=['🏦','📱','💵','👛','💳','🏧','🐷','💼','🎓','🏠','🚗','🛒','✈️','🎮','☕','💰'];
const gtTicks=(()=>{let p='';for(let a=-80;a<=80;a+=20){const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);p+=`M${(28.7+4.4*c).toFixed(2)} ${(21+4.4*s).toFixed(2)}L${(28.7+8.4*c).toFixed(2)} ${(21+8.4*s).toFixed(2)}`}return p})();
const BRANDS={
  '@gc':{n:'GCash',bg:'var(--bg-gc)',svg:'<svg viewBox="0 0 42 42" fill="none"><g transform="translate(.2 0)"><path d="M22.98 9.89A11.5 11.5 0 1 0 22.98 32.11" stroke="var(--gc1)" stroke-width="2.8" stroke-linecap="round"/><path d="M24.95 15.5A7.4 7.4 0 1 0 27.4 21H20.6" stroke="var(--gc2)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.67 14.23A11 11 0 0 1 28.67 27.77" stroke="var(--gc3)" stroke-width="2.3" stroke-linecap="round"/><path d="M32.21 13.37A14.4 14.4 0 0 1 32.21 28.63" stroke="var(--gc3)" stroke-width="2.3" stroke-linecap="round" opacity=".65"/></g></svg>'},
  '@cs':{n:'Cash',bg:'var(--bg-cs)',svg:'<svg viewBox="0 0 42 42" fill="none"><rect x="7" y="13.5" width="28" height="17" rx="4" stroke="var(--cs1)" stroke-width="2.2"/><path d="M18.2 26.8v-9.2h3.5c1.8 0 3 1 3 2.6 0 1.7-1.2 2.6-3 2.6h-3.5M16.8 19.7h8.4M16.8 21.7h8.4" stroke="var(--cs1)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'},
  '@mb':{n:'MariBank',bg:'var(--bg-mb)',svg:'<svg viewBox="0 0 42 42" fill="none"><circle cx="21" cy="17.2" r="9.2" stroke="var(--mb1)" stroke-width="2.4"/><path d="M16.8 21.6V13.6L21 18.4L25.2 13.6V21.6" stroke="var(--mb1)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 30c1.6-1.2 3.2-1.2 4.8 0s3.2 1.2 4.8 0 3.2-1.2 4.8 0 3.2 1.2 4.8 0 3.2-1.2 4.8 0" stroke="var(--mb2)" stroke-width="2.3" stroke-linecap="round"/><path d="M11.4 33.8c1.6-1.2 3.2-1.2 4.8 0s3.2 1.2 4.8 0 3.2-1.2 4.8 0 3.2 1.2 4.8 0 3.2-1.2 4.8 0" stroke="var(--mb2)" stroke-width="2.3" stroke-linecap="round" opacity=".7"/></svg>'},
  '@gt':{n:'GoTyme',bg:'var(--bg-gt)',svg:`<svg viewBox="0 0 42 42" fill="none"><path d="M18.34 17.06A6.4 6.4 0 1 0 19.7 21H14.2" stroke="var(--gt1)" stroke-width="4"/><path d="M28.7 14.6A6.4 6.4 0 0 0 28.7 27.4" stroke="var(--gt1)" stroke-width="4"/><path d="${gtTicks}" stroke="var(--gt1)" stroke-width="1.6" stroke-linecap="round"/></svg>`},
  '@lb':{n:'LandBank',bg:'var(--bg-lb)',svg:'<svg viewBox="0 0 42 42" fill="none"><circle cx="21" cy="21" r="12.6" stroke="var(--lb2)" stroke-opacity=".35" stroke-width="1.6"/><path d="M10.4 26.8Q15.8 25 21 26.4Q26.2 25 31.6 26.8M12.7 29.8Q16.8 28.4 21 29.6Q25.2 28.4 29.3 29.8M16.5 32.3Q18.8 31.4 21 32.1Q23.2 31.4 25.5 32.3" stroke="var(--lb2)" stroke-width="1.3" stroke-linecap="round" opacity=".82"/><path d="M21 22.6C17.6 18.8 17.6 13.2 21 9.2C24.4 13.2 24.4 18.8 21 22.6Z" fill="var(--lb1)"/><path d="M20.4 23.4C15.6 23.4 12.4 19.9 11.7 15.8C16 16 19.5 18.9 20.4 23.4Z" fill="var(--lb1)"/><path d="M21.6 23.4C26.4 23.4 29.6 19.9 30.3 15.8C26 16 22.5 18.9 21.6 23.4Z" fill="var(--lb2)"/><path d="M21 22.6V33.4" stroke="var(--lb2)" stroke-width="1.6" stroke-linecap="round"/></svg>'},
  '@cb':{n:'CIMB',bg:'var(--bg-cb)',svg:'<svg viewBox="0 0 42 42" fill="none"><g transform="translate(.5 0)" stroke-linejoin="round"><path d="M9.5 12.5H21.6L31 21H18.9Z" fill="var(--cb1)" stroke="var(--cb1)" stroke-width=".8"/><path d="M18.9 21H31L21.6 29.5H9.5Z" fill="var(--cb2)" stroke="var(--cb2)" stroke-width=".8"/></g></svg>'},
  '@my':{n:'Maya',bg:'var(--bg-my)',svg:'<svg viewBox="0 0 42 42" fill="none"><g transform="translate(21 21.4) scale(.86) translate(-22.1 -21.6)" stroke="var(--my1)" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 25V19.2a2.1 2.1 0 0 1 4.2 0V25M10.2 19.2a2.1 2.1 0 0 1 4.2 0V25"/><circle cx="19.4" cy="21.6" r="3.1"/><path d="M22.5 18.5V25"/><path d="M25.4 18.3L28 24.6M30.6 18.3L27 28.8"/><circle cx="35.1" cy="21.6" r="3.1"/><path d="M38.2 18.5V25"/></g></svg>'}
};
const brandHtml=k=>BRANDS[k].svg;
const CEMO=['🍔','🚌','🛍️','📚','🧾','🎬','💊','📦','💵','💼','🎁','↩️','💰','🏠','☕','🎮','✈️','🐶','📱','⚡'];
const COL=['#0f766e','#2563eb','#16a34a','#f59e0b','#dc2626','#8b5cf6','#ec4899','#64748b'];
const TYPES=['Bank','E-wallet','Cash','Savings','Other'];
const DEFCATS=[['Food','🍔','#f59e0b'],['Transportation','🚌','#2563eb'],['Shopping','🛍️','#ec4899'],['Education','📚','#8b5cf6'],['Bills','🧾','#dc2626'],['Entertainment','🎬','#06b6d4'],['Health','💊','#16a34a'],['Other','📦','#64748b']].map(c=>({id:'e_'+c[0],type:'expense',name:c[0],icon:c[1],color:c[2]}))
 .concat([['Allowance','💵','#16a34a'],['Salary','💼','#0f766e'],['Gifts','🎁','#ec4899'],['Refunds','↩️','#2563eb'],['Other','💰','#64748b']].map(c=>({id:'i_'+c[0],type:'income',name:c[0],icon:c[1],color:c[2]})));
const IC={home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',tx:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',ana:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',acc:'<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2z"/><circle cx="17" cy="14.5" r="1"/>',set:'<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'};
const NAV=[['home','Home'],['tx','Transactions'],['ana','Analytics'],['acc','Accounts'],['set','Settings']];
const S={accounts:[],txs:[],cats:[],meta:{},tab:'home',month:null,range:6,f:{q:'',type:'',acc:'',cat:'',from:'',to:'',group:'day'}};
const acc=id=>S.accounts.find(a=>a.id===id),cat=id=>S.cats.find(c=>c.id===id),bal=()=>Ledger.balances(S.accounts,S.txs);
const ico=(i,c)=>BRANDS[i]?`<span class="ico br" style="background:${BRANDS[i].bg}">${brandHtml(i)}</span>`:`<span class="ico" style="background:${c}22">${esc(i)}</span>`;
const accIco=(a,sz='')=>!a?'':BRANDS[a.icon]?`<span class="aico br${sz?' '+sz:''}" style="background:${BRANDS[a.icon].bg}">${brandHtml(a.icon)}</span>`:`<span class="aico${sz?' '+sz:''}" style="background:${a.color||'#64748b'}22">${esc(a.icon)}</span>`;
function totals(l){let i=0,e=0;l.forEach(t=>{if(t.type==='income')i+=t.amount;else if(t.type==='expense')e+=t.amount});return{i,e,n:i-e}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)}
let lockY=0,locked=false,touchX=0,touchY=0;
function lockScroll(){if(locked)return;locked=true;lockY=window.scrollY||document.documentElement.scrollTop||0;
  document.documentElement.classList.add('lock');document.body.classList.add('lock');document.body.style.top=-lockY+'px'}
function unlockScroll(){if(!locked||$('#sheet').classList.contains('on')||$('#dlg').classList.contains('on'))return;
  locked=false;document.documentElement.classList.remove('lock');document.body.classList.remove('lock');document.body.style.top='';window.scrollTo(0,lockY)}
function guardTouch(e){const t=e.touches;if(!t||!t.length)return;
  const box=e.target.closest('.acc-menu,.sh,.dlg');
  if(t.length>1||!box||e.target.closest('.sh-bg,#pad')){e.preventDefault();return}
  const x=t[0].clientX,y=t[0].clientY,dx=x-touchX,dy=y-touchY;touchX=x;touchY=y;
  if(box.scrollHeight<=box.clientHeight+1){e.preventDefault();return}
  const atTop=box.scrollTop<=0,atBot=box.scrollTop+box.clientHeight>=box.scrollHeight-1;
  if(Math.abs(dx)>Math.abs(dy)||(atTop&&dy>0)||(atBot&&dy<0))e.preventDefault()}
let sheetT=0,dlgT=0,padT=0;
function openOverlay(el,tRef){clearTimeout(tRef);const wasOpen=el.classList.contains('is-open');el.classList.add('on');
  if(!wasOpen){void getComputedStyle(el).opacity;requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('is-open')))}}
function sheet(h){clearTimeout(sheetT);const el=$('#sheet');el.classList.remove('tx-mode');el.style.height='';el.style.bottom='';el.innerHTML=`<div class="sh-bg" data-act="close"></div><div class="sh"><div class="grab"></div>${h}</div>`;
  openOverlay(el,sheetT);lockScroll()}
function closeSheet(){closePad();const el=$('#sheet');if(!el.classList.contains('on'))return;el.classList.remove('is-open');
  clearTimeout(sheetT);sheetT=setTimeout(()=>{el.classList.remove('on','tx-mode');el.innerHTML='';el.style.height='';el.style.bottom='';unlockScroll()},220)}
function confirmBox(msg,ok='Confirm',danger){return new Promise(r=>{clearTimeout(dlgT);const d=$('#dlg');
  d.innerHTML=`<div class="dlg"><p>${esc(msg)}</p><div class="btns"><button class="btn" id="dn">Cancel</button><button class="btn ${danger?'danger':'pri'}" id="dy">${esc(ok)}</button></div></div>`;
  openOverlay(d,dlgT);lockScroll();
  const done=v=>{d.classList.remove('is-open');clearTimeout(dlgT);dlgT=setTimeout(()=>{d.classList.remove('on');d.innerHTML='';unlockScroll()},220);r(v)};
  $('#dn').onclick=()=>done(false);$('#dy').onclick=()=>done(true)})}
function applyTheme(){const t=localStorage.getItem('theme')||'auto';document.documentElement.dataset.theme=t==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):t}
const catSortMode=()=>localStorage.getItem('catSort')||'custom';
function sortCats(){const used=catSortMode()==='used',cnt={};
  if(used)S.txs.forEach(t=>{if(t.categoryId)cnt[t.categoryId]=(cnt[t.categoryId]||0)+1});
  S.cats.sort((a,b)=>(used?(cnt[b.id]||0)-(cnt[a.id]||0):0)||(a.order??1e9)-(b.order??1e9)||a.id.localeCompare(b.id))}
async function load(){[S.accounts,S.txs,S.cats]=await Promise.all([DB.all('accounts'),DB.all('transactions'),DB.all('categories')]);
  S.meta=Object.fromEntries((await DB.all('meta')).map(m=>[m.k,m.v]));
  sortCats();
  S.txs.sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0));render()}
let lastTab='';
function render(){const v={home:vHome,tx:vTx,ana:vAna,acc:vAcc,set:vSet}[S.tab](),sw=S.tab!==lastTab;lastTab=S.tab;
  $('#app').innerHTML=sw?`<div class="view">${v}</div>`:v;if(S.tab==='tx')renderTxList();
  $('#nav').innerHTML=NAV.map(n=>`<button data-act="nav" data-v="${n[0]}" class="${n[0]===S.tab?'on':''}"><svg viewBox="0 0 24 24">${IC[n[0]]}</svg>${n[1]}</button>`).join('')}

/* ---------- Home ---------- */
function txRow(t){const a=acc(t.accountId),dt=fdate(t.date)+(t.created?' · '+ftime(t.created):''),tag=x=>`${accIco(x)}${esc(x?.name||'?')}`;let i,c,lbl,subH,amt,cls;
  if(t.type==='transfer'){i='🔁';c='#64748b';lbl='Transfer';subH=`${tag(a)} → ${tag(acc(t.toId))}`;amt=peso(t.amount);cls='tf'}
  else{const k=cat(t.categoryId);i=k?.icon||'❓';c=k?.color||'#64748b';lbl=k?.name||'Uncategorized';subH=tag(a);amt=(t.type==='income'?'+':'-')+peso(t.amount);cls=t.type==='income'?'in':'out'}
  const title=t.note||lbl,descH=t.note?`${esc(lbl)} · ${subH}`:subH;
  return `<div class="row" data-act="tx" data-id="${t.id}">${ico(i,c)}<div class="grow"><b>${esc(title)}</b><small>${descH}</small></div><div class="amt ${cls}">${amt}<small>${dt}</small></div></div>`}
function vHome(){const m=today().slice(0,7),mt=S.txs.filter(t=>t.date.startsWith(m)),T=totals(mt),b=bal(),total=Object.values(b).reduce((a,c)=>a+c,0);
  const sp={};mt.filter(t=>t.type==='expense').forEach(t=>sp[t.categoryId]=(sp[t.categoryId]||0)+t.amount);const sl=Object.entries(sp).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const old=S.txs.length&&(!S.meta.lastBackup||Date.now()-new Date(S.meta.lastBackup)>7*864e5);
  return `<div class="top"><h1>Wallet</h1><small>${mName(m)}</small></div>
  <section class="hero"><small>Total balance</small><div class="big">${peso(total)}</div><div class="hrow"><div><small>Income</small><b>${peso(T.i)}</b></div><div><small>Expenses</small><b>${peso(T.e)}</b></div><div><small>Net cash flow</small><b>${peso(T.n)}</b></div></div></section>
  <div class="qa"><button data-act="newtx" data-t="income"><i class="g">+</i>Add income</button><button data-act="newtx" data-t="expense"><i class="o">−</i>Add expense</button><button data-act="newtx" data-t="transfer"><i class="b">⇄</i>Transfer</button></div>
  ${old?'<div class="note">You haven\'t backed up in a while. <button class="link" data-act="nav" data-v="set">Back up now</button></div>':''}
  ${S.accounts.length?'':'<div class="card empty">Add your first account (BPI, GCash, Cash…) to start.<br><button class="btn pri block" data-act="newacc">Add account</button></div>'}
  <div class="top"><h3>Recent transactions</h3><button class="link" data-act="nav" data-v="tx">See more</button></div>
  <div class="card list">${S.txs.slice(0,5).map(txRow).join('')||'<p class="empty">No transactions yet.</p>'}</div>
  <h3>Spending this month</h3><div class="card">${sl.length?sl.map(([id,v])=>{const k=cat(id);return `<div><div style="display:flex;justify-content:space-between"><span>${esc(k?.icon||'❓')} ${esc(k?.name||'Other')}</span><b>${peso(v)}</b></div><div class="bar"><i style="width:${Math.round(v/T.e*100)}%;background:${k?.color||'#64748b'}"></i></div></div>`}).join(''):'<p class="mut">No expenses this month yet.</p>'}</div>`}

/* ---------- Transactions ---------- */
const activeFilters=()=>{const f=S.f;return[f.q.trim(),f.type,f.acc,f.cat,f.from,f.to,f.group!=='day'].filter(Boolean).length};
function vTx(){const n=activeFilters(),T=totals(filtered(true)),l=filtered(),ty=S.f.type,nc=T.n>0?'in':T.n<0?'warn':'';
  return `<div class="top"><h1>Transactions</h1><div style="display:flex;gap:8px"><button class="btn sm${n?' pri':''}" data-act="filt">Filter${n?' ('+n+')':''}</button><button class="btn sm pri" data-act="newtx" data-t="expense">+ Add</button></div></div>
  <div class="stats">
  <div class="card${ty==='income'?' on':''}" data-act="txtype" data-v="income"><small>Income</small><b class="in">${peso(T.i)}</b></div>
  <div class="card${ty==='expense'?' on':''}" data-act="txtype" data-v="expense"><small>Expenses</small><b class="warn">${T.e?'-'+peso(T.e):peso(0)}</b></div>
  <div class="card${!ty?' on':''}" data-act="txtype" data-v=""><small>Net cash flow</small><b class="${nc}">${peso(T.n)}</b></div></div>
  <div class="top" style="margin-bottom:6px"><small class="mut">${l.length} transaction${l.length===1?'':'s'}</small><select id="txType" class="qsel" aria-label="Show type"><option value="" ${!ty?'selected':''}>All</option><option value="income" ${ty==='income'?'selected':''}>Income</option><option value="expense" ${ty==='expense'?'selected':''}>Expense</option></select></div>
  <div id="txl"></div>`}
function txFilterSheet(){const f=S.f,o=(v,l,s)=>`<option value="${v}" ${s===v?'selected':''}>${esc(l)}</option>`;
  sheet(`<h2>Filter transactions</h2><form data-form="filt" class="filt">
  <label>Search<input id="fq" type="search" placeholder="Search notes, category, account" value="${esc(f.q)}"></label>
  <div class="grid2"><label>Type<select id="ft">${o('','All types',f.type)}${['income','expense','transfer'].map(x=>o(x,cap(x),f.type)).join('')}</select></label>
  <label>Account<select id="fa">${o('','All accounts',f.acc)}${S.accounts.map(a=>o(a.id,a.name,f.acc)).join('')}</select></label>
  <label>Category<select id="fc">${o('','All categories',f.cat)}${S.cats.map(c=>o(c.id,c.name+' ('+c.type+')',f.cat)).join('')}</select></label>
  <label>Group by<select id="fg">${o('day','Day',f.group)}${o('month','Month',f.group)}</select></label>
  <label>From<input id="ff" type="date" value="${f.from}"></label><label>To<input id="fto" type="date" value="${f.to}"></label></div>
  <div class="btns"><button type="button" class="btn" data-act="clrf">Clear</button><button class="btn pri">Apply</button></div></form>`)}
function applyFilters(){const g=i=>$('#'+i).value;Object.assign(S.f,{q:g('fq'),type:g('ft'),acc:g('fa'),cat:g('fc'),group:g('fg'),from:g('ff'),to:g('fto')});closeSheet();render()}
function filtered(noType){const f=S.f,q=f.q.trim().toLowerCase();return S.txs.filter(t=>{
  if(!noType&&f.type){if(f.type==='income'){if(t.type!=='income'&&t.type!=='transfer')return false}else if(t.type!==f.type)return false}
  if(f.acc&&t.accountId!==f.acc&&t.toId!==f.acc)return false;if(f.cat&&t.categoryId!==f.cat)return false;if(f.from&&t.date<f.from)return false;if(f.to&&t.date>f.to)return false;
  if(q&&![t.note,cat(t.categoryId)?.name,acc(t.accountId)?.name,acc(t.toId)?.name,t.type,(t.amount/100).toFixed(2)].join(' ').toLowerCase().includes(q))return false;return true})}
function renderTxList(){const el=$('#txl');if(!el)return;const l=filtered();if(!l.length){el.innerHTML='<p class="empty">No transactions match.</p>';return}
  const g={},mo=S.f.group==='month';l.forEach(t=>{const k=mo?t.date.slice(0,7):t.date;(g[k]=g[k]||[]).push(t)});
  el.innerHTML=Object.keys(g).sort().reverse().map(k=>{const T=totals(g[k]);return `<div class="gh"><b>${mo?mName(k):fdate(k)}</b><small>In ${peso(T.i)} · Out ${peso(T.e)}</small></div><div class="card list">${g[k].map(txRow).join('')}</div>`}).join('')}
function txDetail(id){const t=S.txs.find(x=>x.id===id);if(!t)return;const k=cat(t.categoryId),tf=t.type==='transfer',a1=acc(t.accountId),a2=acc(t.toId);
  sheet(`<h2>${cap(t.type)}</h2><div class="big2 ${tf?'tf':t.type==='income'?'in':'out'}">${tf?'':t.type==='income'?'+':'-'}${peso(t.amount)}</div><dl>
  <div><dt>Date</dt><dd>${fdate(t.date)}${t.created?' · '+ftime(t.created):''}</dd></div><div><dt>${tf?'From':'Account'}</dt><dd class="dd-ic">${accIco(a1,'md')}<span>${esc(a1?.name)}</span></dd></div>
  ${tf?`<div><dt>To</dt><dd class="dd-ic">${accIco(a2,'md')}<span>${esc(a2?.name)}</span></dd></div>`:`<div><dt>Category</dt><dd>${esc(k?.icon)} ${esc(k?.name)}</dd></div>`}
  <div><dt>Notes</dt><dd>${esc(t.note)||'—'}</dd></div></dl>
  <div class="btns"><button class="btn danger" data-act="deltx" data-id="${id}">Delete</button><button class="btn pri" data-act="edittx" data-id="${id}">Edit</button></div>`)}
const accOpts=s=>S.accounts.map(a=>`<option value="${a.id}" ${a.id===s?'selected':''}>${esc(a.name)}</option>`).join('');
const catIco=(k,sz='')=>!k?'':`<span class="aico${sz?' '+sz:''}" style="background:${k.color||'#64748b'}22">${esc(k.icon)}</span>`;
const LBL={income:'Deposit to',expense:'Pay from',transfer:'From account'};
const CHEV='<svg class="chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6l3-3 3 3M5 10l3 3 3-3"/></svg>';
let txFresh=false;
function accDrop(name,val,key){const cur=acc(val)||S.accounts[0];
  return `<div class="acc-dd" data-dd="${key}"><input type="hidden" name="${name}" value="${esc(cur?.id||'')}">
  <button type="button" class="acc-btn" data-act="toggdd" data-k="${key}"><span data-aico="${key}">${accIco(cur,'sel')}</span><span class="anm" data-anm="${key}">${esc(cur?.name||'')}</span>${CHEV}</button>
  <div class="acc-menu">${S.accounts.map(a=>`<button type="button" class="acc-opt${a.id===cur?.id?' on':''}" data-act="pickacc" data-k="${key}" data-id="${a.id}"><span class="chk">${a.id===cur?.id?'✓':''}</span>${accIco(a,'sel')}<span class="anm">${esc(a.name)}</span></button>`).join('')}</div></div>`}
function catDrop(ty,val){const list=S.cats.filter(c=>c.type===(ty==='income'?'income':'expense')),cur=list.find(c=>c.id===val)||list[0];
  return `<div class="acc-dd" data-dd="cat"><input type="hidden" name="categoryId" value="${esc(cur?.id||'')}">
  <button type="button" class="acc-btn" data-act="toggdd" data-k="cat"><span data-aico="cat">${catIco(cur,'sel')}</span><span class="anm" data-anm="cat">${esc(cur?.name||'')}</span>${CHEV}</button>
  <div class="acc-menu">${list.map(c=>`<button type="button" class="acc-opt${c.id===cur?.id?' on':''}" data-act="pickcat" data-id="${c.id}"><span class="chk">${c.id===cur?.id?'✓':''}</span>${catIco(c,'sel')}<span class="anm">${esc(c.name)}</span></button>`).join('')}</div></div>`}
function txForm(t){t=t||{};const ty=t.type||'expense',a0=t.accountId||S.accounts[0].id,a1=t.toId||(S.accounts.find(a=>a.id!==a0)||{}).id;
  txFresh=!!t.id;
  sheet(`<div class="tx-hd"><h2>${t.id?'Edit':'New'} transaction</h2><button type="button" class="tx-x" data-act="close" aria-label="Close">✕</button></div>
  <form data-form="tx" class="tx-form" data-id="${t.id||''}" data-type="${ty}">
  <div class="seg">${['income','expense','transfer'].map(x=>`<label><input type="radio" name="type" value="${x}" ${x===ty?'checked':''}><span>${cap(x)}</span></label>`).join('')}</div>
  <label>Notes<textarea name="note" rows="2" maxlength="120" placeholder="Add a note (optional)...">${esc(t.note)}</textarea></label>
  <div class="grid2">
    <div><label><span class="lf">${LBL[ty]}</span></label>${accDrop('accountId',a0,'from')}<div class="bal" data-bal="from"></div></div>
    <div class="nt"><label>Category</label><div data-catwrap>${catDrop(ty,t.categoryId)}</div></div>
    <div class="tr"><label>To account</label>${accDrop('toId',a1,'to')}<div class="bal" data-bal="to"></div></div>
  </div>
  <div class="tx-bot"><div class="tx-amt" data-act="txamt"><span>₱</span><input name="amount" inputmode="none" readonly placeholder="0.00" value="${t.amount?(t.amount/100).toFixed(2):''}"></div>
  <div class="tx-pad"><div class="pk">${['1','2','3','4','5','6','7','8','9','.','0','⌫'].map(k=>`<button type="button" data-tk="${k}">${k}</button>`).join('')}</div></div>
  <div class="btns">${t.id?`<button type="button" class="btn danger" data-act="deltx" data-id="${t.id}">Delete</button>`:''}<button class="btn pri">Save</button></div></div></form>`);
  const s=$('#sheet');s.classList.add('tx-mode');s.style.height=window.innerHeight+'px';s.style.bottom='auto';
  $('#sheet .sh')?.classList.add('sh-tx');
  updateTxBal($('#sheet form[data-form=tx]'))}
function txPadKey(k){const f=$('#sheet form[data-form=tx]'),i=f?.elements.amount;if(!i)return;let v=i.value;
  if(k==='⌫'){v=v.slice(0,-1)}
  else{if(txFresh)v='';
    if(k==='.'){if(v.includes('.'))return;if(v==='')v+='0'}
    else{if(/\.\d\d$/.test(v))return;if(v==='0')v=''}
    if(v.replace(/\D/g,'').length>12)return;v+=k}
  txFresh=false;i.value=v;updateTxBal(f)}
function updateTxBal(f){if(!f)return;const id=f.dataset.id,ty=f.elements.type.value;
  const base=Ledger.balances(S.accounts,id?S.txs.filter(x=>x.id!==id):S.txs);
  const raw=f.elements.amount.value,amt=raw?toCents(raw):0,hasAmt=Number.isInteger(amt)&&amt>0;
  const show=(el,aid,d)=>{if(!el)return;if(!(aid in base)){el.innerHTML='';return}
    const av=base[aid];let h=`<span>Available: ${peso(av)}</span>`;
    if(hasAmt){const af=av+d;h+=`<span class="${af<0?'warn':''}">· Balance after: ${peso(af)}</span>`}
    el.innerHTML=h};
  show(f.querySelector('[data-bal=from]'),f.elements.accountId.value,ty==='income'?amt:-amt);
  show(f.querySelector('[data-bal=to]'),f.elements.toId.value,amt);
  const si=(s,aid)=>{const a=acc(aid),dd=f.querySelector(`[data-dd=${s}]`);if(!dd)return;
    const e=dd.querySelector(`[data-aico=${s}]`),n=dd.querySelector(`[data-anm=${s}]`);
    if(e)e.innerHTML=accIco(a,'sel');if(n)n.textContent=a?.name||'';
    dd.querySelectorAll('.acc-opt').forEach(o=>{const on=o.dataset.id===aid;o.classList.toggle('on',on);o.querySelector('.chk').textContent=on?'✓':''})};
  si('from',f.elements.accountId.value);si('to',f.elements.toId.value)}
function syncTx(f){const ty=f.elements.type.value;f.dataset.type=ty;f.querySelector('.lf').textContent=LBL[ty];
  const cw=f.querySelector('[data-catwrap]');if(cw)cw.innerHTML=catDrop(ty);
  document.querySelectorAll('.acc-dd.open').forEach(x=>x.classList.remove('open'));updateTxBal(f)}
async function checkNeg(next,verb){const a=Ledger.balances(S.accounts,S.txs),b=Ledger.balances(S.accounts,next),bad=S.accounts.filter(x=>b[x.id]<0&&b[x.id]<a[x.id]);
  return !bad.length||confirmBox(`This would leave ${bad.map(x=>x.name+' ('+peso(b[x.id])+')').join(', ')} below zero. ${verb} anyway?`,verb)}
async function saveTx(f){const d=Object.fromEntries(new FormData(f)),id=f.dataset.id,old=id&&S.txs.find(t=>t.id===id);
  const t={id:id||uid(),type:d.type,amount:toCents(d.amount),accountId:d.accountId,date:d.date||(old?old.date:today()),note:d.note.trim(),created:old?old.created:Date.now()};
  if(d.type==='transfer')t.toId=d.toId;else t.categoryId=d.categoryId;
  const err=Ledger.validate(t,S.accounts,S.cats);if(err)return toast(err);
  if(!await checkNeg(S.txs.filter(x=>x.id!==t.id).concat(t),'Save'))return;
  await DB.put('transactions',t);closeSheet();await load();toast(old?'Transaction updated':'Transaction added')}
async function delTx(id){if(!await confirmBox('Delete this transaction? Account balances will be recalculated.','Delete',1))return;
  if(!await checkNeg(S.txs.filter(x=>x.id!==id),'Delete'))return;await DB.del('transactions',id);closeSheet();await load();toast('Transaction deleted')}

/* ---------- Analytics ---------- */
function bars(labels,series){const W=320,H=150,P=14,n=labels.length,all=series.flatMap(s=>s.v),mx=Math.max(0,...all),mn=Math.min(0,...all),rg=(mx-mn)||1,y=v=>P+(mx-v)/rg*(H-P*2),gw=(W-20)/n,bw=Math.min(18,gw/(series.length+1));
  let s=`<svg viewBox="0 0 ${W} ${H+14}" class="chart"><line x1="10" x2="${W-10}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>`;
  labels.forEach((l,i)=>{const x0=10+i*gw+(gw-bw*series.length)/2;series.forEach((se,j)=>{const v=se.v[i];s+=`<rect x="${x0+j*bw}" y="${Math.min(y(v),y(0))}" width="${bw-1}" height="${Math.max(Math.abs(y(v)-y(0)),v?1:0)}" rx="3" fill="${typeof se.c==='function'?se.c(v):se.c}"/>`});s+=`<text x="${10+i*gw+gw/2}" y="${H+10}" text-anchor="middle">${l}</text>`});return s+'</svg>'}
function line(labels,vals,color){const W=320,H=140,P=16,n=vals.length,mx=Math.max(...vals,1),x=i=>n>1?20+i*(W-40)/(n-1):W/2,y=v=>H-P-(v/mx)*(H-P*2),pts=vals.map((v,i)=>x(i)+','+y(v)).join(' ');
  return `<svg viewBox="0 0 ${W} ${H+14}" class="chart"><polygon points="${x(0)},${H-P} ${pts} ${x(n-1)},${H-P}" fill="${color}" opacity=".13"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${vals.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${color}"/>`).join('')}${labels.map((l,i)=>`<text x="${x(i)}" y="${H+10}" text-anchor="middle">${l}</text>`).join('')}</svg>`}
function donut(items){const tot=items.reduce((a,i)=>a+i.v,0);if(!tot)return'<p class="mut">No data for this period.</p>';let off=0;const C=2*Math.PI*40;
  const act=i=>i.id?` data-act="catx" data-id="${esc(i.id)}"`:'';
  const sg=items.map(i=>{const l=i.v/tot*C,s=`<circle r="40" cx="60" cy="60" fill="none" stroke="${i.c}" stroke-width="18" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"${act(i)}/>`;off+=l;return s}).join('');
  return `<div class="donut"><svg viewBox="0 0 120 120">${sg}</svg><div class="legend">${items.map(i=>`<div${act(i)}><i style="background:${i.c}"></i>${esc(i.n)}<b>${peso(i.v)}</b></div>`).join('')}</div></div>`}
function catTxSheet(cid){const N=S.range,end=S.month,start=addM(end,-(N-1)),k=cat(cid);
  const list=S.txs.filter(t=>t.type==='expense'&&t.categoryId===cid&&t.date.slice(0,7)>=start&&t.date.slice(0,7)<=end);
  const tot=list.reduce((a,t)=>a+t.amount,0),per=N===1?mName(end):mName(start)+' – '+mName(end);
  sheet(`<h2>${esc(k?.icon||'❓')} ${esc(k?.name||'Other')}</h2><p class="mut">${per} · ${list.length} transaction${list.length===1?'':'s'} · ${peso(tot)}</p>
  <div class="list">${list.map(txRow).join('')||'<p class="empty">No transactions in this period.</p>'}</div>
  <button class="btn block" data-act="cattx" data-id="${esc(cid)}">View all in Transactions</button>`)}
function vAna(){const N=S.range,end=S.month,start=addM(end,-(N-1)),L=S.txs.filter(t=>{const m=t.date.slice(0,7);return m>=start&&m<=end}),T=totals(L);
  const tn=Math.max(N,6),ms=[];for(let i=tn-1;i>=0;i--)ms.push(addM(end,-i));const per=ms.map(m=>totals(S.txs.filter(t=>t.date.startsWith(m)))),lb=ms.map(m=>MN[+m.slice(5)-1]);
  const ex={};L.filter(t=>t.type==='expense').forEach(t=>ex[t.categoryId]=(ex[t.categoryId]||0)+t.amount);
  const items=Object.entries(ex).sort((a,b)=>b[1]-a[1]).map(([id,v])=>({id,n:cat(id)?.name||'Other',v,c:cat(id)?.color||'#64748b'})),b=bal();
  return `<div class="top"><h1>Analytics</h1></div>
  <div class="ctl"><button data-act="pm">‹</button><b>${N===1?mName(end):mName(start)+' – '+mName(end)}</b><button data-act="nm">›</button></div>
  <div class="seg" style="margin-bottom:14px">${[[1,'Month'],[3,'3 mo'],[6,'6 mo'],[12,'12 mo']].map(r=>`<button class="${r[0]===N?'on':''}" data-act="rng" data-v="${r[0]}">${r[1]}</button>`).join('')}</div>
  <div class="stats"><div class="card"><small>Income</small><b class="in">${peso(T.i)}</b></div><div class="card"><small>Expenses</small><b class="warn">${T.e?'-'+peso(T.e):peso(0)}</b></div><div class="card"><small>Net</small><b class="${T.n>0?'in':T.n<0?'warn':''}">${peso(T.n)}</b></div></div>
  <div class="card"><h3 style="margin-top:0">Income vs expenses</h3>${bars(lb,[{c:'#16a34a',v:per.map(p=>p.i)},{c:'#ea580c',v:per.map(p=>p.e)}])}</div>
  <div class="card"><h3 style="margin-top:0">Expenses by category</h3>${donut(items)}</div>
  <div class="card"><h3 style="margin-top:0">Monthly net cash flow</h3>${bars(lb,[{c:v=>v>=0?'#0f766e':'#dc2626',v:per.map(p=>p.n)}])}</div>
  <div class="card"><h3 style="margin-top:0">Spending trend</h3>${line(lb,per.map(p=>p.e),'#ea580c')}</div>
  <div class="card"><h3 style="margin-top:0">Account balances</h3>${donut(S.accounts.filter(a=>b[a.id]>0).map(a=>({n:a.name,v:b[a.id],c:a.color})))}</div>
  <p class="mut">Transfers between your own accounts are not counted as income or expenses.</p>`}

/* ---------- Accounts ---------- */
const picker=(i,c,list,brands)=>(brands?`<div class="pick-lbl">Bank &amp; wallet icons</div><div class="pick">${Object.entries(BRANDS).map(([k,b])=>`<label title="${b.n}"><input type="radio" name="icon" value="${k}" ${k===i?'checked':''}><span class="br" style="background:${b.bg}">${brandHtml(k)}</span></label>`).join('')}</div><div class="pick-lbl">More icons</div>`:'')+`<div class="pick">${list.map(e=>`<label><input type="radio" name="icon" value="${e}" ${e===i?'checked':''}><span>${e}</span></label>`).join('')}</div><div class="pick">${COL.map(x=>`<label><input type="radio" name="color" value="${x}" ${x===c?'checked':''}><span style="background:${x}"></span></label>`).join('')}</div>`;
function vAcc(){const b=bal();return `<div class="top"><h1>Accounts</h1><button class="btn sm pri" data-act="newacc">+ Add</button></div>`+(S.accounts.length?`<div class="card list">${S.accounts.map(a=>`<div class="row" data-act="editacc" data-id="${a.id}">${ico(a.icon,a.color)}<div class="grow"><b>${esc(a.name)}</b><small>${esc(a.type)}${a.desc?' · '+esc(a.desc):''}</small></div><div class="amt">${peso(b[a.id])}<small>Started ${peso(a.initial)}</small></div></div>`).join('')}</div>`:'<p class="empty">No accounts yet. Add one to begin tracking.</p>')}
function accForm(a){a=a||{};sheet(`<h2>${a.id?'Edit':'New'} account</h2><form data-form="acc" data-id="${a.id||''}">
  <label>Name<input name="name" required maxlength="40" value="${esc(a.name)}" placeholder="e.g. GCash"></label>
  <label>Type<select name="type">${TYPES.map(t=>`<option ${t===(a.type||'Bank')?'selected':''}>${t}</option>`).join('')}</select></label>
  <label>Initial balance (₱)<input name="initial" inputmode="none" readonly data-pad="neg" value="${a.id?(a.initial/100).toFixed(2):'0.00'}"></label>
  <label>Description (optional)<input name="desc" maxlength="80" value="${esc(a.desc)}"></label>${picker(a.icon||'@gc',a.color||COL[0],EMO,1)}
  <div class="btns">${a.id?`<button type="button" class="btn danger" data-act="delacc" data-id="${a.id}">Delete</button>`:''}<button class="btn pri">Save</button></div></form>`)}
async function saveAcc(f){const d=Object.fromEntries(new FormData(f)),id=f.dataset.id,ini=toCents(d.initial);
  if(!d.name.trim())return toast('Enter an account name.');if(!Number.isFinite(ini))return toast('Enter a valid starting balance.');
  const a={id:id||uid(),name:d.name.trim(),type:d.type,initial:ini,desc:d.desc.trim(),icon:d.icon,color:d.color};
  if(id&&Ledger.balances(S.accounts.map(x=>x.id===id?a:x),S.txs)[id]<0&&!await confirmBox('This leaves the account below zero. Save anyway?','Save'))return;
  await DB.put('accounts',a);closeSheet();await load();toast('Account saved')}
async function delAcc(id){const a=acc(id),used=S.txs.filter(t=>t.accountId===id||t.toId===id),others=S.accounts.filter(x=>x.id!==id);
  if(!used.length){if(await confirmBox(`Delete "${a.name}"?`,'Delete',1)){await DB.del('accounts',id);closeSheet();await load();toast('Account deleted')}return}
  sheet(`<h2>Delete ${esc(a.name)}</h2><p>This account has ${used.length} transaction(s). Choose what happens to them:</p>
  ${others.length?`<form data-form="reassign" data-id="${id}"><label>Move them to<select name="to">${accOpts(others[0].id).replace(new RegExp(`<option value="${id}"[^>]*>.*?</option>`),'')}</select></label><button class="btn pri block">Move transactions, then delete</button></form><p class="mut">The starting balance moves too, so your total stays the same. Transfers between the two accounts are removed.</p>`:''}
  <button class="btn danger block" data-act="delall" data-id="${id}">Delete account and its transactions</button>`)}
async function doReassign(f){const id=f.dataset.id,to=f.elements.to.value,a=acc(id),b=acc(to),ops=[];
  S.txs.forEach(t=>{if(t.accountId!==id&&t.toId!==id)return;const n={...t};if(n.accountId===id)n.accountId=to;if(n.toId===id)n.toId=to;ops.push(n.type==='transfer'&&n.accountId===n.toId?['del','transactions',t.id]:['put','transactions',n])});
  ops.push(['put','accounts',{...b,initial:b.initial+a.initial}],['del','accounts',id]);await DB.batch(ops);closeSheet();await load();toast('Account removed, transactions moved')}
async function delAll(id){if(!await confirmBox('Permanently delete this account AND all its transactions? This cannot be undone.','Delete all',1))return;
  await DB.batch([...S.txs.filter(t=>t.accountId===id||t.toId===id).map(t=>['del','transactions',t.id]),['del','accounts',id]]);closeSheet();await load();toast('Account deleted')}

/* ---------- Settings & categories ---------- */
function catForm(c){const e=!!c.id;sheet(`<h2>${e?'Edit':'New'} ${c.type} category</h2><form data-form="cat" data-id="${c.id||''}" data-type="${c.type}"><label>Name<input name="name" required maxlength="30" value="${esc(c.name)}"></label>${picker(c.icon||CEMO[0],c.color||COL[0],CEMO)}
  <div class="btns">${e?`<button type="button" class="btn danger" data-act="delcat" data-id="${c.id}">Delete</button>`:''}<button class="btn pri">Save</button></div></form>`)}
async function saveCat(f){const d=Object.fromEntries(new FormData(f)),id=f.dataset.id,old=id&&cat(id);if(!d.name.trim())return toast('Enter a category name.');
  const same=S.cats.filter(c=>c.type===f.dataset.type),ord=old&&Number.isFinite(old.order)?old.order:Math.max(-1,...same.map((c,i)=>Number.isFinite(c.order)?c.order:i))+1;
  await DB.put('categories',{id:id||uid(),type:f.dataset.type,name:d.name.trim(),icon:d.icon,color:d.color,order:ord});closeSheet();await load();toast('Category saved')}
async function moveCat(id,dir){const c=cat(id);if(!c)return;
  const list=S.cats.filter(x=>x.type===c.type),i=list.findIndex(x=>x.id===id),j=i+dir;
  if(i<0||j<0||j>=list.length)return;
  [list[i],list[j]]=[list[j],list[i]];
  await DB.batch(list.map((x,k)=>['put','categories',{...x,order:k}]));await load()}
async function delCat(id){const n=S.txs.filter(t=>t.categoryId===id).length;if(n)return toast(`In use by ${n} transaction(s). Change those first.`);
  if(await confirmBox('Delete this category?','Delete',1)){await DB.del('categories',id);closeSheet();await load();toast('Category deleted')}}
const catList=ty=>{const l=S.cats.filter(c=>c.type===ty),cust=catSortMode()==='custom';return l.map((c,i)=>`<div class="row" data-act="editcat" data-id="${c.id}">${ico(c.icon,c.color)}<div class="grow"><b>${esc(c.name)}</b><small>${S.txs.filter(t=>t.categoryId===c.id).length} used</small></div>${cust?`<div class="mv"><button type="button" data-act="mvcat" data-id="${c.id}" data-d="-1" aria-label="Move ${esc(c.name)} up" ${i?'':'disabled'}>↑</button><button type="button" data-act="mvcat" data-id="${c.id}" data-d="1" aria-label="Move ${esc(c.name)} down" ${i<l.length-1?'':'disabled'}>↓</button></div>`:''}</div>`).join('')};
function vSet(){const th=localStorage.getItem('theme')||'auto',lb=S.meta.lastBackup,cs=catSortMode();
  return `<div class="top"><h1>Settings</h1></div>
  <div class="card"><h3 style="margin-top:0">Appearance</h3><select id="theme">${['auto','light','dark'].map(x=>`<option value="${x}" ${x===th?'selected':''}>${cap(x)}</option>`).join('')}</select></div>
  <div class="card"><h3 style="margin-top:0">Backup &amp; restore</h3><p class="mut">Last backup: ${lb?new Date(lb).toLocaleString('en-PH'):'never'}. Back up often, especially before clearing Safari data or deleting the app.</p>
  <button class="btn pri block" data-act="exp">Export backup (JSON)</button><label class="btn block" for="imp">Restore from backup (JSON)</label><button class="btn block" data-act="csv">Export transactions (CSV)</button></div>
  <div class="card"><div class="top" style="margin-bottom:10px"><h3 style="margin:0">Categories</h3><div class="seg" style="width:176px"><button type="button" class="${cs==='custom'?'on':''}" data-act="catsort" data-v="custom">Custom</button><button type="button" class="${cs==='used'?'on':''}" data-act="catsort" data-v="used">Most used</button></div></div>
  <p class="mut" style="margin-top:0">${cs==='used'?'Sorted automatically with your most used categories at the top.':'Use ↑ and ↓ to set your preferred category order.'}</p>
  <h3 style="margin-top:12px">Income categories</h3>${catList('income')}<button class="link" data-act="newcat" data-t="income">+ Add income category</button>
  <h3>Expense categories</h3>${catList('expense')}<button class="link" data-act="newcat" data-t="expense">+ Add expense category</button></div>
  <div class="card"><h3 style="margin-top:0">Privacy &amp; storage</h3><p class="mut">This is a manual tracker. It never connects to banks and sends nothing anywhere. Everything is stored only on this device. Clearing website data or deleting the app can erase your records, so keep backups.</p>
  <button class="btn danger block" data-act="erase">Erase all data</button></div>`}
function save(name,type,text){const file=new File([text],name,{type});
  if(/iPhone|iPad/.test(navigator.userAgent)&&navigator.canShare?.({files:[file]}))return navigator.share({files:[file]}).catch(()=>{});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}
async function exportJSON(){save('wallet-backup-'+today()+'.json','application/json',JSON.stringify({app:'personal-wallet',version:1,exported:new Date().toISOString(),accounts:S.accounts,transactions:S.txs,categories:S.cats},null,1));
  const v=new Date().toISOString();await DB.put('meta',{k:'lastBackup',v});S.meta.lastBackup=v;toast('Backup exported')}
function exportCSV(){const q=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  const rows=[['Date','Type','Account','To account','Category','Amount (PHP)','Notes']].concat(S.txs.map(t=>[fdate(t.date),t.type,acc(t.accountId)?.name,acc(t.toId)?.name,cat(t.categoryId)?.name,(t.amount/100).toFixed(2),t.note]));
  save('wallet-transactions-'+today()+'.csv','text/csv','\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n'));toast('CSV exported')}
async function importFile(file){if(!file)return;let d;try{d=JSON.parse(await file.text())}catch{return toast('That file is not valid JSON.')}
  const err=Ledger.validateBackup(d);if(err)return toast(err);
  if(!await confirmBox(`Replace ALL current data with this backup (${d.accounts.length} accounts, ${d.transactions.length} transactions, ${d.categories.length} categories)? Export a backup of your current data first if unsure.`,'Replace data',1))return;
  const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:COL[0],s=(v,n)=>String(v??'').slice(0,n);
  await DB.replaceAll({accounts:d.accounts.map(a=>({id:a.id,name:s(a.name,40),type:s(a.type||'Other',20),initial:a.initial,desc:s(a.desc,80),icon:s(a.icon||'🏦',8),color:hex(a.color)})),
    categories:d.categories.map((c,i)=>({id:c.id,type:c.type,name:s(c.name,30),icon:s(c.icon||'📦',8),color:hex(c.color),order:Number.isFinite(c.order)?c.order:i})),
    transactions:d.transactions.map(t=>({id:t.id,type:t.type,amount:t.amount,accountId:t.accountId,toId:t.toId,categoryId:t.categoryId,date:t.date,note:s(t.note,120),created:t.created||0}))});
  await load();toast('Backup restored')}
async function erase(){if(!await confirmBox('Erase ALL accounts, transactions and categories from this device? This cannot be undone.','Erase everything',1))return;
  await DB.batch([['clear','accounts'],['clear','transactions'],['clear','categories'],...DEFCATS.map(c=>['put','categories',c])]);await load();toast('All data erased')}

/* ---------- On-screen numpad ---------- */
const PAD={inp:null,fresh:false};
function openPad(inp){clearTimeout(padT);if(PAD.inp)PAD.inp.classList.remove('act');PAD.inp=inp;PAD.fresh=true;inp.classList.add('act');const neg=inp.dataset.pad==='neg',p=$('#pad');
  p.innerHTML=`<div class="pk">${['1','2','3','4','5','6','7','8','9','.','0','⌫'].map(k=>`<button type="button" data-k="${k}">${k}</button>`).join('')}${neg?'<button type="button" data-k="±">±</button>':''}<button type="button" class="ok" data-k="ok" style="grid-column:span ${neg?2:3}">Done</button></div>`;
  openOverlay(p,padT);document.body.classList.add('pad-on');setTimeout(()=>inp.scrollIntoView({block:'center',behavior:'smooth'}),50)}
function closePad(){const i=PAD.inp;if(!i)return;let v=i.value;i.value=v===''||v==='-'||!isFinite(parseFloat(v))?'':parseFloat(v).toFixed(2);
  i.classList.remove('act');PAD.inp=null;const p=$('#pad');p.classList.remove('is-open');document.body.classList.remove('pad-on');
  clearTimeout(padT);padT=setTimeout(()=>p.classList.remove('on'),210);updateTxBal(i.closest('form[data-form=tx]'))}
function padKey(k){const i=PAD.inp;if(!i)return;let v=i.value;if(k==='ok')return closePad();
  if(k==='±'){v=v.startsWith('-')?v.slice(1):'-'+v}
  else if(k==='⌫'){v=v.slice(0,-1)}
  else{if(PAD.fresh)v='';
    if(k==='.'){if(v.includes('.'))return;if(v===''||v==='-')v+='0'}
    else{if(/\.\d\d$/.test(v))return;if(v==='0'||v==='-0')v=v.slice(0,-1)}
    if(v.replace(/\D/g,'').length>12)return;v+=k}
  PAD.fresh=false;i.value=v;updateTxBal(i.closest('form[data-form=tx]'))}

/* ---------- Events ---------- */
const A={
  nav:d=>{S.tab=d.v;render();scrollTo(0,0)},close:closeSheet,
  toggdd:d=>{const dd=$(`#sheet .acc-dd[data-dd="${d.k}"]`),was=dd?.classList.contains('open');document.querySelectorAll('.acc-dd.open').forEach(x=>x.classList.remove('open'));if(dd&&!was)dd.classList.add('open')},
  pickacc:d=>{const f=$('#sheet form[data-form=tx]'),inp=f?.elements[d.k==='to'?'toId':'accountId'];if(!inp)return;inp.value=d.id;document.querySelectorAll('.acc-dd.open').forEach(x=>x.classList.remove('open'));updateTxBal(f)},
  pickcat:d=>{const f=$('#sheet form[data-form=tx]'),dd=f?.querySelector('[data-dd=cat]'),c=cat(d.id);if(!dd||!c)return;
    f.elements.categoryId.value=c.id;dd.querySelector('[data-aico=cat]').innerHTML=catIco(c,'sel');dd.querySelector('[data-anm=cat]').textContent=c.name;
    dd.querySelectorAll('.acc-opt').forEach(o=>{const on=o.dataset.id===c.id;o.classList.toggle('on',on);o.querySelector('.chk').textContent=on?'✓':''});dd.classList.remove('open')},
  txamt:()=>{const f=$('#sheet form[data-form=tx]');f?.elements.note?.blur()},
  newtx:d=>{if(!S.accounts.length)return toast('Add an account first.');if(d.t==='transfer'&&S.accounts.length<2)return toast('You need two accounts to make a transfer.');txForm({type:d.t})},
  tx:d=>txDetail(d.id),edittx:d=>txForm(S.txs.find(t=>t.id===d.id)),deltx:d=>delTx(d.id),
  newacc:()=>accForm(),editacc:d=>accForm(acc(d.id)),delacc:d=>delAcc(d.id),delall:d=>delAll(d.id),
  newcat:d=>catForm({type:d.t}),editcat:d=>catForm(cat(d.id)),delcat:d=>delCat(d.id),mvcat:d=>moveCat(d.id,+d.d),catsort:d=>{localStorage.setItem('catSort',d.v);sortCats();render()},
  filt:txFilterSheet,clrf:()=>{S.f={q:'',type:'',acc:'',cat:'',from:'',to:'',group:'day'};closeSheet();render()},
  txtype:d=>{S.f.type=S.f.type===d.v?'':d.v;render()},
  pm:()=>{S.month=addM(S.month,-1);render()},nm:()=>{S.month=addM(S.month,1);render()},rng:d=>{S.range=+d.v;render()},
  catx:d=>catTxSheet(d.id),cattx:d=>{Object.assign(S.f,{q:'',type:'expense',acc:'',cat:d.id,from:'',to:''});closeSheet();S.tab='tx';render();scrollTo(0,0)},
  exp:exportJSON,csv:exportCSV,erase
};
document.addEventListener('click',e=>{const t=e.target;if(!t.closest('.acc-dd'))document.querySelectorAll('.acc-dd.open').forEach(x=>x.classList.remove('open'));const tk=t.closest('[data-tk]');if(tk)return txPadKey(tk.dataset.tk);const k=t.closest('#pad [data-k]');if(k)return padKey(k.dataset.k);const pi=t.closest('input[data-pad]');if(pi)return openPad(pi);if(!t.closest('#pad'))closePad(true);const el=t.closest('[data-act]');if(el)A[el.dataset.act]?.(el.dataset)});
document.addEventListener('submit',e=>{const f=e.target,h={tx:saveTx,acc:saveAcc,cat:saveCat,reassign:doReassign,filt:applyFilters}[f.dataset.form];if(h){e.preventDefault();closePad(true);h(f)}});
document.addEventListener('change',e=>{const el=e.target,f=el.closest('form[data-form=tx]');
  if(f&&el.name==='type')syncTx(f);
  else if(f&&(el.name==='accountId'||el.name==='toId'))updateTxBal(f);
  if(el.id==='txType'){S.f.type=el.value;render()}
  if(el.id==='theme'){localStorage.setItem('theme',el.value);applyTheme()}
  if(el.id==='imp'){importFile(el.files[0]).finally(()=>{el.value=''})}});
document.addEventListener('input',e=>{if(e.target.name==='amount')updateTxBal(e.target.closest('form[data-form=tx]'))});
document.addEventListener('touchstart',()=>{},{passive:true});
['#sheet','#dlg','#pad'].forEach(s=>{const el=$(s);
  el.addEventListener('touchstart',e=>{if(e.touches?.length){touchX=e.touches[0].clientX;touchY=e.touches[0].clientY}},{passive:true});
  el.addEventListener('touchmove',guardTouch,{passive:false})});
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',applyTheme);
(async()=>{applyTheme();try{await DB.open()}catch{$('#app').innerHTML='<p class="empty">Storage is unavailable. Open this page in Safari (not Private mode).</p>';return}
  if(!(await DB.all('meta')).some(m=>m.k==='seeded'))await DB.batch([...DEFCATS.map(c=>['put','categories',c]),['put','meta',{k:'seeded',v:1}]]);
  S.month=today().slice(0,7);navigator.storage?.persist?.();await load();
  if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js').catch(()=>{})})();
