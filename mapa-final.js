/* Mapa final. Mantém somente totais desta batalha na memória desta aba. */
((root)=>{
 'use strict';
 const label=(s,n)=>String(s??'').trim().slice(0,n);
 const pct=(n,d)=>d>0?n/d*100:0;
 const formatPct=(n,d)=>d>0?Math.round(pct(n,d))+'%':'—';
 const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 function resumir({pergunta,participantes,respostas,meta,morteSubita}){
  if(!pergunta||!Array.isArray(pergunta.a)||pergunta.a.length!==4)return null;
  const alternativas=[0,0,0,0];
  let semResposta=0;
  for(const participante of participantes){
   const n=respostas?.get(participante);
   if(Number.isInteger(n)&&n>=0&&n<4)alternativas[n]++;
   else semResposta++;
  }
  const elegiveis=participantes.length,respondidas=elegiveis-semResposta;
  const correta=pergunta.correct;
  const acertos=alternativas[correta]??0;
  return {
   enunciado:label(pergunta.q,600),
   tema:label(pergunta.theme,80),
   opcoes:pergunta.a.map(x=>label(x,240)),
   explicacao:label(pergunta.explain,800),
   fonte:label(pergunta.source|| (pergunta.sourcePage?'Cardio.pdf, página '+pergunta.sourcePage:''),160),
   alternativas,correta,acertos,erros:respondidas-acertos,semResposta,elegiveis,respondidas,meta,morteSubita:!!morteSubita
  };
 }
 function temasParaRadar(rodadas){
  const temas=new Map();
  for(const r of rodadas){
   const nome=r.tema;
   if(!nome||/^sem tema$/i.test(nome)||!r.respondidas)continue;
   const chave=nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
   const x=temas.get(chave)||{nome,perguntas:0,acertos:0,respondidas:0,semResposta:0};
   x.perguntas++;x.acertos+=r.acertos;x.respondidas+=r.respondidas;x.semResposta+=r.semResposta;temas.set(chave,x);
  }
  const lista=[...temas.values()].filter(x=>x.perguntas>=2);
  return lista.length>=3&&lista.length<=8?lista:[];
 }
 function radar(temas){
  if(!temas.length)return '';
  const point=(i,raio)=>{
   const ang=(i/temas.length)*Math.PI*2-Math.PI/2;
   return [145+raio*Math.cos(ang),127+raio*Math.sin(ang)].map(n=>n.toFixed(2));
  };
  const poly=f=>temas.map((x,i)=>point(i,f(x)).join(',')).join(' ');
  const aros=[.25,.5,.75,1].map(f=>'<polygon points="'+poly(()=>88*f)+'" class="mapa-radar-grade"/>').join('');
  const eixos=temas.map((t,i)=>{
   const [x,y]=point(i,88),[lx,ly]=point(i,106),[dx,dy]=point(i,88*pct(t.acertos,t.respondidas)/100);
   return '<line x1="145" y1="127" x2="'+x+'" y2="'+y+'" class="mapa-radar-grade"/>'+
    '<circle cx="'+dx+'" cy="'+dy+'" r="3.5" class="mapa-radar-ponto"/>'+
    '<text x="'+lx+'" y="'+ly+'" dominant-baseline="central" text-anchor="middle">'+(i+1)+'</text>';
  }).join('');
  return '<details class="mapa-radar"><summary><strong>Radar por assunto</strong></summary>'+
   '<p>Escala de 0 a 100%. Considera os acertos entre as respostas enviadas, não entre todos os presentes. Só entram assuntos com pelo menos duas perguntas respondidas.</p>'+
   '<svg aria-hidden="true" viewBox="0 0 290 254">'+aros+'<polygon points="'+poly(x=>88*pct(x.acertos,x.respondidas)/100)+'" class="mapa-radar-forma"/>'+eixos+'</svg>'+
   '<ol class="mapa-radar-legenda">'+temas.map(t=>'<li><strong>'+esc(t.nome)+'</strong> '+formatPct(t.acertos,t.respondidas)+' · '+t.acertos+'/'+t.respondidas+' respostas certas em '+t.perguntas+' perguntas</li>').join('')+'</ol></details>';
 }
 function barras(r,i){
  const nome=r.morteSubita?'Morte súbita':'Pergunta '+(i+1);
  const bateu=r.elegiveis>0&&r.acertos>=r.meta;
  const segmentos=[['acerto',r.acertos],['erro',r.erros],['falta',r.semResposta]];
  const barra=r.elegiveis?'<div class="mapa-trilho" aria-hidden="true">'+segmentos.map(([tipo,n])=>'<span class="mapa-'+tipo+'" style="width:'+pct(n,r.elegiveis)+'%"></span>').join('')+
   '<i class="mapa-meta" style="left:'+pct(r.meta,r.elegiveis)+'%"></i></div>':'';
  return '<details class="mapa-rodada"><summary><span class="mapa-rotulo"><strong>'+nome+'</strong><span>'+esc(/^sem tema$/i.test(r.tema)?'':r.tema)+'</span></span>'+barra+
   '<span class="mapa-numeros">'+(r.elegiveis?r.acertos+'/'+r.elegiveis+' acertos · meta '+r.meta+' · '+(bateu?'atingida':'não atingida'):'Sem participantes elegíveis')+'</span></summary>'+
   '<section class="mapa-revisao"><p><strong>'+esc(r.enunciado)+'</strong></p>'+
   '<p>'+r.acertos+' '+(r.acertos===1?'acerto':'acertos')+' · '+r.erros+' '+(r.erros===1?'erro':'erros')+' · '+r.semResposta+' sem resposta</p>'+
   '<ol type="A">'+r.opcoes.map((op,k)=>'<li>'+esc(op)+' · '+r.alternativas[k]+' '+(r.alternativas[k]===1?'resposta':'respostas')+(r.correta===k?' <strong>(correta)</strong>':'')+'</li>').join('')+'</ol>'+
   (r.explicacao?'<p>'+esc(r.explicacao)+'</p>':'')+(r.fonte?'<p class="mapa-fonte">Fonte: '+esc(r.fonte)+'</p>':'')+'</section></details>';
 }
 function montagem(rodadas,{venceu,ensaio}){
  const avaliadas=rodadas.filter(x=>x.elegiveis>0);
  const metas=avaliadas.filter(x=>x.acertos>=x.meta).length;
  return '<p class="mapa-resultado"><strong>'+(venceu?'Vitória':'Fim da batalha')+'</strong> · '+(avaliadas.length===1?(metas?'A pergunta atingiu a meta.':'A pergunta não atingiu a meta.'):avaliadas.length?metas+' de '+avaliadas.length+' perguntas atingiram a meta.':'Sem perguntas com participantes elegíveis.')+(ensaio?' <span>Ensaio com respostas simuladas.</span>':'')+'</p>'+
   '<p class="mapa-nota">A marca branca indica a meta de cada rodada. Abra uma pergunta para ver as alternativas e a explicação.</p>'+
   '<div class="mapa-legenda"><span class="mapa-acerto">Acertos</span><span class="mapa-erro">Erros</span><span class="mapa-falta">Sem resposta</span></div>'+
   '<div class="mapa-rodadas">'+rodadas.map(barras).join('')+'</div>'+radar(temasParaRadar(rodadas));
 }
 const mapa=[];
 const doc=root.document;
 const btn=()=>doc?.getElementById('verMapaFinal'), modal=()=>doc?.getElementById('mapaFinal'), corpo=()=>doc?.getElementById('mapaFinalConteudo');
 function publicar(resultado){
  if(!btn()||!mapa.length)return;
  corpo().innerHTML=montagem(mapa,resultado);
  btn().hidden=false;
 }
 function limpar(){
  mapa.length=0;
  if(btn())btn().hidden=true;
  if(modal()?.open)modal().close();
  corpo()?.replaceChildren();
 }
 if(doc){
  btn()?.addEventListener('click',()=>{if(mapa.length&&!modal().open){modal().showModal();doc.getElementById('fecharMapaFinal')?.focus();}});
  doc.getElementById('fecharMapaFinal')?.addEventListener('click',()=>modal().close());
  modal()?.addEventListener('close',()=>{if(!btn().hidden)btn().focus();});
 }
 root.eitaMapaFinal={resumir,registrar:r=>{if(r)mapa.push(r);},publicar,limpar};
 if(typeof module!=='undefined')module.exports={resumir,temasParaRadar,montagem};
})(typeof window!=='undefined'?window:globalThis);
