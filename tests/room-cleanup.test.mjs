import {test} from 'node:test';
import assert from 'node:assert/strict';
import {roomCleanup} from '../room-cleanup.js';

function fixture(age,{pulse=0,other=false,late=false}={}){
 const stamp=ms=>({toMillis:()=>ms,isEqual:t=>t?.toMillis()===ms});
 const now=Date.now(),ref={id:'123456'},expiresAt=stamp(now+10000000);
 let room={createdAt:stamp(now-age),owner:other?'outro':'mestre',expiresAt,status:'waiting'};
 const snap={data:()=>room,id:ref.id,ref};
 const fs={
  query:(...a)=>a,where:()=>{},orderBy:()=>{},limit:()=>{},collection:(_,name)=>name,
  getDocFromServer:async()=>snap,serverTimestamp:()=>stamp(now),deleteField:()=>undefined,
  getDocsFromServer:async ([name])=>{
   const docs=name==='rooms'?[snap]:name==='members'&&(pulse||late&&room?.cleanupAt)?[{data:()=>({lastSeen:stamp(now-pulse)})}]:[];
   return {docs,size:docs.length,empty:!docs.length};
  },
  runTransaction:async (_,run)=>run({get:async()=>snap,update:(_,p)=>Object.assign(room,p),delete:()=>{room=undefined;}})
 };
 return {sweep:()=>roomCleanup(fs,{}).sweep('mestre'),get:()=>room};
}
test('uma hora exata preserva a sala e um milissegundo a mais permite limpeza',async t=>{
 t.mock.timers.enable({apis:['Date'],now:100000000});
 for(const age of [3599999,3600000,3600001]){
  const room=fixture(age);
  assert.equal(await room.sweep(),Number(age>3600000));
  assert.equal(!!room.get(),age<=3600000);
 }
});
test('sinal antes ou durante a limpeza e sala alheia são preservados',async()=>{
 for(const opts of [{pulse:400},{other:true},{late:true}]){
  const room=fixture(7200000,opts);
  assert.equal(await room.sweep(),0);
  assert.ok(room.get());
  assert.equal(room.get().cleanupAt,undefined);
 }
});
