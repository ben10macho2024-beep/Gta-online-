import * as T from 'three';
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.95});
function caixa(g,x,y,z,w,h,d,c){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));o.position.set(x,y,z);o.receiveShadow=o.castShadow=true;g.add(o);return o}
function textura(w,h,desenhar){const c=document.createElement('canvas');c.width=w;c.height=h;desenhar(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function ruido(x,w,h,n,a){for(let i=0;i<n;i++){x.fillStyle=`rgba(${i%2?0:255},${i%2?0:255},${i%2?0:255},${Math.random()*a})`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}}
function plano(g,w,h,t,y,z){const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.9}));o.position.set(0,y,z);o.receiveShadow=true;g.add(o);return o}
export function estudio(){
 const g=new T.Group();
 plano(g,9,4.5,textura(1024,512,(x,w,h)=>{x.fillStyle='#314c45';x.fillRect(0,0,w,h);
  for(let j=0;j<18;j++)for(let i=-1;i<14;i++){x.fillStyle=`hsl(160 20% ${38+Math.random()*7}%)`;x.fillRect(i*80+(j%2)*40,j*29,76,25)}
  ruido(x,w,h,14000,.12)}),2.25,-1);
 plano(g,1.7,2.5,textura(512,752,(x,w,h)=>{x.fillStyle='#e8e6dd';x.fillRect(0,0,w,h);
  for(let y=90;y<h;y+=130){x.fillStyle='#0001';x.fillRect(0,y,w,3);x.fillStyle='#fff8';x.fillRect(0,y+3,w,3)}
  ruido(x,w,h,9000,.08);x.font='italic bold 30px sans-serif';
  for(let i=0;i<=20;i++){const y=60+i*33,m=i%4===0;x.fillStyle='#2c3133';x.fillRect(m?250:330,y,m?190:65,m?7:4);if(m){x.fillStyle='#8c3438';x.fillText((6-i/4)+"'",455,y+10)}}
  x.fillStyle='#c9b98acc';for(const[a,b,r]of[[25,25,-.7],[w-25,25,.7],[25,h-25,.7],[w-25,h-25,-.7]]){x.save();x.translate(a,b);x.rotate(r);x.fillRect(-45,-13,90,26);x.restore()}
 }),1.27,-.98);
 const chao=plano(g,9,7,textura(512,512,(x,w,h)=>{for(let j=0;j<8;j++)for(let i=0;i<8;i++){x.fillStyle=(i+j)%2?'#23333d':'#8d9a98';x.fillRect(i*64,j*64,64,64)}ruido(x,w,h,9000,.15)}),0,0);
 chao.rotation.x=-Math.PI/2;
 const tapete=plano(g,1.5,1.1,textura(256,192,(x,w,h)=>{x.fillStyle='#151b19';x.fillRect(0,0,w,h);x.fillStyle='#44564f';x.fillRect(12,12,w-24,h-24);ruido(x,w,h,6000,.25)}),.004,0);
 tapete.rotation.x=-Math.PI/2;
 caixa(g,0,.07,-.97,9,.14,.05,0x26332f);
 caixa(g,1.25,1.9,-.97,.42,.34,.04,0x777f7c);for(let i=0;i<6;i++)caixa(g,1.25,1.78+i*.048,-.945,.34,.018,.01,0x1d2422);
 const luz=new T.SpotLight(0xfff0dc,14,8,.55,.8);luz.position.set(-1.2,3.2,2.2);luz.target.position.set(0,1,0);g.add(luz,luz.target);
 const contra=new T.PointLight(0x9fc8ff,3,4);contra.position.set(1.3,2,-.4);g.add(contra);
 return g;
}
// centro e largura de cada rua (a do meio é a avenida)
export const RUAS=[[-92,9],[-58,9],[-28,9],[0,14],[30,9],[62,9],[92,9]];
const janelas=(base,rx,ry)=>{const t=textura(64,64,x=>{x.fillStyle=base;x.fillRect(0,0,64,64);x.fillStyle='#2f4250';for(const a of[8,40])x.fillRect(a,12,16,34);x.fillStyle='#fff3';for(const a of[8,40])x.fillRect(a,12,16,5)});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t};
export function cidade(){
 const g=new T.Group(),solidos=[],quadras=[],parques=[];
 let semente=7;const acaso=()=>(semente=(semente*16807)%2147483647)/2147483647,um=l=>l[acaso()*l.length|0];
 // cada tipo de peça vira um único InstancedMesh (poucas chamadas de desenho)
 const lotes={};const peca=(tipo,x,y,z,w,h,d,c)=>(lotes[tipo]??=[]).push([x,y,z,w,h,d,c]);
 const solido=(x,z,w,d,h)=>solidos.push({x,z,w:w/2,d:d/2,h});
 caixa(g,0,-.5,0,204,1,204,0x45484d);
 for(const[c,l]of RUAS)for(let t=-96;t<=96;t+=5){
  if(RUAS.some(([o,ol])=>Math.abs(t-o)<ol/2+4))continue;
  const cor=l>10?0xe0b52e:0xd9dbd8;peca('plano',c,.012,t,.18,.01,2.6,cor);peca('plano',t,.012,c,2.6,.01,.18,cor)}
 for(const[c,l]of RUAS)for(const[o,ol]of RUAS)for(const s of[-1,1])for(let k=-l/2+.8;k<l/2;k+=1.3){
  peca('plano',c+k,.014,o+s*(ol/2+1.8),.6,.01,2.2,0xcfd2cf);peca('plano',o+s*(ol/2+1.8),.014,c+k,2.2,.01,.6,0xcfd2cf)}
 for(let i=0;i<RUAS.length-1;i++)for(let j=0;j<RUAS.length-1;j++){
  const x0=RUAS[i][0]+RUAS[i][1]/2,x1=RUAS[i+1][0]-RUAS[i+1][1]/2,z0=RUAS[j][0]+RUAS[j][1]/2,z1=RUAS[j+1][0]-RUAS[j+1][1]/2;
  const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,centro=Math.hypot(cx,cz)<50;
  peca('plano',cx,.02,cz,w,.03,d,0xa9a69e);quadras.push([x0,z0,w,d]);
  const parque=!centro&&acaso()<.18;
  if(parque){peca('plano',cx,.028,cz,w-5,.03,d-5,0x5c8a45);parques.push([x0+2.5,z0+2.5,w-5,d-5]);
   for(let n=0;n<9;n++){const x=cx+(n%3-1)*w/4,z=cz+((n/3|0)-1)*d/4;peca('plano',x,1.2,z,.5,2.4,.5,0x6b4a30);peca('copa',x,3.2,z,2.6,2.6,2.6,0x3f7a38);solido(x,z,.5,.5,5)}continue}
  const bw=(w-6)/2,bd=(d-6)/2;
  for(const a of[-1,1])for(const b of[-1,1]){
   const x=cx+a*(bw/2+.7),z=cz+b*(bd/2+.7),lw=bw*(.8+acaso()*.2),ld=bd*(.8+acaso()*.2);
   if(!centro&&acaso()<.55){const h=3+acaso();peca('baixo',x,h/2,z,lw*.8,h,ld*.8,um([0xf0d9b5,0xd8e2dc,0xe9b9a0,0xc9d6ea]));peca('telhado',x,h+1,z,lw*.62,2,ld*.62,um([0x9a4a36,0x5a5f68]));solido(x,z,lw*.8,ld*.8,h+2);continue}
   const tipo=centro&&acaso()<.6?'alto':'medio',h=tipo==='alto'?18+acaso()*20:7+acaso()*7;
   peca(tipo,x,h/2,z,lw,h,ld,um([0xd9c3a5,0xb9c6cc,0xc98f76,0xe6e1d3,0x93a7b5,0xbfae8e]));peca('plano',x,h+.2,z,lw+.4,.4,ld+.4,0x6d6a66);solido(x,z,lw,ld,h)}
 }
 for(const s of[-1,1]){peca('plano',s*101,1.5,0,1,3,203,0x6f7276);peca('plano',0,1.5,s*101,203,3,1,0x6f7276);solido(s*101,0,1,203,9);solido(0,s*101,203,1,9)}
 const box=new T.BoxGeometry(),tex={baixo:janelas('#eee',3,1),medio:janelas('#ddd',3,3),alto:janelas('#ccd',4,9)};
 const geo={copa:new T.IcosahedronGeometry(.5,1),telhado:new T.ConeGeometry(.95,1,4).rotateY(Math.PI/4)};
 const o=new T.Object3D(),cor=new T.Color();
 for(const[tipo,l]of Object.entries(lotes)){
  const im=new T.InstancedMesh(geo[tipo]||box,new T.MeshStandardMaterial({map:tex[tipo]||null,roughness:.95}),l.length);
  l.forEach(([x,y,z,w,h,d,c],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,cor.set(c))});
  im.receiveShadow=true;im.castShadow=tipo!=='plano';im.computeBoundingSphere();g.add(im)}
 return{g,solidos,quadras,parques};
}
