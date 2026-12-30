import * as T from 'three';
import {ROUPAS} from './dados.js';
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.75});
function peca(pai,geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;pai.add(o);return o}
const bola=r=>new T.SphereGeometry(r,24,18);
// cilindro arredondado que desce a partir da articulação
function membro(pai,r1,r2,len,m){peca(pai,new T.CylinderGeometry(r1,r2,len,18),m,0,-len/2);peca(pai,bola(r1),m);peca(pai,bola(r2),m,0,-len)}
function junta(pai,x,y){const g=new T.Group();g.position.set(x,y,0);pai.add(g);return g}
export function criarPersonagem(c){
 const raiz=new T.Group(),corpo=junta(raiz,0,0),f=c.sexo==='f',p=c.porte;
 const roupa=s=>ROUPAS[s][c[s][0]][c[s][1]];
 const [,mc,cc]=roupa('cima'),[,mb,cb]=roupa('baixo'),[,mp,cp]=roupa('pes');
 const pele=mat(c.pele),top=mat(cc),baixo=mat(cb),sapato=mat(cp),cab=mat(c.cabeloCor),longa=mc!=='camiseta',folga=longa?1.09:1;
 const quadril=junta(corpo,0,.95);
 const perfil=(pts)=>new T.LatheGeometry(pts.map(a=>new T.Vector2(a[0],a[1])),28);
 const ombro=f?.175:.215,cint=f?.12:.145,anca=f?.175:.155;
 peca(quadril,perfil([[0,-.1],[anca*.9,-.07],[anca,.02],[cint+.008,.14],[0,.14]]),baixo,0,0,0,p,1,p*.68);
 const tronco=junta(quadril,0,.1);
 peca(tronco,perfil([[0,0],[cint+.015,0],[cint,.12],[ombro*.93,.33],[ombro,.43],[ombro*.7,.51],[.06,.54],[0,.54]]),top,0,0,0,p*folga,1,p*.66*folga);
 if(f)for(const s of[-1,1])peca(tronco,bola(.068),top,s*.07*p,.34,.085*p*folga,1,.95,.8);
 if(mc==='jaqueta'){peca(tronco,new T.BoxGeometry(.05,.43,.02),mat(0xd8d8d2),0,.27,ombro*.66*p*folga);peca(tronco,new T.TorusGeometry(.07,.022,8,24),top,0,.53).rotation.x=Math.PI/2}
 if(mc==='moletom'){peca(tronco,bola(.11),top,0,.5,-.11*p,1.2,.9,.8);peca(tronco,new T.BoxGeometry(.18,.09,.03),mat(new T.Color(cc).multiplyScalar(.75)),0,.14,.115*p)}
 peca(tronco,new T.CylinderGeometry(.052,.06,.13,18),pele,0,.57);
 const bracos=[],pernas=[];
 for(const s of[-1,1]){
  const b=junta(tronco,s*(ombro*p*folga+.025),.43);b.rotation.z=s*.09;
  const r=(f?.044:.055)*p;
  membro(b,r,r*.8,.28,longa?top:pele);
  if(!longa)peca(b,new T.CylinderGeometry(r*1.15,r*1.08,.16,18),top,0,-.06),peca(b,bola(r*1.15),top,0,.01);
  const ante=junta(b,0,-.28);membro(ante,r*.82,r*.6,.25,longa?top:pele);
  peca(ante,bola(.042),pele,0,-.3,0,.75,1.3,1);peca(ante,bola(.016),pele,-s*.01,-.29,.038,1,1.8,1);
  bracos.push([b,ante]);
  const q=junta(quadril,s*.085*p,-.02),rc=(f?.082:.08)*p;
  membro(q,rc,rc*.72,.43,baixo);
  const j=junta(q,0,-.43),curta=mb==='bermuda';
  membro(j,rc*.7,rc*(curta?.5:.66),.41,curta?pele:baixo);
  if(curta)peca(j,new T.CylinderGeometry(rc*.8,rc*.82,.08,18),baixo,0,-.02);
  const formal=mp==='sapato';
  peca(j,bola(.07),sapato,0,-.45,.045,formal?.95:1.1,formal?.65:.85,formal?2:1.8);
  if(!formal)peca(j,new T.BoxGeometry(.15,.025,.25),mat(0xdddddd),0,-.49,.045);
  pernas.push([q,j]);
 }
 const cabeca=junta(tronco,0,.71),rosto=junta(cabeca,0,0);rosto.scale.x=c.rosto*(f?.95:1);
 peca(rosto,bola(.115),pele,0,0,0,.95,1.15,1);
 peca(rosto,bola(.07),pele,0,-.067,.035,1.05,.75*c.queixo,1);
 for(const s of[-1,1]){
  const x=s*.04*c.olhos,t=c.olhoT;
  peca(rosto,bola(.017*t),mat(0xf5f2ee),x,.012,.101,1.2,.75,.6);
  peca(rosto,bola(.008*t),mat(c.olhoCor),x,.012,.112,1,1,.5);
  peca(rosto,new T.BoxGeometry(.04,f?.006:.01,.012),cab,x,.042,.108);
  peca(rosto,bola(.026),pele,s*.11,0,0,.45,1,.7);
 }
 peca(rosto,bola(.019*c.nariz),pele,0,-.018,.115,.8,1.3,1);
 peca(rosto,bola(.012),mat(f?0xa8434f:new T.Color(c.pele).multiplyScalar(.7)),0,-.06,.1,2.2*c.boca,f?.65:.45,.8);
 if(c.barba&&!f)peca(rosto,bola(.035),cab,0,-.098,.078,1.3,.8,.7);
 const calota=(r,ang)=>{const o=peca(rosto,new T.SphereGeometry(r,28,16,0,Math.PI*2,0,ang),cab,0,.012,-.006,.98,1.15,1.05);o.rotation.x=-.4;return o};
 const h=c.cabelo;
 if(h!=='Careca')calota(.121,Math.PI*.44);
 if(h==='Moicano')for(let i=0;i<7;i++){const a=-.9+i*.3;peca(rosto,new T.ConeGeometry(.025,.09,8),cab,0,.145*Math.cos(a),-.13*Math.sin(a)).rotation.x=-a}
 if(h==='Longo'){peca(rosto,bola(.11),cab,0,-.07,-.065,1.15,1.6,.6)}
 if(h==='Coque')peca(rosto,bola(.058),cab,0,.11,-.1);
 if(h==='Black power')peca(rosto,bola(.155),cab,0,.07,-.05,1.05,1,.95);
 raiz.scale.setScalar(c.altura*(f?.96:1));
 raiz.userData={corpo,quadril,tronco,bracos,pernas};
 return raiz;
}
export function animar(p,t,vel,noAr,agachado){
 const u=p.userData,a=Math.sin(t)*Math.min(vel/3,1)*(vel>4?1:.6),k=agachado?1:0;
 u.quadril.position.y=.95-k*.28+(vel>.1?Math.abs(Math.cos(t))*.025:0);
 u.tronco.rotation.x=k*.45+(vel>4?.18:0);
 u.pernas.forEach(([q,j],i)=>{const s=i?-1:1;q.rotation.x=noAr?-.5:s*a*.8-k*1.1;j.rotation.x=noAr?1:Math.max(0,-s*Math.cos(t))*Math.min(vel/3,1)+k*1.7});
 u.bracos.forEach(([b,ante],i)=>{const s=i?1:-1;b.rotation.x=noAr?-.6:s*a*.8;ante.rotation.x=vel>4?-1.1:-.12});
}
