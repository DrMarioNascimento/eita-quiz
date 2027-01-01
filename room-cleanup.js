// A hora exata ainda pertence à partida. Confirmar com o timestamp do
// servidor depois de bloquear novas entradas, respostas e sinais de presença.
const HOUR=3600000;
const time=t=>t?.toMillis?.() || 0;
const stale=(room,now)=>time(room.createdAt)>0 && Math.max(time(room.createdAt),time(room.activityAt))<now-HOUR;

export function roomCleanup(fs,db){
 const {collection,query,where,orderBy,limit,startAfter,getDocsFromServer,getDocFromServer,
        runTransaction,serverTimestamp,deleteField}=fs;
 const same=(room,uid,expiry)=>room?.owner===uid && room.expiresAt?.isEqual(expiry);
 const transaction=(ref,test,write)=>runTransaction(db,async tx=>{
  const room=(await tx.get(ref)).data();
  if(!test(room))return false;
  write(tx);
  return true;
 });
 async function recent(ref,now){
  const fields=[['members','joinedAt'],['members','lastSeen'],['answers','submittedAt']];
  const results=await Promise.all(fields.map(async ([name,key])=>{
   const page=await getDocsFromServer(query(collection(ref,name),orderBy(key,'desc'),limit(1)));
   return page.docs.some(d=>time(d.data()[key])>=now-HOUR);
  }));
  return results.some(Boolean);
 }
 // Não deixar que um lote de outra aba afete uma sala criada com o mesmo código.
 async function remove(ref,uid,expiry,lock){
  const locked=d=>same(d,uid,expiry) && (lock?lock.isEqual(d.cleanupAt):d.status==='closed');
  for(const name of ['answers','members']){
   for(;;){
    const page=await getDocsFromServer(query(collection(ref,name),limit(100)));
    if(page.empty)break;
    if(!await transaction(ref,locked,tx=>page.docs.forEach(d=>tx.delete(d.ref))))return false;
    if(page.size<100)break;
   }
  }
  return transaction(ref,locked,tx=>tx.delete(ref));
 }
 async function expire(snap,uid){
  const ref=snap.ref,first=snap.data(),expiry=first.expiresAt;
  if(!same(first,uid,expiry))return false;
  if(first.status==='closed')return remove(ref,uid,expiry);
  if(!first.cleanupAt){
   if(!stale(first,Date.now()) || await recent(ref,Date.now()))return false;
   const ok=await transaction(ref,d=>same(d,uid,expiry)&&!d.cleanupAt&&d.status!=='closed'&&stale(d,Date.now()),
     tx=>tx.update(ref,{cleanupAt:serverTimestamp()}));
   if(!ok)return false;
  }
  const room=(await getDocFromServer(ref)).data();
  if(!same(room,uid,expiry)||!time(room.cleanupAt))return false;
  const lock=room.cleanupAt,cut=time(lock);
  if(!stale(room,cut)||await recent(ref,cut)){
   await transaction(ref,d=>same(d,uid,expiry)&&lock.isEqual(d.cleanupAt),
     tx=>tx.update(ref,{cleanupAt:deleteField(),activityAt:serverTimestamp()}));
   return false;
  }
  return remove(ref,uid,expiry,lock);
 }
 async function sweep(uid,skip=''){
  if(!uid)return 0;
  let after,count=0;
  do{
   const page=await getDocsFromServer(query(collection(db,'rooms'),where('owner','==',uid),
     ...(after?[startAfter(after)]:[]),limit(25)));
   for(const room of page.docs){
    if(room.id===skip)continue;
    try{if(await expire(room,uid))count++;}
    catch(e){console.warn('Limpeza pendente para o próximo acesso.',e.code);}
   }
   after=page.size===25?page.docs[24]:null;
  }while(after);
  return count;
 }
 async function close(ref,uid,expiry){
  const ok=await transaction(ref,d=>same(d,uid,expiry)&&!d.cleanupAt,
   tx=>tx.update(ref,{status:'closed',question:null,result:null,groups:[],participants:[]}));
  if(ok)await remove(ref,uid,expiry);
 }
 function watch(ref,uid,expiry){
  const timer=setInterval(()=>{
   transaction(ref,d=>same(d,uid,expiry)&&d.status!=='closed'&&!d.cleanupAt,
    tx=>tx.update(ref,{activityAt:serverTimestamp()}))
   .then(ok=>{if(!ok)clearInterval(timer);}).catch(()=>{});
  },300000);
  return ()=>clearInterval(timer);
 }
 return {sweep,watch,close};
}
