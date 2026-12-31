import * as T from 'three';
import {ROUPAS,CORES,CABELOS,AJUSTES,PADRAO} from './dados.js';
import {criarPersonagem} from './personagem.js';
import {carregar,configurar,anima,socar} from './modelo.js?v=31';
import {estudio,cidade} from './mundo.js?v=17';
import {criarArmas} from './armas.js?v=24';
import {criarTiro} from './tiro.js?v=26';
import {criarExtras} from './extras.js?v=31';
import {PECAS} from './pecas.js?v=31';
import {criarChat} from './chat.js?v=30';
import {criarMinimapa} from './minimapa.js?v=18';
const $=s=>document.querySelector(s),cv=$('#cena');
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const cena=new T.Scene();cena.background=new T.Color(0x8fc4e8);
const cam=new T.PerspectiveCamera(40,1,.1,200);
const sol=new T.DirectionalLight(0xfff2e0,2.2);sol.position.set(4,8,6);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);
Object.assign(sol.shadow.camera,{left:-15,right:15,top:15,bottom:-15});
cena.add(sol,sol.target,new T.HemisphereLight(0xdcecff,0x55504a,1.6));
const sala=estudio(),dadosCidade=cidade(),{g:mapa,solidos}=dadosCidade;
const minimapa=criarMinimapa($('#mapa'),dadosCidade);cena.add(sala,mapa);mapa.visible=false;
const copia=o=>JSON.parse(JSON.stringify(o));
let salvo=copia(PADRAO);try{Object.assign(salvo,JSON.parse(localStorage.getItem('portoNeon')))}catch(e){}
delete salvo.modelo; // só existe o Freemode; ignora escolha antiga salva
let cfg=copia(salvo),boneco,modo='criador',aba='Corpo';
function montar(){const ant=boneco;boneco=(cfg.sexo==='m'&&configurar(cfg))||criarPersonagem(cfg);if(ant&&ant!==boneco){boneco.position.copy(ant.position);boneco.rotation.y=ant.rotation.y;cena.remove(ant);if(!ant.userData.mixer)ant.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}cena.add(boneco)}
const CAT=[['id','🪪','Identificação'],['cabelo','💇','Cabelo e cores'],['camisetas','👕','Camisetas e blusas'],['jaquetas','🧥','Jaquetas e moletons'],['roupa','🎨','Cor da roupa'],['calcas','👖','Calças'],['bermudas','🩳','Bermudas e shorts'],['tenis','👟','Tênis'],['sapatos','👞','Sapatos'],['calcado','🎨','Cor do calçado'],['pele','✋','Cor da pele'],['acess','📿','Acessórios'],['aparencia','🙂','Aparência']];
let aberto=false,cat=null,quadro='busto',zm=1,giro=0,yaw=0,pitch=.3,intro=0,desvio=0;
let ident={nome:'Jogador',num:String(Math.floor(1e9+Math.random()*9e9))};
try{Object.assign(ident,JSON.parse(localStorage.getItem('portoNeonId')))}catch(e){}
function salvarId(){try{localStorage.setItem('portoNeonId',JSON.stringify(ident))}catch(e){}$('#pn').textContent=ident.nome;$('#pi').textContent='Nº '+ident.num}
const L=()=>$('#lista');
function botao(pai,txt,on,f){const b=document.createElement('button');b.textContent=txt;if(on)b.className='on';b.onclick=f;pai.append(b);return b}
function nota(t){const p=document.createElement('p');p.textContent=t;L().append(p)}
const muda=(k,v)=>{cfg[k]=v;montar();ui()};
function cores(k,lista,nome){lista.forEach((c,i)=>{const b=botao(L(),nome+' '+(i+1),cfg[k]===c,()=>muda(k,c));b.style.borderRight='22px solid #'+c.toString(16).padStart(6,'0')})}
function paleta(s){botao(L(),'Original',igual(cfg[s],PADRAO[s]),()=>muda(s,copia(PADRAO[s])));for(const[c,l]of Object.entries(ROUPAS[s]))l.forEach((r,i)=>{if(igual([c,i],PADRAO[s]))return;const b=botao(L(),r[0]+' ('+c+')',igual(cfg[s],[c,i]),()=>muda(s,[c,i]));b.style.borderRight='22px solid #'+r[2].toString(16).padStart(6,'0')})}
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function campo(rot,attr,f){nota(rot);const i=document.createElement('input');Object.assign(i,attr);i.ariaLabel=rot;i.oninput=()=>f(i.value);L().append(i)}
const unico='Este modelo usa um conjunto de roupa em peça única. Para trocar esta peça é preciso um arquivo 3D separado.';
function grupo(campo,titulo,lista){nota(titulo+(lista.length?'':': nenhuma peça enviada ainda.'));for(const[id,n]of lista)botao(L(),n,cfg[campo]===id,()=>muda(campo,id))}
const PAG={
 modelo(){for(const[v,n]of[[null,'Freemode'],['athletic','Athletic (anterior)'],['avatar','Personagem 2 (avatar)']])botao(L(),n,(cfg.modelo||null)===v,async()=>{if(v){nota('Carregando…');try{await carregar(null,v==='avatar'?'avatar':'athletic_man')}catch(e){nota('Não carregou: '+e.message);return}}muda('modelo',v)})},
 id(){campo('Nome',{value:ident.nome,maxLength:18},v=>{ident.nome=v;salvarId()});campo('Número',{value:ident.num,maxLength:12,inputMode:'numeric'},v=>{ident.num=v.replace(/\D/g,'');salvarId()})},
 cabelo(){botao(L(),'Careca (original)',!cfg.pCabelo,()=>muda('pCabelo',null));const g=PECAS.pCabelo;grupo('pCabelo','Cabelos curtos',g.curtos);grupo('pCabelo','Cabelos afro',g.afro);grupo('pCabelo','Tranças',g.trancas);grupo('pCabelo','Dreadlocks',g.dread);grupo('pCabelo','Outros penteados',g.outros)},
 camisetas(){botao(L(),'Camiseta original',!cfg.pCima,()=>muda('pCima',null));grupo('pCima','Camisetas',PECAS.pCima.camisetas)},
 jaquetas(){botao(L(),'Sem moletom (camiseta original)',!cfg.pCima,()=>muda('pCima',null));grupo('pCima','Moletons',PECAS.pCima.moletons);grupo('pCima','Jaquetas',PECAS.pCima.jaquetas)},
 calcas(){botao(L(),'Calça original',!cfg.pBaixo,()=>muda('pBaixo',null));grupo('pBaixo','Calças',PECAS.pBaixo.calcas)},
 bermudas(){botao(L(),'Calça original',!cfg.pBaixo,()=>muda('pBaixo',null));grupo('pBaixo','Bermudas',PECAS.pBaixo.bermudas)},
 tenis(){for(const[v,n]of[[null,'Calçado original'],['corrida','Tênis de corrida preto'],['couro','Tênis de couro branco']])botao(L(),n,(cfg.pe||null)===v,()=>muda('pe',v));nota('Chinelo indisponível: o modelo do corpo não tem pés.')},sapatos(){nota('Nenhum sapato novo foi enviado. O original está em "Tênis".')},
 roupa(){nota('Pinta o conjunto inteiro.');paleta('cima')},calcado(){paleta('pes')},
 pele(){cores('pele',CORES.pele,'Tom')},
 acess(){for(const[k,n]of[['Cuban chain','Corrente'],['Silver cross','Cruz prateada'],['Gloves','Luvas']]){const off=cfg.acc?.[k];botao(L(),n+(off?': guardado':': em uso'),!off,()=>muda('acc',{...cfg.acc,[k]:!off}))}},
 aparencia(){cores('olhoCor',CORES.olhos,'Olhos');for(const[k,n,a,b]of[...AJUSTES.corpo,AJUSTES.rosto[0]])campo(n,{type:'range',min:a,max:b,step:.01,value:cfg[k]},v=>{cfg[k]=+v;montar()});nota('Personagem feminino: aguardando um modelo 3D. Formato de olhos, nariz e boca: o modelo ainda não tem essas deformações.')}};
function ui(){const y=L().scrollTop;L().innerHTML='';$('#mt').textContent=cat?CAT.find(c=>c[0]===cat)[2]:'Menu de interação';
 if(cat){botao(L(),'‹ Voltar',0,()=>{cat=null;enquadrar('corpo');ui()});if(cfg.modelo==='avatar'&&!['modelo','id','pele','aparencia'].includes(cat))nota('Ainda não disponível para o Personagem 2.');else if(!cfg.modelo&&['tenis','acess'].includes(cat))nota('Este item precisa de peças 3D que o Freemode ainda não tem.');else PAG[cat]()}
 else{for(const[k,i,n]of CAT)botao(L(),i+'  '+n,0,()=>{cat=k;enquadrar(/cabelo|pele|aparencia/.test(k)?'rosto':k==='id'?'busto':'corpo');L().scrollTop=0;ui()});
  botao(L(),'✔  Confirmar alterações',0,()=>{confirmar();abrir(false)});botao(L(),'↺  Desfazer',0,()=>{cfg=copia(salvo);cfg.sexo='m';montar();ui()});botao(L(),'▶  Rever apresentação',0,()=>{abrir(false);entrar()})}
 L().scrollTop=y;placa()}
const placa=()=>$('#placa').classList.toggle('vis',modo==='criador'&&intro>=1&&(!aberto||cat==='id'));
function enquadrar(q){quadro=q;zm=1}
function abrir(v){if(v){intro=1;boneco.position.x=0}aberto=v;cat=null;$('#mi').hidden=!v;enquadrar(v?'corpo':'busto');ui()}
$('#abrir').onclick=()=>abrir(!aberto);
for(const[n,a]of[['Frente',0],['Costas',Math.PI],['Direita',Math.PI/2],['Esquerda',-Math.PI/2]])botao($('#vistas'),n,0,()=>giro=a);
const zoom=d=>zm=T.MathUtils.clamp(zm+d*.25,.6,1.6);
botao($('#vistas'),'+',0,()=>zoom(-.6));botao($('#vistas'),'−',0,()=>zoom(.6));
function confirmar(){salvo=copia(cfg);try{localStorage.setItem('portoNeon',JSON.stringify(salvo))}catch(e){}}
function entrar(){intro=0;giro=0;enquadrar('corpo');const x0=1.2*innerWidth/innerHeight+.75;boneco.position.set(x0,0,0);boneco.rotation.y=-Math.PI/2;olho.set(x0*.25,.95,4.6);mira.set(x0*.25,.95,0);placa()}
const chat=criarChat({ident:()=>ident,jogando:()=>modo==='jogo'&&!extras.pausado,podeAbrir:()=>!armas?.aberta,soltar:()=>{teclas={};sx=sz=0;pulo=false;pino.style.transform='';tiro.solta()}});
const extras=criarExtras({R,sol,jogando:()=>modo==='jogo',roda:()=>armas?.aberta||chat.aberto,soltar:()=>{teclas={};sx=sz=0;pulo=false;pino.style.transform='';tiro.solta()}});
const armas=criarArmas(()=>boneco);
const tiro=criarTiro({armas,boneco:()=>boneco,cam,cena,mapa});
function trocar(m){chat.modo(m==='jogo');extras.modo(m==='jogo');tiro.modo(m==='jogo');modo=m;const j=m==='jogo';$('#criador').hidden=j;$('#jogo').hidden=!j;sala.visible=!j;mapa.visible=j;boneco.position.set(0,0,0);boneco.rotation.y=j?Math.PI:0;cena.fog=j?new T.Fog(0x8fc4e8,60,170):null;giro=yaw=vy=0;agach=corre=false;teclas={};$('#correr').className=$('#agachar').className='';anima(boneco,0,0,false,false);intro=1;armas.modo(j);if(!j){document.exitPointerLock?.();abrir(false)}redim()}
$('#comecar').onclick=()=>{confirmar();trocar('jogo')};$('#menu').onclick=()=>trocar('criador');
// câmera do criador
const olho=new T.Vector3(0,.95,4.5),mira=new T.Vector3(0,.95,0),QUADROS={corpo:[2.4,.93],busto:[1.2,1.38],rosto:[.62,1.6]};
function apresentar(dt){
 const andando=intro<1;
 if(andando){boneco.position.x=Math.max(0,boneco.position.x-.8*dt);if(!boneco.position.x){intro=1;enquadrar(aberto?'corpo':'busto');placa()}}
 boneco.rotation.y+=Math.atan2(Math.sin((andando?-Math.PI/2:giro)-boneco.rotation.y),Math.cos((andando?-Math.PI/2:giro)-boneco.rotation.y))*Math.min(1,dt*7);
 anima(boneco,0,andando?1.2:0,false,false,dt);
 const w=innerWidth,h=innerHeight,painel=aberto?$('#mi').offsetWidth+16:0,[alt,cy]=QUADROS[quadro],e=cfg.altura,tg=Math.tan(cam.fov*Math.PI/360);
 let d=alt*e/2/tg;if(quadro==='corpo')d=Math.max(d,.5/(tg*(w-painel)/h));
 const k=1-Math.exp(-dt*2.5),x=andando?boneco.position.x*.25:0;
 olho.lerp(new T.Vector3(x,cy*e,Math.max(.8,d*zm)),k);mira.lerp(new T.Vector3(x,cy*e,0),k);cam.position.copy(olho);cam.lookAt(mira);
 desvio+=(painel/2-desvio)*k;cam.setViewOffset(w,h,-desvio,0,w,h);
 sol.position.set(2,4,5);sol.target.position.set(0,1,0);
}
// entrada
let teclas={},vy=0,agach=false,corre=false,pulo=false,sx=0,sz=0,passo=0;
const alterna=()=>{agach=!agach;$('#agachar').className=agach?'on':''};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.code==='KeyM'&&!e.repeat&&modo==='criador')abrir(!aberto);teclas[e.code]=true;if(modo!=='jogo')return;if(e.code==='Space'){e.preventDefault();pulo=true}if(e.code==='KeyC'&&!e.repeat)alterna();if(e.code==='KeyF'&&!e.repeat&&!armas.aberta)socar(boneco)});
addEventListener('keyup',e=>teclas[e.code]=false);addEventListener('blur',()=>teclas={});
$('#pular').onpointerdown=()=>pulo=true;$('#agachar').onpointerdown=alterna;
$('#correr').onpointerdown=()=>{corre=!corre;$('#correr').className=corre?'on':''};
const dedos=new Map();
cv.onpointerdown=e=>{if(modo==='criador'){if(aberto){abrir(false);return}if(intro<1){intro=1;boneco.position.x=0;enquadrar('busto');placa()}}cv.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(modo==='jogo'&&e.pointerType==='mouse')cv.requestPointerLock?.()?.catch?.(()=>{})};
const olhar=(dx,dy)=>{if(modo==='jogo'){yaw-=dx*.005*extras.sens;pitch=T.MathUtils.clamp(pitch+dy*.004*extras.sens,-.1,1.2)}else giro+=dx*.01};
cv.onpointermove=e=>{const d=dedos.get(e.pointerId);if(document.pointerLockElement===cv)return olhar(e.movementX,e.movementY);if(!d)return;
 if(dedos.size===2&&modo==='criador'){const o=[...dedos].find(a=>a[0]!==e.pointerId)[1];zoom((Math.hypot(d[0]-o[0],d[1]-o[1])-Math.hypot(e.clientX-o[0],e.clientY-o[1]))*.012)}else olhar(e.clientX-d[0],e.clientY-d[1]);
 dedos.set(e.pointerId,[e.clientX,e.clientY])};
cv.onpointerup=cv.onpointercancel=e=>dedos.delete(e.pointerId);
addEventListener('wheel',e=>{if(e.target===cv)zoom(e.deltaY*.003)},{passive:true});
const st=$('#stick'),pino=st.firstChild;
const mover=e=>{if(!st.hasPointerCapture(e.pointerId))return;const r=st.getBoundingClientRect();let x=(e.clientX-r.x-r.width/2)/(r.width*.375),z=(e.clientY-r.y-r.height/2)/(r.height*.375);const l=Math.max(1,Math.hypot(x,z));sx=x/l;sz=z/l;pino.style.transform=`translate(${sx*38}px,${sz*38}px)`};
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
 if(pulo&&p.y<=chao+.01){vy=5.5;extras.pular()}pulo=false;
 vy-=14*dt;p.y+=vy*dt;if(p.y<=chao){if(vy<-3)extras.pousar();p.y=chao;vy=0}
 passo+=dt*v*(v>4?2:3);tiro.antes();anima(boneco,passo,l>.05?v:0,p.y>chao+.03,agach,dt);extras.passos(boneco.userData,p.y>chao+.03,l>.05?v:0);
 const alvo=new T.Vector3(p.x,p.y+1.35,p.z);let d=.6;
 while(d<4.5){const n=d+.2,x=alvo.x+Math.sin(yaw)*Math.cos(pitch)*n,z=alvo.z+Math.cos(yaw)*Math.cos(pitch)*n,y=alvo.y+Math.sin(pitch)*n;if(solidos.some(s=>s.w>1&&y<s.h&&Math.abs(x-s.x)<s.w+.2&&Math.abs(z-s.z)<s.d+.2))break;d=n}
 cam.position.set(alvo.x+Math.sin(yaw)*Math.cos(pitch)*d,Math.max(.3,alvo.y+Math.sin(pitch)*d),alvo.z+Math.cos(yaw)*Math.cos(pitch)*d);cam.lookAt(alvo);
 sol.position.set(p.x+4,8,p.z+6);sol.target.position.copy(p);tiro.depois(dt,yaw,pitch);minimapa(p,boneco.rotation.y,yaw);
}
function redim(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset();cam.updateProjectionMatrix()}
addEventListener('resize',redim);
let falha='';$('#criador').style.visibility='hidden';
try{const prog=n=>$('#erro').textContent='Carregando personagem… '+n+'%';await carregar(prog)}catch(e){falha='Modelo 3D não carregou: '+e.message}
cfg.sexo=salvo.sexo='m';montar();boneco.visible=!falha;salvarId();ui();redim();
// envia texturas e shaders à placa de vídeo antes de começar a cena
try{boneco.traverse?.(o=>{const t=o.material?.map;if(t)R.initTexture(t)});await R.compileAsync(cena,cam)}catch(e){console.warn(e)}
$('#criador').style.visibility='';entrar();
cv.addEventListener('webglcontextlost',()=>{const d=document.createElement('div');d.id='erro';d.textContent='O aparelho ficou sem memória de vídeo. Recarregue a página.';document.body.append(d)});if(falha)$('#erro').textContent=falha;else $('#erro').remove();
let antes=0;
R.setAnimationLoop(t=>{const dt=Math.min((t-antes)/1000,.05);antes=t;
 if(modo==='jogo'){if(!extras.pausado)jogar(dt)}else apresentar(dt);
 R.render(cena,cam)});
