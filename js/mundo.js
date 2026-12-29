import * as T from 'three';
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.95});
function caixa(g,x,y,z,w,h,d,c){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));o.position.set(x,y,z);o.receiveShadow=o.castShadow=true;g.add(o);return o}
export function estudio(){
 const g=new T.Group();
 caixa(g,0,-.05,0,8,.1,6,0x2d4a52);caixa(g,0,.005,0,1.5,.01,1.1,0x47605a);
 for(let y=0;y<12;y++)for(let x=-6;x<=6;x++)caixa(g,x*.62+(y%2)*.31,y*.27+.14,-1,.6,.25,.1,0x5f8a7c);
 caixa(g,0,1.3,-.92,1.7,2.6,.04,0xe9e8e1);
 for(let i=0;i<13;i++)caixa(g,i%4?.55:.45,.4+i*.15,-.895,i%4?.2:.4,.012,.005,0x33383a);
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
