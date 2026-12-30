// Troca das 8 animações do personagem Freemode. A movimentação continua no main.js.
import * as T from 'three';
const NATURAL={Walking:1.59,Running:4.24,Sprint:5.5,CrouchedWalking:1.27}; // m/s de cada clipe
function trocar(u,nome,fade=.18,inicio=0){
 const a=u.acoes[nome];if(u.atual===a)return;
 a.reset().setEffectiveWeight(1).fadeIn(fade).play();a.time=inicio;u.atual?.fadeOut(fade);u.atual=a;
}
export function socar(u){if(u.freemode&&!u.noAr&&!(u.golpe>0))u.pedido=true}
export function animarFreemode(u,v,noAr,agachado,dt){
 const andando=v>.1;u.noAr=noAr;
 if(u.pedido){u.pedido=false;u.golpe=u.acoes.CrossPunch.getClip().duration/1.3;u.t=0;trocar(u,'CrossPunch',.1)}
 if(u.golpe>0){u.golpe-=dt;u.t+=dt;if(noAr||(andando&&u.t>.8))u.golpe=0}
 if(noAr){
  // pula o agachamento inicial do clipe, porque a física já sobe o personagem
  trocar(u,'Jumping',.08,.35);u.atual.timeScale=1.1;
 }else if(u.golpe>0){u.atual.timeScale=1.3}
 else{
  const nome=agachado?(andando?'CrouchedWalking':'CrouchedIdle'):!andando?'Idle':v>=5?'Sprint':v>2.7?'Running':'Walking';
  trocar(u,nome);
  u.atual.timeScale=NATURAL[nome]?T.MathUtils.clamp(v/NATURAL[nome],.7,1.65):1;
 }
 u.mixer.update(dt);
}
