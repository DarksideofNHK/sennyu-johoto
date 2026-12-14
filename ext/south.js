import * as THREE from 'three'
import {boxGeo,surface} from './geometry.js'
import {groundAt} from './terrain.js'
const box=(x0,y0,z0,x1,y1,z1)=>{const g=new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0);g.translate((x0+x1)/2,(z0+z1)/2,-(y0+y1)/2);return g}
const cyl=(x,y,r,z0,z1,n=20,open=false,r2=r)=>{const g=new THREE.CylinderGeometry(r2,r,z1-z0,n,1,open);g.translate(x,(z0+z1)/2,-y);return g}
const bez=(t)=>{const a=[-66,32.8],b=[-56.5,32.2],c=[-47,26.9],u=1-t;return [u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]}
export const LINE=[[-83.2,33.6],[-74,33.2],...Array.from({length:11},(_,i)=>bez(i/10)),[9.6,4.3]]
const at=x=>{for(let i=1;i<LINE.length;i++)if(x<=LINE[i][0]){const [a,b]=[LINE[i-1],LINE[i]],t=(x-a[0])/(b[0]-a[0]);return [x,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0])]}}
const off=(x,d)=>{const [a,b,t]=at(x);return [a+Math.sin(t)*d,b-Math.cos(t)*d]}
export const southTrees=[[-41,22,5.6,1.9],[-26.5,16.2,5,1.8],[-12,10.4,5.4,1.8],[-93,20.6,6,2.3]]

export function south(put,G){
  for(let x=-67.5;x<-49.2;x+=1.25){
    const a=off(x,.04),b=off(Math.min(x+1.25,-49),.04),m=off(x,.1)
    put('frost',boxGeo(...a,...b,.1,G+4.55,G+6.75));put('metal',boxGeo(...m,m[0]+.07,m[1]-.01,.1,G+4.5,G+6.8))
  }
  for(const z of [4.45,6.75])for(let x=-67.6;x<-49;x+=1.55)put('gray',boxGeo(...off(x,.07),...off(Math.min(x+1.57,-48.95),.07),.2,G+z,G+z+.1))
  for(let x=-49;x<-35.4;x+=2.72)put('whitePanel',boxGeo(...off(x,-.18),...off(x+2.74,-.18),.36,G+13.2,G+14.6))
  {const p=off(-29.7,.04);put('metal',boxGeo(p[0]-.09,p[1]+.036,p[0]+.09,p[1]-.036,.1,G+8.2,G+12.9))}
  put('fascia',box(-83.2,40.1,G+2.9,-72.6,40.36,G+3.3))
  for(const [a,b] of [[-68.22,-68.1],[-64.5,-64.38]])put('brown',box(a,40.4,G-.1,b,49,G+3.3))
  put('base',box(-71.2,40.02,G-.1,-68.2,40.4,G+3.3));put('bronze',box(-70.5,39.97,G+.05,-68.75,40.1,G+2.35));put('metal',box(-69.65,39.94,G+.05,-69.62,40.1,G+2.35));put('gray',box(-72.6,38.4,G-.1,-71.2,40.4,G+3.3))
  put('brown',box(-68.2,48.9,G+2.5,-64.4,49.18,G+3.3));put('brown',box(-65.3,48.9,G-.1,-64.4,49.18,G+2.6));put('brown',box(-68.2,48.9,G-.1,-67.6,49.18,G+2.6))
  put('westGlow',box(-67.6,48.98,G+.05,-65.3,49.1,G+2.5));for(const x of [-67.6,-66.45,-65.36])put('metal',box(x,48.9,G,x+.07,49.1,G+2.5));for(const z of [.02,2.1,2.44])put('metal',box(-67.6,48.9,G+z,-65.3,49.1,G+z+.07))
  for(const y of [42.4,45.6])put('westGlow',box(-66.9,y,G+3.2,-65.7,y+.35,G+3.28))
  put('concrete2',surface([[-68.2,40.2],[-64.4,40.2],[-64.4,49.2],[-68.2,49.2]],G+.05))
  put('fascia',box(-62.5,40.1,G-.1,-60,40.36,G+3.3))
  put('base',box(-64.4,34.6,G-.2,-62.5,36.4,G+3.3));put('red',box(-63.8,34.05,G+.55,-63.05,34.6,G+1.4));put('metal',box(-63.6,34.2,G,-63.25,34.5,G+.6))
  const Y1=98
  put('concrete2',box(-60.2,36,G-.1,-59.95,Y1,G+3.3));put('concrete2',box(-52.15,30.4,G-.1,-51.95,44.1,G+3.28));put('concrete2',box(-52.1,43.9,G-.1,-46,44.1,G+3.28));put('concrete2',box(-46.15,43.9,G-.1,-45.95,Y1,G+3.28));put('concrete2',box(-60.2,Y1-.2,G-.1,-45.8,Y1,G+3.3))
  put('concrete2',box(-60,36.6,G+3.2,-52,44.2,G+3.27));put('concrete2',box(-60,44.2,G+3.2,-46,Y1,G+3.27));put('asphalt',surface([[-60,52],[-60,43.9],[-46,43.9],[-46,Y1],[-60,Y1]].slice(1),G+.055))
  for(let y=46.5;y<Y1-3;y+=7.5){put('pier',box(-53.2,y-.45,G-.1,-52.3,y+.45,G+3.3));put('lineO',box(-53.23,y-.48,G+.3,-52.27,y+.48,G+.42));put('lineO',box(-53.23,y-.48,G+.7,-52.27,y+.48,G+.82))}
  for(let y=34;y<Y1-2;y+=3.6)for(const x of y<44?[-56.8]:[-57.6,-54.9,-49.6])put('westGlow',box(x-.6,y,G+3.1,x+.6,y+.2,G+3.21))
  put('asphalt',surface([[-60.4,16.8],[-52.4,14.4],[-52.2,52],[-60,52]],G+.06))
  put('concrete2',surface([[-72.5,19],[-60.4,19],[-60,40.2],[-83,40.2],[-83,31],[-72.5,31]],G+.05))
  for(let y=19;y<33;y+=3.2)put('white',box(-56.3,y,G+.06,-56.15,y+1.8,G+.075))
  {const g=groundAt,X=[-96,-91,-86,-81,-76,-71,-61];for(let i=1;i<X.length;i++){const s=surface([[X[i-1],10.6],[X[i],10.6],[X[i],18.6],[X[i-1],18.6]],0),p=s.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,Math.min(G,g(p.getX(k),-p.getZ(k)))+.08);s.computeVertexNormals();put('brick',s)}}
  put('brick',surface([[-52,9.7],[-20,1.5],[-20,5.4],[-52,14.2]],G+.07))
  const gate=(x0,x1,y,h)=>{for(let x=x0;x<=x1+.01;x+=.28)put('bronze',box(x-.07,y-.04,G+.15,x+.07,y+.04,G+h));for(const z of [.22,h-.1])put('bronze',box(x0-.1,y-.07,G+z,x1+.1,y+.07,G+z+.12))}
  gate(-81,-72.8,19.2,1.75);gate(-65.2,-60.9,19.6,1.6);put('metal',box(-72.6,19,G-.1,-72.25,19.4,G+1.95));put('metal',box(-60.7,19.4,G-.1,-60.35,19.8,G+1.8))
  put('metal',cyl(-66,18.9,.04,G,G+2.6,8));
  for(const [k,r,d] of [['white',.41,.02],['red',.37,.05]]){const g=new THREE.CylinderGeometry(r,r,.05,28);g.rotateX(Math.PI/2);g.translate(-66,G+2.25,-(18.86-d));put(k,g)}
  put('white',box(-66.26,18.74,G+2.18,-65.74,18.8,G+2.32));put('white',box(-66.3,18.84,G+1.1,-65.7,18.88,G+1.7))
  for(let x=-93.5;x<-81.2;x+=.3)put('bronze',box(x-.05,19.1,G-.5,x+.05,19.16,G+1.5));put('bronze',box(-93.6,19.07,G+1.42,-81.2,19.19,G+1.54))
  for(let x=-96;x<-82;x+=2)put('hedge',box(x,17.1,G-1,x+2.02,18.5,G+.95+.05*Math.sin(x*2)))
  for(let x=-50;x<2;x+=1.9){
    const a=off(x,7.4),b=off(x+1.95,7.4),c=off(x,3.2),d=off(x+1.95,3.2),w=.05*Math.sin(x*2.3)
    put('hedge',boxGeo(...a,...b,1.5,G-.3,G+1.0+w));put('hedge',boxGeo(...c,...d,1.7,G-.3,G+1.35-w))
  }
  const [sx,sy]=[-73.6,11.6]
  put('metal',cyl(sx,sy,.11,G-.1,G+7,10));put('metal',boxGeo(sx,sy,sx+4.6,sy-1.4,.12,G+5.35,G+5.48))
  put('fascia',boxGeo(sx+2.9,sy-1.0,sx+4.3,sy-1.43,.28,G+5.15,G+5.65))
  for(const [i,k] of [[0,'lampG'],[1,'lampOff'],[2,'lampOff']]){const g=new THREE.SphereGeometry(.17,12,8);g.translate(sx+3.15+i*.43,G+5.4,-(sy-1.23-i*.13));put(k,g)}

  for(let x=-141;x<-85;x+=4.3){put('gray',box(x-.1,40.1,G+6.7,x+2.5,40.36,G+8.1));put('westPane',box(x,40.06,G+6.8,x+2.4,40.3,G+8))}
  put('gray',box(-144,40,G+5.9,-84,40.4,G+6.15))
  for(const x of [-135.5,-121,-106.5]){
    const z=G+8.6
    put('dish',box(x-5.4,21.6,z,x+5.4,32.2,z+.35))
    for(const [a,b] of [[-4.8,22.2],[4.8,22.2],[-4.8,31.6],[4.8,31.6]])put('gray',box(x+a-.16,b-.16,G+5.4,x+a+.16,b+.16,z))
    for(const [p,q] of [[[-5.3,21.7],[5.3,21.7]],[[-5.3,21.7],[-5.3,32.1]],[[5.3,21.7],[5.3,32.1]]]){for(const h of [.9,1.35])put('gray',boxGeo(x+p[0],p[1],x+q[0],q[1],.06,z+h,z+h+.06))
      for(let i=0;i<=6;i++)put('gray',box(x+p[0]+(q[0]-p[0])*i/6-.03,p[1]+(q[1]-p[1])*i/6-.03,z+.3,x+p[0]+(q[0]-p[0])*i/6+.03,p[1]+(q[1]-p[1])*i/6+.03,z+1.4))}
  }
  const cx=-42,cy=46.5,zr=G+12.3
  put('whitePanel',cyl(cx,cy,7.4,zr,zr+2.1,36,true));put('whitePanel',cyl(cx,cy,7.05,zr+2.05,zr+2.1,36));put('roofGreen',cyl(cx,cy,6.9,zr+2.08,zr+2.14,36));put('gray',cyl(cx,cy,2.3,zr+2,zr+3.1,16,false,1.2))
}
