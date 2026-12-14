import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { batch, prism, surface, V, withBid } from './geometry.js';
import { WEST, dz, groundAt } from './terrain.js';

export function parkCrown(){
  const main=new THREE.IcosahedronGeometry(1,0).scale(.86,1, .86).translate(0,1.15,0);
  const sides=[-1,1].map(k=>new THREE.OctahedronGeometry(1,0)
    .scale(.58,.82,.66).translate(k*.49,.69,k*.24));
  return mergeGeometries([main,...sides],false);
}

export function streetCrown(){
  const lobes=[];
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3, w=j ? .63:.85, reach=j ? .51:0;
    const g=new THREE.IcosahedronGeometry(1,j?0:1);
    g.scale(w,(j ? .235:.32)/.42,w);
    g.rotateY(a);
    g.translate(Math.cos(a)*reach,((j ? .58:.72)-.62)/.42,-Math.sin(a)*reach);
    lobes.push(g);
  }
  return mergeGeometries(lobes,false);
}

export function addBranches(root,ST,wood){
  const branches=[];
  for(const [x,y,h,r,v,z] of ST){
    for(let j=0;j<3;j++){
      const dir=2*Math.PI*(v+j/3), reach=j?r*.51:0;
      const tip=V(x+Math.cos(dir)*reach,y+Math.sin(dir)*reach,z+h*(j ? .58:.72));
      const delta=tip.clone().sub(V(x,y,z+h*.32));
      const branch=new THREE.CylinderGeometry(.065,.15,delta.length(),5,1,true);
      branch.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize()));
      branch.translate(...tip.clone().addScaledVector(delta,-.5).toArray());
      branches.push(branch);
    }
  }
  batch(root,'branches',branches,wood);
}

function pavingFace(t,z,kind,roads){
  const g=surface(t,z);
  if(kind==='line')return g;
  for(const {p0:[x,y],p1,width,side} of roads){
    const dx=p1[0]-x,dy=p1[1]-y,L=Math.hypot(dx,dy);
    const uv=t.map(([a,b])=>{
      const u=((a-x)*dx+(b-y)*dy)/L;
      const d=side*((b-y)*dx-(a-x)*dy)/L-3.5;
      return [u,kind==='asphalt' ? d/width : Math.max(-d,d-width)/3.5];
    });
    if(uv.every(([u,v])=>u>=-.001 && u<=L+.001 && v>=-.001 && v<=1.001)){
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));
      return g;
    }
  }
  throw new Error('舗装と道路基準線が一致しません '+kind);
}

function slope(){
  const {x0,y0,x1,y1}=WEST, cut=(a,b,f)=>{const v=[a];while(v.at(-1)<b-1e-6)v.push(Math.min(b,v.at(-1)+f(v.at(-1))));return v;};
  const X=cut(x0,x1,x=>x<-240?20:x>=-118&&x<-102?2:x>=-220?6:20), Y=cut(y0,y1,y=>(y>=40&&y<56)||y>=236?3:12);
  const pos=[],idx=[];
  for(const y of Y)for(const x of X)pos.push(x,groundAt(x,y)-.03,-y);
  for(let j=1;j<Y.length;j++)for(let i=1;i<X.length;i++){const a=(j-1)*X.length+i-1,b=a+X.length;idx.push(a,a+1,b+1,a,b+1,b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}

export function buildSite(D,{site,cityLine}){
  const root=new THREE.Group();root.name='site';
  const G=D.ground_z;

  const hall=D.campus[0].p, joho=D.slabs.find(s=>s.z===G).p;
  const plaza=[[-42.5,166],[-42,68.3],[-41,63.9],[-36.6,61.2],[23.2,37.2],...joho.slice(10),joho[0],joho[1],
    ...hall.slice(0,6),[-10.19,197.2],[-41,197.2],[-41,167]];

  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]], {x0,y0,x1,y1}=WEST, R=480;
  const lots=[surface(rect(x1,-R,R,R),G-.03,plaza),surface(rect(-R,y1,x1,R),G-.03),surface(rect(-R,-R,x1,y0),G-.03),
    surface(rect(-R,y0,x0,y1),G-.03),surface(rect(-3000,-3000,3000,3000),G-.03,rect(-R,-R,R,R))];
  batch(root,'lot',lots,site.lot,false,false);
  batch(root,'west-lot',[slope()],site.lot,false,false);
  batch(root,'plaza',[surface(plaza,G-.03)],site.ground,false,false);
  batch(root,'park',D.parks.map(p=>surface(p,G+.04)),site.park,false,false);
  const pavement={sidewalk:.03,asphalt:.02,line:.035};
  for(const [k,triangles] of Object.entries(D.paving)){
    const lift=pavement[k];
    batch(root,k,triangles.map(t=>pavingFace(t,G+lift,k,D.site.roads)),site[k],false,false);
  }
  const walls=[],roofs=[];
  D.context.forEach(({p,h},i)=>{
    const c=k=>p.reduce((a,v)=>a+v[k],0)/p.length, d=dz(c(0),c(1));
    const pr=prism(p,Math.min(G,...p.map(v=>groundAt(...v)))-(d?1:0),G+d+h);
    walls.push(withBid(pr.walls,i*.6180339%1*100));
    roofs.push(pr.cap);
  });
  batch(root,'blocks',walls,site.city,cityLine,true);
  batch(root,'skyline',roofs,site.cityRoof,false,false);
  return root;
}
