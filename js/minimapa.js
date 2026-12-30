const E=3,M=102; // pixels por metro e meia largura do mapa
export function criarMinimapa(canvas,{solidos,quadras,parques}){
 const base=document.createElement('canvas');base.width=base.height=M*2*E;
 const b=base.getContext('2d'),ret=(c,x,z,w,d)=>{b.fillStyle=c;b.fillRect((x+M)*E,(z+M)*E,w*E,d*E)};
 ret('#3a3f42',-M,-M,M*2,M*2);
 for(const q of quadras)ret('#7b8083',...q);for(const q of parques)ret('#4f7446',...q);
 for(const s of solidos)if(s.w>1&&s.w<40&&s.d<40)ret('#868b8e',s.x-s.w,s.z-s.d,s.w*2,s.d*2);
 const c=canvas.getContext('2d'),W=canvas.width=300,H=220;canvas.height=H+22;
 return(p,rumo,yaw)=>{
  const px=W/2,py=H*.65;c.fillStyle='#3a3f42';c.fillRect(0,0,W,H);
  c.save();c.translate(px,py);c.rotate(yaw);c.scale(1.5,1.5);c.drawImage(base,-(p.x+M)*E,-(p.z+M)*E);c.restore();
  c.save();c.translate(px,py);c.rotate(Math.PI-rumo+yaw);c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;
  c.beginPath();c.moveTo(0,-14);c.lineTo(10,11);c.lineTo(0,5);c.lineTo(-10,11);c.closePath();c.stroke();c.fill();c.restore();
  const nx=Math.max(14,Math.min(W-14,px+Math.sin(yaw)*200)),ny=Math.max(14,Math.min(H-14,py-Math.cos(yaw)*200));
  c.fillStyle='#000';c.beginPath();c.arc(nx,ny,12,0,7);c.fill();c.fillStyle='#fff';c.font='bold 16px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('N',nx,ny);
  c.fillStyle='#14181a';c.fillRect(0,H,W,22);
  let x=0;for(const[cor,parte]of[['#76c77a',.5],['#1f6f8f',.25],['#f2e23c',.25]]){c.fillStyle=cor;c.fillRect(x+2,H+4,W*parte-4,14);x+=W*parte}
 };
}
