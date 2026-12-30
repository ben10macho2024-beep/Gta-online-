// Roda de armas do Porto Neon. Só a pistola e as mãos livres; 6 espaços vazios.
import * as T from 'three';
export function criarArmas(boneco){
 const municao={pente:12,reserva:500}; // estrutura simples: ainda não há tiro
 const ITENS={0:{id:'pistola',nome:'Pistola',info:()=>municao.pente+' / '+municao.reserva},4:{id:'maos',nome:'Desarmado',info:()=>''}};
 const icone='<path d="M-28-13H26V-2H-3L-6 3H-10L-12 17H-25L-19-2H-28Z"/><path d="M-6-2Q-4 9 -12 8" fill="none" stroke="currentColor" stroke-width="2"/>';
 let atual='maos',alvo=4,aberta=false,arma=null,emJogo=false,mx=0,my=0;
 const P=(r,a)=>(200+r*Math.sin(a))+' '+(200-r*Math.cos(a));
 let fatias='';
 for(let i=0;i<8;i++){const c=i*Math.PI/4,a=c-.375,b=c+.375,it=ITENS[i],x=200+142*Math.sin(c),y=200-142*Math.cos(c);
  fatias+=`<g data-i="${i}" class="${it?'tem':'vazio'}"><path d="M${P(190,a)}A190 190 0 0 1 ${P(190,b)}L${P(96,b)}A96 96 0 0 0 ${P(96,a)}Z"/><g transform="translate(${x} ${y})">${!it?'<text class="v">—</text>':it.id==='pistola'?'<g class="ic">'+icone+'</g><text class="m" y="34"></text>':'<text class="v">MÃOS</text>'}</g></g>`}
 const botao=document.createElement('button');botao.id='armas';botao.setAttribute('aria-label','Armas (segure Tab)');botao.innerHTML='<svg viewBox="-32 -20 64 40">'+icone+'</svg>';
 document.querySelector('#jogo').append(botao);
 const tela=document.createElement('div');tela.id='roda';
 tela.innerHTML=`<svg viewBox="0 0 400 400">${fatias}<text id="rn" x="200" y="192"></text><text id="ri" x="200" y="220"></text></svg><button aria-label="Fechar">✕</button>`;
 document.body.append(tela);
 const grupos=[...tela.querySelectorAll('g[data-i]')];
 function pintar(){
  grupos.forEach((g,i)=>{g.classList.toggle('sel',i===alvo);g.classList.toggle('uso',ITENS[i]?.id===atual)});
  const it=ITENS[alvo];tela.querySelector('#rn').textContent=it?it.nome:'Vazio';tela.querySelector('#ri').textContent=it?it.info():'';
  tela.querySelector('.m').textContent=ITENS[0].info();
 }
 function criarPistola(mao,ossos){
  const g=new T.Group(),mat=new T.MeshStandardMaterial({color:0x1b1d20,metalness:.6,roughness:.45});
  const peca=(w,h,d,x,y,rz=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,0);m.rotation.z=rz;m.castShadow=true;g.add(m)};
  peca(.19,.038,.03,.04,.035);peca(.14,.02,.026,.025,.008);peca(.042,.1,.028,-.025,-.04,-.25);
  // eixos calculados pelos dedos: cano (x) segue os dedos, topo (y) vai para o polegar
  const x=ossos.RightHandMiddle1.position.clone().normalize(),t=ossos.RightHandThumb1.position;
  const y=t.clone().addScaledVector(x,-t.dot(x)).normalize(),z=new T.Vector3().crossVectors(x,y);
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  g.position.copy(ossos.RightHandMiddle1.position).multiplyScalar(.85);
  mao.add(g);return g;
 }
 function mostrar(){
  const o=boneco()?.userData.ossos;
  if(!arma&&atual==='pistola'&&o?.RightHand&&o.RightHandMiddle1&&o.RightHandThumb1)arma=criarPistola(o.RightHand,o);
  if(arma)arma.visible=emJogo&&atual==='pistola';
  botao.classList.toggle('on',atual==='pistola');
 }
 function abrir(){if(aberta||!emJogo)return;aberta=true;mx=my=0;alvo=atual==='pistola'?0:4;pintar();tela.classList.add('vis')}
 function fechar(confirma){if(!aberta)return;aberta=false;tela.classList.remove('vis');if(confirma&&ITENS[alvo]){atual=ITENS[alvo].id;mostrar()}}
 const girar=()=>{alvo=alvo===0?4:0;pintar()}; // alterna entre os itens que o personagem tem
 botao.onpointerdown=e=>{e.preventDefault();abrir()};
 tela.querySelector('button').onpointerdown=e=>{e.stopPropagation();fechar(false)};
 tela.onpointerdown=e=>{e.preventDefault();const g=e.target.closest('g[data-i]');
  if(!g)return fechar(e.pointerType==='mouse'&&e.target.id!=='roda'); // toque fora cancela
  const i=+g.dataset.i;if(ITENS[i]){alvo=i;fechar(true)}};
 addEventListener('keydown',e=>{
  if(e.code==='Tab'&&emJogo){e.preventDefault();if(!e.repeat)abrir();return}
  if(!aberta)return;
  if(e.code==='Escape')fechar(false);
  else if(e.code.startsWith('Arrow')){e.preventDefault();girar()}
 });
 addEventListener('keyup',e=>{if(e.code==='Tab'&&aberta){e.preventDefault();fechar(true)}});
 // capture: enquanto a roda está aberta, o mouse não gira a câmera
 addEventListener('pointermove',e=>{
  if(!aberta||e.pointerType!=='mouse')return;e.stopPropagation();
  if(document.pointerLockElement){mx+=e.movementX;my+=e.movementY;const n=Math.hypot(mx,my);if(n>90){mx*=90/n;my*=90/n}}
  else{mx=e.clientX-innerWidth/2;my=e.clientY-innerHeight/2}
  if(Math.hypot(mx,my)>30){alvo=(Math.round(Math.atan2(mx,-my)/(Math.PI/4))+8)%8;pintar()}
 },true);
 addEventListener('wheel',e=>{if(aberta){e.preventDefault();e.stopPropagation();girar()}},{capture:true,passive:false});
 addEventListener('blur',()=>fechar(false));
 document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)fechar(false)}); // Esc no PC
 return{municao,get atual(){return atual},get arma(){return arma},get aberta(){return aberta},modo(j){emJogo=j;fechar(false);mostrar()}};
}
