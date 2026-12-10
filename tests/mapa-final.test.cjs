const test=require('node:test'), A=require('node:assert/strict');
const {resumir,temasParaRadar,montagem}=require('../mapa-final.js');
const q=(theme='Cardiovascular')=>({q:'Qual alternativa <correta>?',theme,a:['A','B','C','D'],correct:1,explain:'Justifique.'});
function rodada(tema,opcoes,meta=2,morteSubita=false){
 const participantes=['id-privado-1','id-privado-2','id-privado-3'];
 return resumir({pergunta:q(tema),participantes,respostas:new Map(opcoes.flatMap((c,i)=>c==null?[]:[[participantes[i],c]])),meta,morteSubita});
}
test('separa erro, ausência e acerto; conserva base e meta de cada rodada sem nomes',()=>{
 const r=rodada('Pressão',[1,0,null],2);
 A.deepEqual(r.alternativas,[1,1,0,0]);
 A.deepEqual([r.acertos,r.erros,r.semResposta,r.respondidas,r.elegiveis,r.meta],[1,1,1,2,3,2]);
 A.doesNotMatch(JSON.stringify(r),/id-privado/);
 const html=montagem([r,rodada('Pressão',[1,1,1],3,true)],{venceu:true,ensaio:true});
 A.match(html,/1 de 2 perguntas atingiram a meta/);
 A.match(html,/Morte súbita/); A.match(html,/1 acerto · 1 erro · 1 sem resposta/);
 A.match(html,/&lt;correta&gt;/);A.doesNotMatch(html,/<correta>|id-privado/);
 A.match(html,/Ensaio com respostas simuladas/);A.doesNotMatch(html,/Radar por assunto/);
});
test('radar agrega acertos entre respostas e não preenche tema insuficiente',()=>{
 const p=['Pressão','Débito cardíaco','ECG'];
 const base=p.flatMap(t=>[rodada(t,[1,0,null]),rodada(t,[1,1,null])]);
 base.push(rodada('Ventilação',[1,1,1]));
 A.deepEqual(temasParaRadar(base).map(x=>[x.nome,x.perguntas,x.acertos,x.respondidas,x.semResposta]),p.map(t=>[t,2,3,4,2]));
 const html=montagem(base,{venceu:false});
 A.match(html,/Radar por assunto/);A.match(html,/75% · 3\/4 respostas certas/);
 A.doesNotMatch(html,/curva de energia|Vida do chefão/);
 A.equal(temasParaRadar(base.slice(0,4)).length,0);
 A.equal(temasParaRadar([...base,...p.map(t=>rodada(t,[null,null,null]))]).length,3);
});
test('não divide por zero nem inclui votos de espectadores que não estão na rodada',()=>{
 const r=resumir({pergunta:q('ECG'),participantes:[],respostas:new Map([['espectador',1]]),meta:1});
 A.deepEqual([r.elegiveis,r.acertos,r.erros,r.semResposta],[0,0,0,0]);
 A.match(montagem([r],{venceu:false}),/Sem participantes elegíveis/);
});
