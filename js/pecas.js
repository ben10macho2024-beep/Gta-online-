// Peças 3D do Freemode: usam o mesmo esqueleto do corpo; nada é alterado no modelo original.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const PECAS={
 pCabelo:{curtos:[['cabelo_raspado','Raspado'],['cabelo_curto','Curto liso'],['cabelo_cacheado','Cacheado']],afro:[['cabelo_afro','Afro']],trancas:[],dread:[['cabelo_dread','Dreadlocks curtos']],outros:[['cabelo_moicano','Moicano']]},
 pCima:{camisetas:[['camiseta_futebol','Camisa de futebol branca']],moletons:[['moletom_ziper','Moletom com zíper azul']],jaquetas:[]},
 pBaixo:{calcas:[['calca_cargo','Calça cargo preta']],bermudas:[['bermuda_academia','Bermuda de academia preta']]}};
const cache={};
const carregar=id=>cache[id]??=new GLTFLoader().loadAsync('modelos/pecas/'+id+'.glb?v=31').then(g=>{let m;g.scene.traverse(o=>{if(o.isMesh)m=o});return m})
 .catch(e=>{delete cache[id];console.error('Peça não carregou:',id,e);return null});
function preparar(u,raiz){
 if(u.corpo)return u.corpo;
 const c={};raiz.traverse(o=>{if(o.isSkinnedMesh)c[o.name]=o});
 if(!c.cabeca||!c.pernas||!c.bracos_maos)return null;
 // cada malha só guarda a pose de repouso dos próprios ossos: junta todas numa tabela completa
 const ossos=c.cabeca.skeleton.bones,um=new T.Matrix4();
 const inversas=ossos.map(o=>{for(const m of Object.values(c)){const i=m.skeleton.bones.indexOf(o);if(i>=0&&!m.skeleton.boneInverses[i].equals(um))return m.skeleton.boneInverses[i].clone()}return new T.Matrix4()});
 c.esqueleto=new T.Skeleton(ossos,inversas);c.indiceBracos=c.bracos_maos.geometry.index;
 return u.corpo=c;
}
function pendurar(c,geo,mat){const m=new T.SkinnedMesh(geo,mat);m.bind(c.esqueleto,c.cabeca.bindMatrix);m.frustumCulled=false;m.castShadow=true;c.cabeca.parent.add(m);return m}
// antebraço coberto pela manga fica oculto (t = 0 no ombro, 1 no pulso)
function cortarBracos(c,corte){
 const g=c.bracos_maos.geometry,p=g.attributes.position,ind=c.indiceBracos;
 if(corte==null){g.setIndex(ind);return}
 const t=i=>((Math.abs(p.getX(i))-.185)*.314+(p.getY(i)-1.433)*-.424+(p.getZ(i)+.06)*.014)/(.314*.314+.424*.424+.014*.014),fica=[];
 for(let i=0;i<ind.count;i+=3){const a=ind.getX(i),b=ind.getX(i+1),d=ind.getX(i+2);if(!(t(a)<corte&&t(b)<corte&&t(d)<corte))fica.push(a,b,d)}
 g.setIndex(fica);
}
// o corpo não tem pernas sob a calça: as canelas são a própria calça, afinada e cor de pele
function canelas(c){
 if(c.canelas)return c.canelas;
 const g=c.pernas.geometry.clone(),p=g.attributes.position.clone(),ind=g.index,fica=[];
 for(let i=0;i<ind.count;i+=3){const v=[0,1,2].map(k=>ind.getX(i+k));if(v.every(j=>p.getY(j)<.6&&p.getY(j)>.09))fica.push(...v)}
 for(let i=0;i<p.count;i++){const s=p.getX(i)<0?-1:1,k=T.MathUtils.clamp((.455-p.getY(i))/.337,0,1),cx=s*(.13+.023*k),cz=-.033;p.setXYZ(i,cx+(p.getX(i)-cx)*.82,p.getY(i),cz+(p.getZ(i)-cz)*.82)}
 g.setAttribute('position',p);g.setIndex(fica);
 return c.canelas=pendurar(c,g,new T.MeshStandardMaterial({roughness:.8,side:T.DoubleSide}));
}
export function vestir(raiz,cfg,corRoupa,tomPele){
 const u=raiz.userData,c=preparar(u,raiz);if(!c)return;
 u.pedido={cfg:{...cfg},corRoupa,tomPele};u.vestidas??={};
 const aplicar=()=>{
  const{cfg,corRoupa,tomPele}=u.pedido,tem={};
  for(const campo of Object.keys(PECAS)){
   const id=cfg[campo];let atual=u.vestidas[campo];
   if(atual&&atual.id!==id){atual.mesh.removeFromParent();atual=u.vestidas[campo]=null}
   if(id&&!atual)carregar(id).then(base=>{if(!base||u.pedido.cfg[campo]!==id||u.vestidas[campo]?.id===id)return;
    u.vestidas[campo]={id,mesh:pendurar(c,base.geometry,base.material.clone())};aplicar()});
   atual=u.vestidas[campo];tem[campo]=atual?.id;
   if(atual&&campo!=='pCabelo')atual.mesh.material.color.set(corRoupa);
  }
  const cima=tem.pCima,baixo=tem.pBaixo,bermuda=baixo==='bermuda_academia';
  c.camiseta.visible=!cima;if(c.torso_detalhe)c.torso_detalhe.visible=!cima;c.pernas.visible=!baixo;
  cortarBracos(c,cima==='moletom_ziper'?.9:cima?.3:null);
  if(bermuda){const m=canelas(c);m.visible=true;m.material.color.setHex(0xaa806c).multiply(tomPele)}else if(c.canelas)c.canelas.visible=false;
 };
 aplicar();
}
