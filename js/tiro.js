// Disparo, recarga, mira e pose da pistola. A roda de armas continua em armas.js.
import * as T from 'three';
export function criarTiro({armas,boneco,cam,cena,mapa,quadro}){
 const mun=armas.municao,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),CIMA=V(0,1,0),ray=new T.Raycaster();
 let emJogo=false,segura=false,direito=false,mirando=0,peso=0,recuo=0,pedido=false,espera=0,recarga=0,flash=0,saque=0,tipo='mouse',guardados=[],efeitos=[];
 const armado=()=>emJogo&&armas.atual==='pistola'&&!!armas.arma;
 const $=id=>document.getElementById(id),jogo=$('jogo');
 jogo.insertAdjacentHTML('beforeend','<div id="municao"></div><div id="cruz" hidden></div><button id="atirar">Atirar</button><button id="recarregar">Recarregar</button>');
 const flashM=new T.Mesh(new T.SphereGeometry(.035,8,6),new T.MeshBasicMaterial({color:0xffd36b,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 flashM.position.set(.17,.035,0);flashM.scale.set(2,1,1);
 const zoom=()=>{const f=40-8*peso;if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}}; // zoom leve ao mirar
 const atirar=()=>{if(!armado()||armas.aberta)return;mirando=1.4;if(recarga<=0)pedido=true};
 const recarregar=()=>{if(armado()&&!armas.aberta&&recarga<=0&&mun.pente<12&&mun.reserva>0){recarga=1.3;pedido=false}};
 $('atirar').onpointerdown=e=>{e.preventDefault();segura=true;atirar()};
 $('atirar').onpointerup=$('atirar').onpointercancel=$('atirar').onlostpointercapture=()=>segura=false;
 $('recarregar').onpointerdown=e=>{e.preventDefault();recarregar()};
 addEventListener('pointerdown',e=>tipo=e.pointerType,true);
 addEventListener('mousedown',e=>{ // mousedown dispara mesmo com o outro botão já apertado
  const cv=$('cena');if(tipo!=='mouse'||e.target!==cv||!armado()||armas.aberta)return;
  if(e.button===2)direito=true;
  else if(e.button===0&&(document.pointerLockElement===cv||!cv.requestPointerLock))atirar(); // 1º clique só prende o mouse
 });
 addEventListener('mouseup',e=>{if(e.button===2)direito=false});
 addEventListener('contextmenu',e=>{if(emJogo)e.preventDefault()});
 addEventListener('blur',()=>{direito=segura=false});
 addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)recarregar()});
 // gira um osso para que o segmento osso→filho aponte para dir (no mundo)
 const q=()=>new T.Quaternion();
 function girar(o,wq){guardados.push([o,o.quaternion.clone()]);o.quaternion.copy(o.parent.getWorldQuaternion(q()).invert().multiply(wq));o.updateWorldMatrix(false,true)}
 function apontar(o,filho,dir,p){const a=filho.getWorldPosition(V()).sub(o.getWorldPosition(V())).normalize();
  const b=a.clone().lerp(dir.clone().normalize(),p).normalize();girar(o,q().setFromUnitVectors(a,b).multiply(o.getWorldQuaternion(q())))}
 function fechar(o,lado){const mao=o[lado+'Hand'],hq=mao.getWorldQuaternion(q()),ang={Index:[40,95,140],Middle:[65,145,200],Ring:[70,150,205]};
  for(const[dedo,lista]of Object.entries(ang))lista.forEach((g,i)=>{const a=o[lado+'Hand'+dedo+(i+1)],b=o[lado+'Hand'+dedo+(i+2)],r=g*Math.PI/180;
   if(a&&b)apontar(a,b,V(0,Math.cos(r),Math.sin(r)).applyQuaternion(hq),1)});
  const s=lado==='Right'?1:-1;[[.4,.8,.45],[.1,.9,.3],[0,1,.2]].forEach((d,i)=>{const a=o[lado+'HandThumb'+(i+1)],b=o[lado+'HandThumb'+(i+2)];if(a&&b)apontar(a,b,V(d[0]*s,d[1],d[2]).applyQuaternion(hq),1)})}
 // ponto que está no centro da tela: o tiro sai do peito em direção a ele
 function direcao(){const p=boneco().position;cam.updateMatrixWorld();ray.setFromCamera({x:0,y:0},cam);ray.near=cam.position.distanceTo(p.clone().add(V(0,1.35,0)));ray.far=60;
  const h=ray.intersectObject(mapa,true)[0],c=h?h.point:ray.ray.at(60,V());ray.near=0;return c.sub(p.clone().add(V(0,1.42*boneco().scale.y,0))).normalize()}
 function alvo(dir){const o=boneco().position.clone().add(V(0,1.42*boneco().scale.y,0));ray.set(o,dir);ray.far=60;
  const h=ray.intersectObject(mapa,true)[0];return h?{p:h.point,n:h.face.normal.clone().transformDirection(h.object.matrixWorld)}:{p:o.addScaledVector(dir,60)}}
 function efeito(geo,cor,pos,vida){const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:cor}));m.position.copy(pos);cena.add(m);efeitos.push({m,vida});return m}
 function disparar(dir){
  mun.pente--;espera=.28;recuo=1;flash=.06;
  const h=alvo(dir);
  if(h.n){efeito(new T.SphereGeometry(.035,6,4),0x111111,h.p,6);efeito(new T.SphereGeometry(.09,6,4),0xffc04d,h.p.clone().addScaledVector(h.n,.05),.09)}
  const a=flashM.getWorldPosition(V()),d=h.p.clone().sub(a),t=efeito(new T.BoxGeometry(.008,.008,1),0xffe9a8,a.clone().addScaledVector(d,.5),.05);
  t.scale.z=d.length();t.lookAt(h.p);
 }
 return{
  solta(){direito=segura=pedido=false},
  antes(){while(guardados.length){const[o,v]=guardados.pop();o.quaternion.copy(v)}},
  modo(j){emJogo=j;this.antes();direito=segura=pedido=false;mirando=peso=recuo=recarga=flash=saque=0;zoom()},
  depois(dt,yaw,pitch){
   for(let i=efeitos.length;i--;)if((efeitos[i].vida-=dt)<=0){const{m}=efeitos.splice(i,1)[0];cena.remove(m);m.geometry.dispose();m.material.dispose()}
   const on=armado(),b=boneco(),o=b.userData.ossos,arma=armas.arma;
   $('municao').textContent=on?(recarga>0?'Recarregando…':mun.pente+' / '+mun.reserva):'';
   $('atirar').hidden=$('recarregar').hidden=!on;
   // saque e guarda: o braço passa pela cintura enquanto a arma surge ou some
   saque=T.MathUtils.clamp(saque+(on?dt:-dt)/.4,0,1);
   const gesto=Math.sin(Math.PI*saque),mostra=emJogo&&saque>0&&!!arma;
   if(arma){arma.visible=mostra;const k=T.MathUtils.clamp((saque-.25)/.45,0,1);arma.scale.setScalar(.01+.99*k*k*(3-2*k))}
   const sacar=()=>{if(gesto<.01||b.userData.golpe>0)return;b.updateWorldMatrix(true,true);const fr=V(Math.sin(b.rotation.y),0,Math.cos(b.rotation.y)),ld=V().crossVectors(fr,CIMA);
    apontar(o.RightArm,o.RightForeArm,V(0,-1,0).addScaledVector(fr,-.45).addScaledVector(ld,.3),gesto);
    apontar(o.RightForeArm,o.RightHand,V(0,-.6,0).addScaledVector(fr,.7),gesto)};
   $('cruz').hidden=!(emJogo&&armas.atual==='pistola')||armas.aberta;
   if(!on){if(mostra){sacar();if(saque>.4)fechar(o,'Right')}direito=segura=pedido=false;mirando=peso=recarga=0;zoom();return}
   if(!arma.userData.pronta){arma.userData.pronta=true;arma.add(flashM);
    arma.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,1,0),V(1,0,0),V(0,0,-1)))}
   arma.position.set(.042-recuo*.02,.11-recuo*.015,.03);
   espera-=dt;recuo=Math.max(0,recuo-dt*7);flash-=dt;flashM.visible=flash>0;
   if(direito||segura)mirando=Math.max(mirando,.3);mirando-=dt;
   if(recarga>0&&(recarga-=dt)<=0){const n=Math.min(12-mun.pente,mun.reserva);mun.pente+=n;mun.reserva-=n}
   const soco=b.userData.golpe>0,quer=!soco&&(mirando>0||recarga>0);
   peso+=((quer?1:0)-peso)*Math.min(1,dt*14);if(!quer&&peso<.01)peso=0;zoom();
   const dir=direcao(),f=V(dir.x,0,dir.z).normalize(),lado=V().crossVectors(f,CIMA);
   if(quer){const d=Math.atan2(f.x,f.z)-b.rotation.y;b.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*peso}
   b.updateWorldMatrix(true,true);
   if(!soco){
    const braco=o.RightArm,ante=o.RightForeArm,mao=o.RightHand;
    // braço solto um pouco afastado do corpo, para a arma não entrar na perna
    const atual=ante.getWorldPosition(V()).sub(braco.getWorldPosition(V())).normalize();
    apontar(braco,ante,atual.addScaledVector(lado,.16*(1-peso)),1);
    if(peso>.01){
     const r=recarga>0,m=dir.clone().addScaledVector(CIMA,recuo*.18+(r?.35:0)).normalize();
     apontar(braco,ante,m.clone().multiplyScalar(.85).addScaledVector(CIMA,r?-.8:-.45).addScaledVector(lado,.05),peso);
     apontar(ante,mao,m.clone().addScaledVector(lado,-.22),peso);
     const y=CIMA.clone().addScaledVector(m,-m.y).normalize();if(r)y.addScaledVector(lado,-.7).normalize();
     const arma_w=q().setFromRotationMatrix(new T.Matrix4().makeBasis(m,y,V().crossVectors(m,y)));
     girar(mao,mao.getWorldQuaternion(q()).slerp(arma_w.multiply(arma.quaternion.clone().invert()),peso));
     apontar(o.LeftArm,o.LeftForeArm,f.clone().multiplyScalar(.7).addScaledVector(CIMA,-.6).addScaledVector(lado,.2),peso);
     const apoio=mao.getWorldPosition(V()).addScaledVector(CIMA,r?-.12:-.04).addScaledVector(lado,-.04);
     apontar(o.LeftForeArm,o.LeftHand,apoio.sub(o.LeftForeArm.getWorldPosition(V())),peso);
     if(peso>.5)fechar(o,'Left');
    }
   }
   sacar();
   fechar(o,'Right');
   if(pedido&&soco)pedido=false;
   if(pedido&&peso>.75&&espera<=0&&recarga<=0){pedido=false;if(mun.pente>0){b.updateWorldMatrix(true,true);disparar(dir)}}
  }
 };
}
