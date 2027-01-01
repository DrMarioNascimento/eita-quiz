import {db,identifyTeacher,currentTeacher,getDocFromServer,observeTeacher,doc,collection,updateDoc,getDocs,onSnapshot,runTransaction,serverTimestamp,Timestamp,query,where} from './cloud.js?v=atividade1';
import {questionPayload,createRoomWriter} from './room-protocol.js';
import * as fs from './cloud.js?v=atividade1';
import {roomCleanup} from './room-cleanup.js';
const cleanup=roomCleanup(fs,db);
let stopWatch,expiry;
const byId=id=>document.getElementById(id);
let room=null,uid=null,roster=[],round=0,unsub=null,closing=false;
const writer=createRoomWriter((target,data)=>{const patch={...data,activityAt:serverTimestamp()};return window.EitaConnectionMetrics?window.EitaConnectionMetrics.measure('estado da sala',patch,()=>updateDoc(target,patch)):updateDoc(target,patch);});
function publish(patch){
 const target=room;
 if(!target||closing)return Promise.resolve();
 return writer.send(target,patch,()=>target===room&&!closing);
}
const notice=text=>byId('roomNotice').textContent=text;
function report(error){
 console.error(error);
 const messages={'auth/popup-blocked':'O navegador bloqueou o Google. Permita pop-ups para este site e tente novamente.','auth/popup-closed-by-user':'Login cancelado. Clique em Abrir sala com Google para tentar de novo.','auth/unauthorized-domain':'Abra pelo endereço https://eita-quiz.web.app/ para entrar com Google.','auth/operation-not-allowed':'Ative o Google no Authentication do projeto Eita Quiz.'};
 notice(({'permission-denied':'O servidor recusou a operação. Confira se as regras do Firestore foram publicadas.'})[error.code]||messages[error.code]||'Não foi possível conectar. Confira a internet e tente novamente.');
}
function openRoomQr(){
 byId('qrRoomCode').textContent=room.id;
 byId('roomQr').innerHTML=window.MosaicoQR.svg(byId('roomLink').href,{nivel:'M',margem:4,rotulo:'QR Code de entrada na sala',fundo:'#ffffff',tinta:'#05070c'});
 byId('roomQrDialog').showModal();
}
const api={active:false,
 async begin(q,squads,mode){
   const nextRound=++round;
   await publish(()=>questionPayload(q,squads,mode,roster,nextRound,Timestamp.fromMillis(Date.now()+q.time*1000)));
 },
 async finish(){
   await publish({status:'resolving',paused:false,question:null});
   const result=await getDocs(query(collection(room,'answers'),where('round','==',round)));
   const byUid=new Map(roster.map(person=>[person.uid,person.name]));
   const answers=new Map();result.forEach(answer=>{const data=answer.data(),name=byUid.get(data.uid);if(name)answers.set(name,data.choice);});return answers;
 },
 result(result){if(room)publish({status:result.bossLife<=0||result.teamLife<=0?'ended':'result',question:null,result}).catch(report);},
 pause(paused,remaining){if(room)publish({paused,deadline:Timestamp.fromMillis(Date.now()+remaining*1000)}).catch(report);},
 reset(){if(room)publish({status:'waiting',paused:false,result:null,question:null,participants:[]}).catch(report);}
};
window.eitaOnline=api;
// 20/10/2026: liga a tela à sala (nova ou retomada depois de recarregar a página).
const SALA='eita-sala-sessao';
async function faxina(me){
 try{await cleanup.sweep(me,room?.id);}
 catch(e){console.warn('Limpeza pendente para o próximo acesso.',e.code);}
}
function attach(retomada,lastRound=0){
  closing=false;window.EitaConnectionMetrics?.reset();api.active=true;round=lastRound;window.eitaGame.reset();
  try{sessionStorage.setItem(SALA,room.id);}catch(e){}
  stopWatch?.();stopWatch=cleanup.watch(room,uid,expiry);
  byId('createRoom').disabled=true;
  byId('roomDetails').hidden=false;byId('roomCode').textContent='Código: '+room.id;
  // mesmo endereço de quem conduz (eita.drmarionascimento.com.br ou eita-quiz.web.app)
  const link=new URL('aluno.html',location.protocol==='https:'?location.href:'https://eita-quiz.web.app/');
  link.searchParams.set('sala',room.id);byId('roomLink').href=link.href;
  if(!retomada)openRoomQr();
  document.querySelector('header small').textContent='Sala online · respostas reais';
  notice(retomada?'Sala '+room.id+' retomada. Quem já tinha entrado continua na sala; a partida recomeça do início.':'Compartilhe o link ou o código. Espere todos entrarem antes de iniciar.');
  unsub=onSnapshot(collection(room,'members'),snapshot=>{
   const members=snapshot.docs.map(d=>({uid:d.id,...d.data()}));
   if(!window.eitaGame.isLocked()){
    roster=members.map(p=>({...p,name:p.name+' · '+p.uid.slice(0,4)}));window.eitaGame.setRoster(roster);
   }
   byId('roomRoster').textContent=members.length+' participante(s) na sala';byId('qrRoster').textContent=byId('roomRoster').textContent;
  },report);
}
async function resume(){
  const me=await currentTeacher();if(!me)return;
  await faxina(me);
  let code=null;try{code=sessionStorage.getItem(SALA);}catch(e){}
  if(!code||room)return;
  try{

   const candidate=doc(db,'rooms',code),snap=await getDocFromServer(candidate);
   const d=snap.exists()?snap.data():null;
   if(!d||d.cleanupAt||d.owner!==me||d.status==='closed'||d.expiresAt.toMillis()<Date.now()){sessionStorage.removeItem(SALA);return;}
   if(room)return;
   uid=me;expiry=d.expiresAt;room=candidate;attach(true,d.round);
  }catch(e){console.error(e);}
}
byId('createRoom').onclick=async()=>{
 if(location.protocol!=='https:'&&location.hostname!=='localhost'){notice('Abra https://eita-quiz.web.app/ para criar a sala online.');return;}
 byId('createRoom').disabled=true;notice('Entrando com Google…');
 try{
  uid=await identifyTeacher();
  await initial; if(room)return;
  await faxina(uid);
  notice('Criando sala…');
  expiry=Timestamp.fromMillis(Date.now()+86400000);
  for(let attempt=0;attempt<5;attempt++){
   const bytes=crypto.getRandomValues(new Uint32Array(1));const code=String(100000+bytes[0]%900000);const candidate=doc(db,'rooms',code);
   try{await runTransaction(db,async tx=>{const existing=await tx.get(candidate);if(existing.exists())throw new Error('collision');tx.set(candidate,{owner:uid,status:'waiting',round:0,question:null,result:null,paused:false,deadline:Timestamp.now(),createdAt:serverTimestamp(),expiresAt:expiry,activityAt:serverTimestamp(),participants:[],groups:[],mode:'individual'});});room=candidate;break;}catch(e){if(e.message!=='collision')throw e;}
  }
  if(!room)throw new Error('Não foi possível gerar código');
  attach(false);

 }catch(e){report(e);byId('createRoom').disabled=false;}
};
byId('copyRoom').onclick=async()=>{try{await navigator.clipboard.writeText(byId('roomLink').href);notice('Link copiado!');}catch(e){notice('Copie o endereço do link dos participantes.');}};
byId('closeRoom').onclick=async()=>{
 const target=room;if(!target)return;
 byId('closeRoom').disabled=true;notice('Encerrando e apagando os dados da sala…');
 stopWatch?.();closing=true;api.active=false;window.eitaGame.reset();
 unsub?.();unsub=null;try{sessionStorage.removeItem(SALA);}catch(e){}
 try{await writer.flush();await cleanup.close(target,uid,expiry);notice('Sala encerrada. Nenhum dado dos participantes ficou guardado.');}
 catch(e){
  console.error(e);
  notice('Não foi possível confirmar a limpeza. Ao voltar com a mesma conta, salas fechadas ou inativas há mais de uma hora serão verificadas de novo.');
 }
 room=null;api.active=false;roster=[];window.eitaGame.setRoster([]);document.querySelector('header small').textContent='Abra uma sala para começar';byId('roomDetails').hidden=true;byId('createRoom').disabled=false;byId('closeRoom').disabled=false;
};

byId('showRoomQr').onclick=openRoomQr;
byId('dismissRoomQr').onclick=()=>byId('roomQrDialog').close();

observeTeacher(authorized=>{
 window.eitaTeacherAuthorized=authorized;
 byId('teacherTools').hidden=!authorized;
 byId('edit').disabled=!authorized||window.eitaGame.isLocked();
 if(!authorized)byId('editor').close();
});
const initial=resume().catch(report);
