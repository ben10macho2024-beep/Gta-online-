import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {PADRAO,ROUPAS} from './dados.js';
import {animar} from './personagem.js';
import {vestir} from './pecas.js?v=31';
import {animarFreemode,socar as pedirSoco} from './freemode-anim.js?v=19';
let raiz=null;const cache={};
export async function carregar(progresso,id='freemode'){
 if(cache[id])return;
 const g=await new GLTFLoader().loadAsync('modelos/'+id+'.glb?v=19',e=>e.total&&progresso?.(Math.round(100*e.loaded/e.total))),m=g.scene;
 const caixa=new T.Box3(),mats={},ossos={};
 m.updateMatrixWorld(true);
 m.traverse(o=>{if(o.isBone)ossos[o.name.replace('mixamorig','')]=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.geometry.computeBoundingBox();caixa.union(o.geometry.boundingBox);mats[o.material.name]=o}});
 // vértices estão em cm; o nó raiz do GLB converte para metros
 const un=caixa.max.y-caixa.min.y>10?.01:1,k=1.8/((caixa.max.y-caixa.min.y)*un);m.scale.setScalar(k);m.position.y=-caixa.min.y*un*k;
 raiz=new T.Group();raiz.add(m);
 const mixer=new T.AnimationMixer(m),acoes={};
 for(const c of g.animations){acoes[c.name.split('|').pop()]=mixer.clipAction(c)}
 if(id==='freemode')for(const n of['CrossPunch','Jumping']){acoes[n].setLoop(T.LoopOnce,1);acoes[n].clampWhenFinished=true}
 raiz.userData={mixer,acoes,mats,ossos,atual:null,freemode:id==='freemode'};cache[id]=raiz;
}
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function configurar(c){
 raiz=cache[c.modelo==='avatar'?'avatar':c.modelo==='athletic'?'athletic_man':'freemode'];
 if(!raiz)return null;
 const {mats,ossos}=raiz.userData;
 if(c.modelo==='avatar'){
  for(const n of['AvatarBody','AvatarHead']){const o=mats[n];if(o){const a=new T.Color(c.pele),b=new T.Color(PADRAO.pele);o.material.color.setRGB(a.r/b.r,a.g/b.g,a.b/b.b)}}
  if(ossos.Head)ossos.Head.scale.x=c.rosto;
  raiz.scale.set(c.altura*c.porte*1.06,c.altura,c.altura*c.porte*1.06);return raiz;
 }
 if(raiz.userData.freemode){
  const k=new T.Color(c.pele),r=new T.Color(PADRAO.pele);for(const n of['mat_cabeca','mat_bracos_maos'])mats[n]?.material.color.setRGB(k.r/r.r,k.g/r.g,k.b/r.b);
  for(const[s,n]of[['cima','mat_camiseta'],['cima','mat_torso_detalhe'],['cima','mat_pernas'],['pes','mat_calcados']])mats[n]?.material.color.set(igual(c[s],PADRAO[s])?0xffffff:ROUPAS[s][c[s][0]][c[s][1]][2]);
  if(ossos.Head)ossos.Head.scale.x=c.rosto;
  raiz.scale.set(c.altura*c.porte,c.altura,c.altura*c.porte);
  vestir(raiz,c,igual(c.cima,PADRAO.cima)?0xffffff:ROUPAS.cima[c.cima[0]][c.cima[1]][2],k.clone().setRGB(k.r/r.r,k.g/r.g,k.b/r.b));return raiz;
 }
 const tom=(nomes,cor,ref)=>nomes.forEach(n=>{const o=mats[n];if(!o)return;const a=new T.Color(cor),b=new T.Color(ref);o.material.color.setRGB(a.r/Math.max(b.r,.02),a.g/Math.max(b.g,.02),a.b/Math.max(b.b,.02))});
 tom(['Skin','Mouth'],c.pele,PADRAO.pele);
 tom(['Hair','Eyebrows'],c.cabeloCor,PADRAO.cabeloCor);
 tom(['Eyes'],c.olhoCor,PADRAO.olhoCor);
 for(const[s,n]of[['cima','OutfitTop'],['cima','OutfitBottom'],['pes','Shoes'],['pes','Sock']]){const o=mats[n];if(o)o.material.color.set(igual(c[s],PADRAO[s])?0xffffff:ROUPAS[s][c[s][0]][c[s][1]][2])}
 if(mats.Hair)mats.Hair.visible=c.cabelo!=='Careca';
 if(ossos.Head)ossos.Head.scale.x=c.rosto;
 for(const n of['Cuban chain','Silver cross','Gloves'])if(mats[n])mats[n].visible=!c.acc?.[n];
 const ver=(n,v)=>{if(mats[n])mats[n].visible=v};
 ver('OutfitTop',c.top!=='camiseta');ver('G_camiseta',c.top==='camiseta');ver('Shoes',!c.pe);ver('G_corrida',c.pe==='corrida');ver('G_couro',c.pe==='couro');
 raiz.scale.set(c.altura*c.porte,c.altura,c.altura*c.porte);
 return raiz;
}
const q=new T.Quaternion(),pq=new T.Quaternion(),X=new T.Vector3();
function dobrar(osso,ang){if(!osso)return;osso.parent.getWorldQuaternion(pq);X.set(1,0,0).applyQuaternion(raiz.getWorldQuaternion(q)).applyQuaternion(pq.invert());osso.quaternion.premultiply(q.setFromAxisAngle(X,ang))}
export function anima(b,t,v,noAr,agachado,dt=0){
 const u=b.userData;if(!u.mixer)return animar(b,t,v,noAr,agachado);
 if(u.freemode)return animarFreemode(u,v,noAr,agachado,dt);
 const nome=v>4?'Run':v>.1?'Walk':'Idle',a=u.acoes[nome];
 if(a&&u.atual!==a){a.reset().fadeIn(.15).play();u.atual?.fadeOut(.15);u.atual=a}
 u.mixer.update(noAr?dt*.2:dt);
 u.base??=b.children[0].position.y;b.children[0].position.y=u.base-(agachado?.3:0);
 if(agachado){for(const l of['Left','Right']){dobrar(u.ossos[l+'UpLeg'],-1);dobrar(u.ossos[l+'Leg'],1.7)}dobrar(u.ossos.Spine,.35)}
}
export const socar=b=>pedirSoco(b.userData);
