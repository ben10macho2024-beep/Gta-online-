// Chat multiplayer: Supabase Realtime (canal privado). O envio passa pela função enviar_chat (supabase.sql).
import {SUPABASE_URL,SUPABASE_KEY} from './chat-config.js';
const SDK='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm';
const MAX=120;
export function criarChat({ident,jogando,podeAbrir,soltar}){
 const jogo=document.querySelector('#jogo'),url=SUPABASE_URL.trim(),chave=SUPABASE_KEY.trim();
 let aberto=false,ultimo=0,sb=null,canal=null,ligado=false,online=false,vez=0,tentativas=0,relogio=0,msgs=[],sala='geral';
 jogo.insertAdjacentHTML('beforeend',`<button id="chatbtn" aria-label="Chat (T)">💬</button><div id="feed"></div>
  <form id="chat" hidden autocomplete="off"><header><b>CHAT</b><select aria-label="Sala"><option value="geral">Geral</option><option value="sala2">Sala 2</option><option value="sala3">Sala 3</option></select><small></small><button type="button" aria-label="Fechar">✕</button></header>
  <ul></ul><div><input maxlength="${MAX}" enterkeyhint="send" placeholder="Mensagem"><button>Enviar</button></div><span>0/${MAX}</span></form>`);
 const $=s=>jogo.querySelector(s),caixa=$('#chat'),lista=$('#chat ul'),campo=$('#chat input'),estado=$('#chat small'),feed=$('#feed'),botao=$('#chatbtn');
 const nome=()=>String(ident().nome||'').trim().slice(0,12)||'Jogador';
 function linha(tag,m){const e=document.createElement(tag),b=document.createElement('b');b.textContent=m.n+'#'+m.u+': ';e.append(b,m.t);return e}
 function pintar(){lista.replaceChildren(...msgs.map(m=>linha('li',m)));lista.scrollTop=lista.scrollHeight}
 function receber(m){if(!m||typeof m.t!=='string'||typeof m.n!=='string')return;msgs.push(m);if(msgs.length>40)msgs.shift();pintar();
  const e=linha('p',m);feed.append(e);while(feed.children.length>4)feed.firstChild.remove();setTimeout(()=>e.remove(),9000);
  if(!aberto&&m.u!==meu)botao.classList.add('novo')}
 let meu='';
 // chave secreta no site daria acesso total ao banco: o chat se recusa a usá-la
 let segredo=chave.startsWith('sb_secret_');try{segredo||=JSON.parse(atob(chave.split('.')[1])).role==='service_role'}catch(e){}
 const configurado=url&&chave&&!segredo;
 if(!configurado){estado.textContent=segredo?'chave secreta! troque':'não configurado';campo.disabled=true;campo.placeholder='Veja o arquivo CHAT.md'}
 let carga=null;
 const carregar=()=>carga??=(async()=>{const{createClient}=await import(SDK);sb=createClient(url,chave)})().catch(e=>{carga=null;throw e});
 async function entrar(){const{data}=await sb.auth.getSession();let s=data.session;
  if(!s){const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;s=r.data.session}
  meu=s.user.id.slice(-4);await sb.realtime.setAuth()}
 function largar(){clearTimeout(relogio);online=false;if(canal){const c=canal;canal=null;sb.removeChannel(c)}}
 // reconexão: tenta de novo com espera crescente (1, 2, 4… até 30 s)
 function tentar(v){if(v!==vez||!ligado)return;online=false;estado.textContent='reconectando…';clearTimeout(relogio);
  relogio=setTimeout(conectar,Math.min(30000,1000*2**tentativas++))}
 async function conectar(){if(!configurado||!ligado)return;const v=++vez;largar();estado.textContent='conectando…';
  try{await carregar();await entrar();if(v!==vez)return;
   canal=sb.channel('porto:'+sala,{config:{private:true}})
    .on('broadcast',{event:'msg'},e=>{if(v===vez)receber(e.payload)})
    .subscribe(st=>{if(v!==vez)return;if(st==='SUBSCRIBED'){online=true;tentativas=0;estado.textContent='online'}else tentar(v)});
  }catch(e){tentar(v)}}
 function desligar(){ligado=false;vez++;if(sb)largar();msgs=[];pintar();feed.replaceChildren()}
 addEventListener('online',()=>{if(ligado){tentativas=0;conectar()}});
 addEventListener('offline',()=>{if(ligado){online=false;estado.textContent='sem internet'}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ligado&&!online){tentativas=0;conectar()}});
 $('#chat select').onchange=e=>{sala=e.target.value;msgs=[];pintar();feed.replaceChildren();tentativas=0;conectar()};
 async function enviar(){
  const t=campo.value.trim().slice(0,MAX);if(!t||!configurado)return;
  if(!online){estado.textContent='sem conexão';return}
  if(Date.now()-ultimo<2100){estado.textContent='aguarde 2 segundos';return}
  ultimo=Date.now();campo.value='';contar();
  const{error}=await sb.rpc('enviar_chat',{sala,nome:nome(),texto:t}).then(r=>r,e=>({error:e}));
  if(error){estado.textContent=error.message?.includes('muito_rapido')?'aguarde 2 segundos':'não enviada';campo.value=t;contar()}else estado.textContent='online'
 }
 const contar=()=>$('#chat span').textContent=campo.value.length+'/'+MAX;
 function abrir(){if(aberto||!jogando()||!podeAbrir())return;aberto=true;soltar();caixa.hidden=false;feed.hidden=true;botao.classList.remove('novo');
  if(document.pointerLockElement)document.exitPointerLock();campo.focus();lista.scrollTop=lista.scrollHeight} // foco no mesmo toque: abre o teclado no iPhone
 function fechar(){if(!aberto)return;aberto=false;campo.blur();caixa.hidden=true;feed.hidden=false;scrollTo(0,0)}
 botao.onclick=()=>aberto?fechar():abrir();
 caixa.onsubmit=e=>{e.preventDefault();enviar();campo.focus()};
 $('#chat header button').onclick=fechar;campo.oninput=contar;
 document.querySelector('#cena').addEventListener('pointerdown',fechar); // tocar no jogo fecha o chat
 // registrado antes dos outros sistemas: digitando, as teclas não mexem no personagem
 addEventListener('keydown',e=>{
  if(aberto){e.stopImmediatePropagation();
   if(e.isComposing)return;
   if(e.key==='Escape'){e.preventDefault();fechar()}
   else if(e.key==='Enter'){e.preventDefault();if(campo.value.trim())enviar();else fechar()}
   else if(e.key==='Tab')e.preventDefault()}
  else if(e.code==='KeyT'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&jogando()&&podeAbrir()){e.preventDefault();e.stopImmediatePropagation();abrir()}
 },true);
 return{get aberto(){return aberto},fechar,modo(j){if(j){if(!ligado){ligado=true;tentativas=0;conectar()}}else{fechar();desligar()}}};
}
