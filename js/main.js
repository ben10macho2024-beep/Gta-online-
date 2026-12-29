import * as T from 'three';
import {ROUPAS,CORES,CABELOS,AJUSTES,PADRAO} from './dados.js';
import {criarPersonagem} from './personagem.js';
import {carregar,configurar,anima} from './modelo.js';
import {estudio,cidade} from './mundo.js';
const $=s=>document.querySelector(s),cv=$('#cena');
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const cena=new T.Scene();cena.background=new T.Color(0x8fc4e8);
const cam=new T.PerspectiveCamera(40,1,.1,200);
const sol=new T.DirectionalLight(0xfff2e0,2.2);sol.position.set(4,8,6);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);
Object.assign(sol.shadow.camera,{left:-15,right:15,top:15,bottom:-15});
cena.add(sol,sol.target,new T.HemisphereLight(0xdcecff,0x55504a,1.6));
const sala=estudio(),{g:mapa,solidos}=cidade();cena.add(sala,mapa);mapa.visible=false;
const copia=o=>JSON.parse(JSON.stringify(o));
let salvo=copia(PADRAO);try{Object.assign(salvo,JSON.parse(localStorage.getItem('portoNeon')))}catch(e){}
let cfg=copia(salvo),boneco,modo='criador',aba='Corpo';
function montar(){const ant=boneco;boneco=(cfg.sexo==='m'&&configurar(cfg))||criarPersonagem(cfg);if(ant&&ant!==boneco){boneco.position.copy(ant.position);boneco.rotation.y=ant.rotation.y;cena.remove(ant);if(!ant.userData.mixer)ant.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}cena.add(boneco)}
function botao(pai,txt,on,f){const b=document.createElement('button');b.textContent=txt;if(on)b.className='on';b.onclick=f;pai.append(b);return b}
const titulo=t=>{const h=document.createElement('h3');h.textContent=t;$('#opcoes').append(h)};
const linha=()=>{const d=document.createElement('div');d.className='linha';$('#opcoes').append(d);return d};
const muda=(k,v)=>{cfg[k]=v;montar();ui()};
function cores(nome,k,lista){titulo(nome);const d=linha();lista.forEach((c,i)=>{const b=botao(d,'',cfg[k]===c,()=>muda(k,c));b.className='cor'+(cfg[k]===c?' on':'');b.style.background='#'+c.toString(16).padStart(6,'0');b.ariaLabel=nome+' '+(i+1)})}
function sliders(l){for(const[k,n,a,b]of l){titulo(n);const i=document.createElement('input');Object.assign(i,{type:'range',min:a,max:b,step:.01,value:cfg[k],ariaLabel:n});i.oninput=()=>{cfg[k]=+i.value;montar()};$('#opcoes').append(i)}}
const ABAS={
 Corpo(){const d=linha();botao(d,'Masculino',cfg.sexo==='m',()=>muda('sexo','m'));botao(d,'Feminino',cfg.sexo==='f',()=>muda('sexo','f'));cores('Tom de pele','pele',CORES.pele);sliders(AJUSTES.corpo)},
 Rosto(){cores('Cor dos olhos','olhoCor',CORES.olhos);sliders(AJUSTES.rosto)},
 Cabelo(){const d=linha();CABELOS.forEach(n=>botao(d,n,cfg.cabelo===n,()=>muda('cabelo',n)));cores('Cor','cabeloCor',CORES.cabelo);if(cfg.sexo==='m'){titulo('Barba');botao(linha(),'Cavanhaque',cfg.barba,()=>muda('barba',!cfg.barba))}},
 'Parte de cima':()=>roupas('cima'),'Parte de baixo':()=>roupas('baixo'),'Calçados':()=>roupas('pes')};
function roupas(s){for(const[cat,l]of Object.entries(ROUPAS[s])){titulo(cat);const d=linha();l.forEach(([n],i)=>botao(d,n,cfg[s][0]===cat&&cfg[s][1]===i,()=>muda(s,[cat,i])))}}
function ui(){const y=$('#opcoes').scrollTop;$('#abas').innerHTML=$('#opcoes').innerHTML='';for(const n in ABAS)botao($('#abas'),n,n===aba,()=>{aba=n;ui();$('#opcoes').scrollTop=0;dist=/Rosto|Cabelo/.test(n)?1.3:4.2});ABAS[aba]();$('#opcoes').scrollTop=y}
let giro=0,dist=4.2,yaw=0,pitch=.3;
for(const[n,a]of[['Frente',0],['Costas',Math.PI],['Direita',Math.PI/2],['Esquerda',-Math.PI/2]])botao($('#vistas'),n,0,()=>giro=a);
botao($('#vistas'),'+',0,()=>zoom(-.6));botao($('#vistas'),'−',0,()=>zoom(.6));
const zoom=d=>dist=T.MathUtils.clamp(dist+d,1.1,6);
function confirmar(){salvo=copia(cfg);try{localStorage.setItem('portoNeon',JSON.stringify(salvo))}catch(e){}}
$('#confirmar').onclick=()=>{confirmar();$('#confirmar').textContent='Confirmado';setTimeout(()=>$('#confirmar').textContent='Confirmar',1200)};
$('#voltar').onclick=()=>{cfg=copia(salvo);montar();ui()};
function trocar(m){modo=m;const j=m==='jogo';$('#criador').hidden=j;$('#jogo').hidden=!j;sala.visible=!j;mapa.visible=j;boneco.position.set(0,0,0);boneco.rotation.y=0;giro=yaw=vy=0;dist=4.2;agach=corre=false;teclas={};$('#correr').className=$('#agachar').className='';anima(boneco,0,0,false,false);if(!j)document.exitPointerLock?.();redim()}
$('#comecar').onclick=()=>{confirmar();trocar('jogo')};$('#menu').onclick=()=>trocar('criador');
// entrada
let teclas={},vy=0,agach=false,corre=false,pulo=false,sx=0,sz=0,passo=0;
const alterna=()=>{agach=!agach;$('#agachar').className=agach?'on':''};
addEventListener('keydown',e=>{teclas[e.code]=true;if(modo!=='jogo')return;if(e.code==='Space'){e.preventDefault();pulo=true}if(e.code==='KeyC'&&!e.repeat)alterna()});
addEventListener('keyup',e=>teclas[e.code]=false);addEventListener('blur',()=>teclas={});
$('#pular').onpointerdown=()=>pulo=true;$('#agachar').onpointerdown=alterna;
$('#correr').onpointerdown=()=>{corre=!corre;$('#correr').className=corre?'on':''};
const dedos=new Map();
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(modo==='jogo'&&e.pointerType==='mouse')cv.requestPointerLock?.()?.catch?.(()=>{})};
const olhar=(dx,dy)=>{if(modo==='jogo'){yaw-=dx*.005;pitch=T.MathUtils.clamp(pitch+dy*.004,-.1,1.2)}else giro+=dx*.01};
cv.onpointermove=e=>{const d=dedos.get(e.pointerId);if(document.pointerLockElement===cv)return olhar(e.movementX,e.movementY);if(!d)return;
 if(dedos.size===2&&modo==='criador'){const o=[...dedos].find(a=>a[0]!==e.pointerId)[1];zoom((Math.hypot(d[0]-o[0],d[1]-o[1])-Math.hypot(e.clientX-o[0],e.clientY-o[1]))*.012)}else olhar(e.clientX-d[0],e.clientY-d[1]);
 dedos.set(e.pointerId,[e.clientX,e.clientY])};
cv.onpointerup=cv.onpointercancel=e=>dedos.delete(e.pointerId);
addEventListener('wheel',e=>{if(e.target===cv)zoom(e.deltaY*.003)},{passive:true});
const st=$('#stick'),pino=st.firstChild;
const mover=e=>{if(!st.hasPointerCapture(e.pointerId))return;const r=st.getBoundingClientRect();let x=(e.clientX-r.x-60)/45,z=(e.clientY-r.y-60)/45;const l=Math.max(1,Math.hypot(x,z));sx=x/l;sz=z/l;pino.style.transform=`translate(${sx*38}px,${sz*38}px)`};
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);mover(e)};st.onpointermove=mover;
st.onlostpointercapture=()=>{sx=sz=0;pino.style.transform=''};
// física
const livre=(x,z,y)=>!solidos.some(s=>Math.abs(x-s.x)<s.w+.28&&Math.abs(z-s.z)<s.d+.28&&y<s.h-.05);
function jogar(dt){
 const p=boneco.position;let x=sx+(teclas.KeyD?1:0)-(teclas.KeyA?1:0),z=sz+(teclas.KeyS?1:0)-(teclas.KeyW?1:0);
 const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
 const v=Math.min(l,1)*(agach?1.3:(corre||teclas.ShiftLeft||teclas.ShiftRight)?6:2.6);
 if(l>.05){const c=Math.cos(yaw),s=Math.sin(yaw),mx=x*c+z*s,mz=z*c-x*s,n=Math.hypot(mx,mz);
  const nx=p.x+mx/n*v*dt,nz=p.z+mz/n*v*dt;if(livre(nx,p.z,p.y))p.x=nx;if(livre(p.x,nz,p.y))p.z=nz;
  const dif=Math.atan2(mx,mz)-boneco.rotation.y;boneco.rotation.y+=Math.atan2(Math.sin(dif),Math.cos(dif))*Math.min(1,dt*12)}
 const chao=Math.max(0,...solidos.filter(s=>Math.abs(p.x-s.x)<s.w+.27&&Math.abs(p.z-s.z)<s.d+.27&&p.y>=s.h-.05).map(s=>s.h));
 if(pulo&&p.y<=chao+.01)vy=5.5;pulo=false;
 vy-=14*dt;p.y+=vy*dt;if(p.y<=chao){p.y=chao;vy=0}
 passo+=dt*v*(v>4?2:3);anima(boneco,passo,l>.05?v:0,p.y>chao+.03,agach,dt);
 const alvo=new T.Vector3(p.x,p.y+1.35,p.z),d=4.5;
 cam.position.set(alvo.x+Math.sin(yaw)*Math.cos(pitch)*d,Math.max(.3,alvo.y+Math.sin(pitch)*d),alvo.z+Math.cos(yaw)*Math.cos(pitch)*d);cam.lookAt(alvo);
 sol.position.set(p.x+4,8,p.z+6);sol.target.position.copy(p);
}
function redim(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset();if(modo==='criador')w<800?cam.setViewOffset(w,h,0,h*.2,w,h):cam.setViewOffset(w,h,-190,0,w,h);cam.updateProjectionMatrix()}
addEventListener('resize',redim);
let falha='';try{await carregar()}catch(e){falha='Modelo 3D não carregou: '+e.message}
montar();ui();redim();if(falha)$('#erro').textContent=falha;else $('#erro').remove();
let antes=0;
R.setAnimationLoop(t=>{const dt=Math.min((t-antes)/1000,.05);antes=t;
 if(modo==='jogo')jogar(dt);else{anima(boneco,0,0,false,false,dt);boneco.rotation.y=giro;const k=T.MathUtils.clamp((4.2-dist)/2.9,0,1),y=.92+k*.68*boneco.scale.y,longe=innerWidth<800?1.35:1;cam.position.set(0,y+.1*(1-k),dist*longe);cam.lookAt(0,y,0);sol.position.set(2,4,5);sol.target.position.set(0,1,0)}
 R.render(cena,cam)});
