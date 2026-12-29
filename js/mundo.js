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
export function cidade(){
 const g=new T.Group(),solidos=[];
 caixa(g,0,-.5,0,80,1,80,0x777d80);
 g.add(new T.GridHelper(80,40,0x555b60,0x666c70));
 const add=(x,z,w,h,d,c)=>{caixa(g,x,h/2,z,w,h,d,c);solidos.push({x,z,w:w/2,d:d/2,h})};
 add(4,4,2,.5,2,0xd9a441);add(7,4,2,1,2,0xc46b45);add(-6,3,3,3,3,0x4f7f86);add(0,-12,14,2.5,1,0x9aa3a8);add(12,-6,5,7,5,0x8b6f7d);add(-13,-10,6,9,6,0x66758f);
 for(const s of[-1,1]){add(s*40,0,1,3,80,0x596066);add(0,s*40,80,3,1,0x596066)}
 return{g,solidos};
}
