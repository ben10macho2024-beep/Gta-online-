// Pausa, configurações, botões de toque personalizáveis e sons do personagem.
export function criarExtras({R,sol,jogando,roda,soltar}){
 const $=s=>document.querySelector(s),CHAVE='portoNeonOpc';
 const op={graf:'media',sens:1,vol:.6,pos:{}};try{Object.assign(op,JSON.parse(localStorage.getItem(CHAVE)))}catch(e){}
 const salvar=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(op))}catch(e){}};
 let pausado=false,editando=false,ctx=null,ruido,ult={},quando=0;
 // gráficos: [escala máxima de pixels, sombras, tamanho da sombra]
 const G={baixa:[.9,false,512],media:[1.75,true,1024],alta:[2,true,2048]};
 function graficos(){const[pr,s,t]=G[op.graf]||G.media;R.setPixelRatio(Math.min(devicePixelRatio,pr));sol.castShadow=s;
  if(sol.shadow.mapSize.x!==t){sol.shadow.mapSize.set(t,t);sol.shadow.map?.dispose();sol.shadow.map=null}}
 // sons sintetizados (não há arquivos de áudio)
 function ligar(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  if(!ctx){ctx=new C();ruido=ctx.createBuffer(1,ctx.sampleRate*.25,ctx.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(ctx.state!=='running')ctx.resume()}
 for(const e of['pointerdown','pointerup','touchend','keydown'])addEventListener(e,ligar,true);
 function som(freq,dur,forca,tipo='lowpass'){if(!ctx||ctx.state!=='running'||!op.vol)return;
  const t=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=ruido;f.type=tipo;f.frequency.value=freq*(.9+Math.random()*.2);
  g.gain.setValueAtTime(forca*op.vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(ctx.destination);s.start(t);s.stop(t+dur)}
 const PASSOS={Walking:[.03,.47],Running:[.38,.86],Sprint:[.31,.81],CrouchedWalking:[.23,.52]};
 function passos(u,noAr,v){const a=u.atual;if(!a?.getClip)return;const n=a.getClip().name,fase=a.time/a.getClip().duration,antes=ult.n===n?ult.fase:fase;ult={n,fase};
  if(noAr||v<.1||!PASSOS[n])return;const agora=performance.now();
  if(agora-quando>220&&PASSOS[n].some(p=>fase>=antes?antes<p&&fase>=p:p>antes||p<=fase)){quando=agora;
   const corre=n==='Running'||n==='Sprint';som(corre?900:650,corre?.11:.09,n==='CrouchedWalking'?.18:corre?.55:.35)}}
 // interface
 document.body.insertAdjacentHTML('beforeend',`<div id="pm" hidden><div></div></div>`);
 $('#jogo').insertAdjacentHTML('beforeend','<button id="pausa" aria-label="Pausar">❚❚ Pausa · v30</button>');
 const pm=$('#pm'),caixa=pm.firstChild;
 function btn(txt,f,on){const b=document.createElement('button');b.textContent=txt;if(on)b.className='on';b.onclick=f;caixa.append(b);return b}
 function titulo(t){caixa.innerHTML='';const h=document.createElement('h2');h.textContent=t;caixa.append(h)}
 function desliza(rot,min,max,v,f){const l=document.createElement('label'),i=document.createElement('input');l.textContent=rot;Object.assign(i,{type:'range',min,max,step:.05,value:v});i.oninput=()=>{f(+i.value);salvar()};l.append(i);caixa.append(l)}
 function principal(){titulo('Jogo pausado');btn('▶ Continuar',continuar);btn('Mudar botões',botoes);btn('Configurações',config)}
 function config(){titulo('Configurações');for(const[k,n]of[['baixa','Gráficos: Baixa'],['media','Gráficos: Média'],['alta','Gráficos: Alta']])btn(n,()=>{op.graf=k;graficos();salvar();config()},op.graf===k);
  desliza('Sensibilidade da câmera',.3,2.5,op.sens,v=>op.sens=v);desliza('Volume dos sons',0,1,op.vol,v=>{op.vol=v;som(650,.09,.35)});btn('‹ Voltar',principal)}
 function botoes(){titulo('Mudar botões');const p=document.createElement('p');const toque=!matchMedia('(hover:hover) and (pointer:fine)').matches;
  p.textContent=toque?'Opcional: arraste os botões e ajuste o tamanho.':'Disponível apenas em telas de toque.';caixa.append(p);
  if(toque)btn('Personalizar',editar);btn('Restaurar padrão',()=>{op.pos={};salvar();aplicar();p.textContent='Botões restaurados.'});btn('‹ Voltar',principal)}
 function pausar(){if(pausado||!jogando()||roda())return;pausado=true;soltar();principal();pm.hidden=false}
 function continuar(){fimEdicao();pausado=false;pm.hidden=true;ult={}}
 // posição e tamanho: usa translate/scale, que não mexem no layout original
 const IDS=['stick','correr','agachar','pular','atirar','recarregar','armas'];
 const lado=()=>innerWidth>innerHeight?'h':'v';
 function aplicar(){for(const id of IDS){const el=$('#'+id);if(!el)continue;const p=op.pos[lado()]?.[id];el.style.translate=p?p[0]*innerWidth+'px '+p[1]*innerHeight+'px':'';el.style.scale=p?p[2]:''}}
 addEventListener('resize',()=>{aplicar();if(editando)fimEdicao(),botoes()});
 let escondidos=[];
 function fimEdicao(){if(!editando)return;editando=false;pm.classList.remove('edit');for(const el of escondidos)el.hidden=true;escondidos=[]}
 function editar(){editando=true;pm.classList.add('edit');titulo('Toque e arraste');
  const pos=op.pos[lado()]??={};let sel=null,cursor;
  escondidos=['atirar','recarregar'].map(i=>$('#'+i)).filter(e=>e?.hidden);escondidos.forEach(e=>e.hidden=false);
  const dado=id=>pos[id]??=[0,0,1];
  desliza('Tamanho do selecionado',.7,1.5,1,v=>{if(sel){dado(sel)[2]=v;aplicar();contornos()}});cursor=caixa.querySelector('input');
  btn('Restaurar padrão',()=>{op.pos={};salvar();fimEdicao();aplicar();botoes()});btn('Concluir',()=>{salvar();fimEdicao();botoes()});
  const marcas={};
  function contornos(){for(const id in marcas){const r=$('#'+id).getBoundingClientRect();Object.assign(marcas[id].style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'});marcas[id].classList.toggle('sel',id===sel)}}
  for(const id of IDS){if(!$('#'+id))continue;const m=document.createElement('i');marcas[id]=m;pm.append(m);let a=null;
   m.onpointerdown=e=>{sel=id;cursor.value=dado(id)[2];m.setPointerCapture(e.pointerId);a=[e.clientX,e.clientY];contornos()};
   m.onpointermove=e=>{if(!a||!m.hasPointerCapture(e.pointerId))return;const r=$('#'+id).getBoundingClientRect(),d=dado(id);
    const dx=Math.max(-r.x,Math.min(innerWidth-r.right,e.clientX-a[0])),dy=Math.max(-r.y,Math.min(innerHeight-r.bottom,e.clientY-a[1]));
    d[0]+=dx/innerWidth;d[1]+=dy/innerHeight;a=[e.clientX,e.clientY];aplicar();contornos()}}
  contornos()}
 const limpar=()=>pm.querySelectorAll(':scope>i').forEach(m=>m.remove());
 new MutationObserver(()=>{if(!editando)limpar()}).observe(caixa,{childList:true});
 $('#pausa').onclick=pausar;
 // registrado antes dos outros sistemas: pausado, o teclado não chega neles
 addEventListener('keydown',e=>{if(!jogando())return;
  if(e.code==='Escape'){if(pausado){e.stopImmediatePropagation();if(!e.repeat)continuar()}else if(!roda()&&!e.repeat){e.stopImmediatePropagation();pausar()}}
  else if(pausado&&e.target.tagName!=='INPUT'){e.stopImmediatePropagation();e.preventDefault()}},true);
 // no PC, com o mouse preso, o Esc só solta o mouse: isso também pausa
 let tinhaRoda=false;
 document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){tinhaRoda=false;return}tinhaRoda=!!roda();setTimeout(()=>{if(!tinhaRoda)pausar()})});
 addEventListener('blur',()=>pausar());
 graficos();aplicar();
 return{get pausado(){return pausado},get sens(){return op.sens},passos,pular:()=>som(1400,.16,.3,'bandpass'),pousar:()=>som(260,.2,.9),modo(j){if(!j)continuar()}};
}
