'use strict';
/* db.js — IndexedDB storage + pure ledger rules (balances are always computed, never stored). */
const DB={
  db:null,
  open(){return new Promise((res,rej)=>{const r=indexedDB.open('personal-wallet',1);
    r.onupgradeneeded=()=>{const d=r.result;['accounts','transactions','categories'].forEach(s=>d.createObjectStore(s,{keyPath:'id'}));d.createObjectStore('meta',{keyPath:'k'})};
    r.onsuccess=()=>{this.db=r.result;res()};r.onerror=()=>rej(r.error)})},
  all(s){return new Promise((res,rej)=>{const q=this.db.transaction(s).objectStore(s).getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})},
  // ops: [['put'|'del'|'clear', store, value|id]] — all applied in ONE atomic transaction
  batch(ops){const st=[...new Set(ops.map(o=>o[1]))];return new Promise((res,rej)=>{const t=this.db.transaction(st,'readwrite');
    ops.forEach(([op,s,v])=>{const o=t.objectStore(s);op==='put'?o.put(v):op==='del'?o.delete(v):o.clear()});
    t.oncomplete=()=>res();t.onerror=t.onabort=()=>rej(t.error)})},
  put(s,v){return this.batch([['put',s,v]])},
  del(s,id){return this.batch([['del',s,id]])},
  replaceAll(d){return this.batch([['clear','accounts'],['clear','transactions'],['clear','categories'],
    ...d.accounts.map(x=>['put','accounts',x]),...d.transactions.map(x=>['put','transactions',x]),...d.categories.map(x=>['put','categories',x])])}
};
const Ledger={
  // amounts are integer centavos
  effect(t){return t.type==='income'?[[t.accountId,t.amount]]:t.type==='expense'?[[t.accountId,-t.amount]]:[[t.accountId,-t.amount],[t.toId,t.amount]]},
  balances(accs,txs){const b={};accs.forEach(a=>b[a.id]=a.initial);txs.forEach(t=>Ledger.effect(t).forEach(([id,d])=>{if(id in b)b[id]+=d}));return b},
  validate(t,accs,cats){
    if(!['income','expense','transfer'].includes(t.type))return'Choose a transaction type.';
    if(!Number.isInteger(t.amount)||t.amount<=0||t.amount>1e13)return'Enter an amount greater than zero.';
    if(!/^\d{4}-\d{2}-\d{2}$/.test(t.date||'')||isNaN(new Date(t.date)))return'Enter a valid date.';
    if(!accs.some(a=>a.id===t.accountId))return'Choose an account.';
    if(t.type==='transfer'){if(!accs.some(a=>a.id===t.toId))return'Choose a destination account.';if(t.toId===t.accountId)return'Source and destination must be different.'}
    else if(!cats.some(c=>c.id===t.categoryId&&c.type===t.type))return'Choose a category.';
    return null},
  validateBackup(d){
    if(!d||d.app!=='personal-wallet'||!Array.isArray(d.accounts)||!Array.isArray(d.transactions)||!Array.isArray(d.categories))return'This is not a Personal Wallet backup file.';
    const A=new Set(),C=new Set(),T=new Set();
    for(const a of d.accounts){if(!a||typeof a.id!=='string'||!a.id||typeof a.name!=='string'||!Number.isInteger(a.initial))return'Backup has an invalid account.';if(A.has(a.id))return'Backup has a duplicate account.';A.add(a.id)}
    for(const c of d.categories){if(!c||typeof c.id!=='string'||!c.id||typeof c.name!=='string'||!['income','expense'].includes(c.type))return'Backup has an invalid category.';if(C.has(c.id))return'Backup has a duplicate category.';C.add(c.id)}
    for(const t of d.transactions){if(!t||typeof t.id!=='string'||!t.id||T.has(t.id))return'Backup has an invalid or duplicate transaction.';T.add(t.id);const e=Ledger.validate(t,d.accounts,d.categories);if(e)return'Backup has a bad transaction: '+e}
    return null}
};
if(typeof module!=='undefined')module.exports={Ledger};
