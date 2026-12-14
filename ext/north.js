import * as THREE from 'three'
import {boxGeo,prism,surface} from './geometry.js'
import {groundAt} from './terrain.js'
const box=(x0,y0,z0,x1,y1,z1)=>{const g=new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0);g.translate((x0+x1)/2,(z0+z1)/2,-(y0+y1)/2);return g}
const cyl=(x,y,r,z0,z1,n=16)=>{const g=new THREE.CylinderGeometry(r,r,z1-z0,n);g.translate(x,(z0+z1)/2,-y);return g}
const ground=(x,y)=>groundAt(x,y)
const offset=(L,d)=>L.map((p,i)=>{
  const n=[];for(const [a,b] of [[L[i-1],p],[p,L[i+1]]])if(a&&b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);n.push([-(b[1]-a[1])/l,(b[0]-a[0])/l])}
  if(n.length<2)return [p[0]+n[0][0]*d,p[1]+n[0][1]*d]
  const k=d/(1+n[0][0]*n[1][0]+n[0][1]*n[1][1]);return [p[0]+(n[0][0]+n[1][0])*k,p[1]+(n[0][1]+n[1][1])*k]
})
export const BAND={low0:15.2,low1:16.9,up0:20.2,up1:22.7}
const LINE=[[-108,168],[-108,199.4],[-42,199.4],[-42,68],[-41,64],[-37,61],[-22.2,55]]
const DECK=12.9
export const gardenTrees=[[-109,243,6,2.6],[-104,245,7,2.8],[-98.5,241,7.5,3],[-101,235,7,3],[-108.5,236,6.5,2.7],[-93,244,6,2.6],[-88,240.5,7.5,3],[-87,233,8,3.2],[-82,243,7,2.9],[-76,244.5,6.5,2.6],[-81,236,7,3],[-109.5,229,6,2.5],[-109.8,222,6.5,2.6],[-109.6,214,6,2.5],[-109.4,207,6.5,2.6],[-87,225,7,2.8],[-82,229.5,6.5,2.6],[-70,243.5,6,2.5],[-86,217,6.5,2.6]]
  .map(t=>[...t,DECK])

export function north(put){
  const B=BAND,out=offset(LINE,1.6),win=offset(LINE,1),seg=(L,f)=>{for(let i=1;i<L.length;i++)f(L[i-1],L[i],i)}
  seg(out,(a,b)=>{put('white',boxGeo(...a,...b,.5,B.up0,B.up1));put('white',boxGeo(...a,...b,.7,B.low0,B.low1))})
  for(const p of out.slice(1,-1)){put('white',cyl(p[0],p[1],.25,B.up0,B.up1));put('white',cyl(p[0],p[1],.35,B.low0,B.low1))}
  seg(win,(a,b)=>{
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L
    put('darkGlass',boxGeo(...a,...b,.2,B.low1-.1,B.up0+.1))
    for(let t=.6;t<L;t+=1.2){const x=a[0]+(b[0]-a[0])*t/L+nx*.12,y=a[1]+(b[1]-a[1])*t/L+ny*.12;put('steel',box(x-.045,y-.045,B.low1,x+.045,y+.045,B.up0))}
  })
  seg(out,(a,b,i)=>{
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,nx=-uy*.26,ny=ux*.26
    for(let t=.9;t<L-.2;t+=1.1){const x=a[0]+ux*t+nx,y=a[1]+uy*t+ny;put('gray',boxGeo(x-ux*.02,y-uy*.02,x+ux*.02,y+uy*.02,.05,B.up0+.05,B.up1-.05));put('gray',boxGeo(x-ux*.02+nx*.4,y-uy*.02+ny*.4,x+ux*.02+nx*.4,y+uy*.02+ny*.4,.05,B.low0+.05,B.low1-.05))}
  })
  const inn=offset(LINE,-.2)
  seg(out,(a,b,i)=>{const c=inn[i],d=inn[i-1],P=[d,c,b,a],Q=[a,b,c,d];put('roofPale',surface(P,B.up1-.12));put('gray',surface(Q,B.low0+.02,null,true))})
  put('roofPale',surface([[-108.2,166],[-42,166],[-42,199.6],[-108.2,199.6]],B.up1-.16))
  for(const [a,b] of [[[-108,168],[-108,199.4]],[[-108,199.4],[-42,199.4]]]){
    put('gray',boxGeo(...a,...b,.2,Math.min(ground(-110,185),ground(-75,202))-1,B.low0+.1))
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=2.6;t<L;t+=6.1){const x=a[0]+(b[0]-a[0])*t/L,y=a[1]+(b[1]-a[1])*t/L;put('fascia',box(x-1.7,y-.2,DECK+.1,x+1.7,y+.2,B.low0-.1))}
  }

  put('gray',box(-42.45,68,11.8,-42.2,167,B.low0+.05))

  const D=[[-113,200],[-113,247.6],[-30,248.2],[-30,200]]
  const base=Math.min(...D.map(([x,y])=>ground(x,y)))-1.5
  const pr=prism(D,base,DECK);put('concrete2',pr.walls)
  put('roofMoss',surface([[-113,200],[-78,200],[-78,247.8],[-113,247.6]],DECK+.03));put('asphalt',surface([[-78,200],[-30,200],[-30,248.2],[-78,247.8]],DECK+.03))
  put('roofMoss',surface([[-78,240],[-62,240],[-62,247.9],[-78,247.8]],DECK+.06))
  for(const [a,b] of [[D[0],D[1]],[D[1],D[2]],[D[2],D[3]]])put('roofPale',boxGeo(...a,...b,.45,DECK-.3,DECK+.75))
  for(const [x0,y0,x1,y1,z] of [[-76,202,-56.6,227,16.15],[-55.4,202,-31.5,227,15.95]]){
    put('terrace',box(x0,y0,DECK-.2,x1,y1,z))
    for(const b of [[x0,y0,x0+.35,y1],[x1-.35,y0,x1,y1],[x0,y1-.35,x1,y1]])put('roofPale',box(b[0],b[1],DECK,b[2],b[3],z+.5))
    for(let x=x0+4;x<x1-1;x+=4)put('gray',box(x-.03,y0+.4,z,x+.03,y1-.4,z+.015))
    for(let y=y0+4;y<y1-1;y+=4)put('gray',box(x0+.4,y-.03,z,x1-.4,y+.03,z+.015))
  }
  for(const [i,x] of [-52,-49.2,-43.6,-40.8,-38,-35.2].entries()){const c=i%3===1?'carDark':'white',y=231.6,z=DECK+.03
    put(c,box(x-.87,y-2.1,z+.32,x+.87,y+2.1,z+.95));put('fascia',box(x-.8,y-1.2,z+.95,x+.8,y+1,z+1.45));put(c,box(x-.76,y-1,z+1.43,x+.76,y+.8,z+1.5))
    for(const a of [-1.35,1.35])for(const b of [-.8,.8]){const w=new THREE.CylinderGeometry(.33,.33,.2,12);w.rotateZ(Math.PI/2);w.translate(x+b,z+.33,-y-a);put('metal',w)}}
  const z=DECK,h=5.2
  put('base',box(-98.8,214.5,z,-92.4,228.4,z+h+.6));put('gray',surface([[-98.6,214.7],[-92.6,214.7],[-92.6,228.2],[-98.6,228.2]],z+h+.64))
  put('gray',box(-105,207.2,z,-99,227.6,z+2.2))
  for(const x of [-105.4,-99])for(const y of [207,213.6,220.6,228])put('roofPale',box(x-.2,y-.2,z,x+.2,y+.2,z+h))
  for(const x of [-105.4,-99])put('roofPale',box(x-.2,206.8,z+h-.4,x+.2,228.2,z+h));for(const y of [207,213.6,220.6,228])put('roofPale',box(-105.6,y-.2,z+h-.4,-98.8,y+.2,z+h))
  for(const y of [216.4,220.6,224.8]){put('white',cyl(-102.1,y,1.6,z+2.2,z+3.5,20));put('metal',cyl(-102.1,y,1.35,z+3.45,z+3.54,20))}
  put('dish',box(-104.4,208,z+2.2,-100,212.6,z+3.6))
  put('roofPale',box(-115,242.6,base,-112.2,246.6,DECK+4.2));put('metal',box(-114.6,243,DECK+4.15,-112.6,246.2,DECK+4.24))
  put('dish',cyl(-112.6,225,.5,DECK+.7,DECK+1.5))
}
