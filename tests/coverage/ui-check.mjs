import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,tenderCost} from '../../src/economy.ts';

test('orchard entry buys once, accrues glow, persists, and rekindles only after confirmation',async()=>{
 const key='lantern-orchard-v1',seeded=fresh(1000);
 seeded.glow=25000;seeded.run=25000;seeded.lifetime=25000;seeded.tenders[0]=9;
 const store=new Map([[key,JSON.stringify(seeded)]]),nodes=new Map(),timers=[];
 let now=2000,denied=false,dialogs=0,removed=0;
 class E {
  children=[];events={};parts=new Map();style={};classList={toggle(){}};
  append(n){this.children.push(n);}
  querySelector(s){if(!this.parts.has(s))this.parts.set(s,new E());return this.parts.get(s);}
  addEventListener(k,f){this.events[k]=f;}
  emit(k){this.events[k]?.();}
  showModal(){dialogs++;}
  remove(){removed++;}
 }
 const el=id=>{if(!nodes.has(id))nodes.set(id,new E());return nodes.get(id);};
 const saved=()=>JSON.parse(store.get(key));
 const document=Object.assign(new E(),{hidden:false,getElementById:el,querySelector:s=>el(s.slice(1)),createElement:()=>new E()});
 const originalNow=Date.now, timeout=globalThis.setTimeout,interval=globalThis.setInterval;
 Date.now=()=>now;
 Object.assign(globalThis,{document,window:new E(),localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){if(denied)throw new Error('quota');store.set(k,v);}},setTimeout(fn){fn();},setInterval(fn){timers.push(fn);}});
 try{
   await import('../../src/main.ts');
   assert.match(el('status').textContent,/Welcome back.*gathered/);
   assert.equal(el('tender-total').textContent,'9 tenders');
   el('save').onclick();assert.match(el('status').textContent,/Orchard saved/);
   const before=saved();
   el('tenders').children[0].onclick();
   assert.equal(saved().glow,before.glow-tenderCost(before,0));
   assert.equal(saved().tenders[0],10);assert.equal(el('tender-total').textContent,'10 tenders');
   assert.match(el('grove-note').textContent,/hums/);
   el('improvements').children[0].onclick();
   assert.equal(saved().improvements[0],true);
   assert.match(el('improvements').children[0].querySelector('b').textContent,/Woven in/);
   const bought=saved();el('improvements').children[0].onclick();assert.deepEqual(saved(),bought);
   el('gather').onclick();assert.equal(removed,1);
   now=7000;timers[0]();timers[1]();assert.ok(saved().glow>bought.glow);
   el('rekindle').onclick();assert.equal(dialogs,1);
   assert.match(el('exchange').textContent,/Keep 2 new embers/);
   el('confirm').emit('close');assert.equal(saved().seasons,0);
   el('rekindle').onclick();el('confirm').returnValue='confirm';el('confirm').emit('close');
   assert.equal(saved().seasons,1);assert.equal(saved().embers,2);assert.equal(saved().glow,0);
   assert.ok(saved().lifetime>=seeded.lifetime);assert.deepEqual(saved().tenders,[0,0,0,0,0]);
   assert.equal(el('tender-total').textContent,'0 tenders');
   el('rekindle').onclick();assert.equal(dialogs,2);
   document.hidden=true;document.emit('visibilitychange');assert.equal(saved().seasons,1);
   document.hidden=false;document.emit('visibilitychange');
   denied=true;window.emit('pagehide');assert.match(el('status').textContent,/Could not save/);
 } finally {
   Date.now=originalNow;globalThis.setTimeout=timeout;globalThis.setInterval=interval;
   for(const k of ['document','window','localStorage'])delete globalThis[k];
 }
});
