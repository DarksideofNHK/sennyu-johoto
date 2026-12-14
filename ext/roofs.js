import * as THREE from 'three'
import {V,surface,boxGeo} from './geometry.js'
const box=(x0,y0,z0,x1,y1,z1)=>{const g=new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0);g.translate((x0+x1)/2,(z0+z1)/2,-(y0+y1)/2);return g}
const cyl=(x,y,r,z0,z1,n=20,r2=r)=>{const g=new THREE.CylinderGeometry(r2,r,z1-z0,n);g.translate(x,(z0+z1)/2,-y);return g}
const top=(x0,y0,x1,y1,z)=>surface([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z)

export function roofs(put,dish){
  const block=(x0,y0,z0,x1,y1,z1,wall='mainWall',roof='roofGreen')=>{
    put(wall,box(x0,y0,z0,x1,y1,z1));put(roof,top(x0+.3,y0+.3,x1-.3,y1-.3,z1+.04))
    for(const b of [[x0,y0,x1,y0+.3],[x0,y1-.3,x1,y1],[x0,y0,x0+.3,y1],[x1-.3,y0,x1,y1]])put(wall,box(b[0],b[1],z1-.01,b[2],b[3],z1+.55))
  }
  const solar=(x0,y0,x1,y1,z,rot=0)=>{
    const n=Math.max(1,Math.round((x1-x0)/4.1)),w=(x1-x0)/n,d=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2
    for(let i=0;i<n;i++){
      const g=new THREE.BoxGeometry(w-.16,.12,d*1.01);g.rotateX(.17);g.translate(-(x1-x0)/2+w*(i+.5),0,0);g.rotateY(rot);g.translate(cx,z+.95,-cy);put('solar',g)
    }
    for(const s of [-.38,.38]){const g=new THREE.BoxGeometry(x1-x0,.5,.12);g.translate(0,0,s*d);g.rotateY(rot);g.translate(cx,z+.3,-cy);put('gray',g)}
  }
  const fans=(x0,y0,x1,y1,z,nx,ny,h=2.6)=>{
    put('gray',box(x0,y0,z+.4,x1,y1,z+h));put('metal',box(x0+.3,y0+.3,z,x1-.3,y1-.3,z+.42))
    const sx=(x1-x0)/nx,sy=(y1-y0)/ny,r=Math.min(sx,sy)*.4
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){put('white',cyl(x0+sx*(i+.5),y0+sy*(j+.5),r,z+h,z+h+.35,16));put('metal',cyl(x0+sx*(i+.5),y0+sy*(j+.5),r*.84,z+h+.3,z+h+.37,16))}
  }
  const bowl=(x,y,z,r,t=-2.69,tilt=.66)=>{
    const dx=Math.cos(t),dy=Math.sin(t),cz=z+r*.95+.7,N=28,c=Math.cos(tilt),s=Math.sin(tilt)
    const ax=[dx*c,dy*c,s],u=[-dy,dx,0],v=[-dx*s,-dy*s,c],P=(a,k,q)=>V(x+ax[0]*q+(u[0]*Math.cos(a)+v[0]*Math.sin(a))*k,y+ax[1]*q+(u[1]*Math.cos(a)+v[1]*Math.sin(a))*k,cz+ax[2]*q+v[2]*Math.sin(a)*k)
    for(const side of [1,-1]){
      const pts=[];const rings=[0,.35,.7,1]
      for(let j=0;j<3;j++)for(let i=0;i<N;i++){
        const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N,r0=rings[j]*r,r1=rings[j+1]*r,q=k=>(k/r)**2*r*.34-r*.2-(side<0?.12:0)
        const A=P(a,r0,q(r0)),B=P(b,r0,q(r0)),C=P(b,r1,q(r1)),D=P(a,r1,q(r1))
        side>0?pts.push(A,D,C,A,C,B):pts.push(A,C,D,A,B,C)
      }
      const g=new THREE.BufferGeometry().setFromPoints(pts);g.computeVertexNormals();put('dish',g)
    }
    const f=P(0,0,r*.72);for(const a of [.5,2.6,4.7]){const e=P(a,r*.8,r*.02),m=e.clone().add(f).multiplyScalar(.5),l=e.distanceTo(f),g=new THREE.CylinderGeometry(.06,.06,l,6);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),f.clone().sub(e).normalize()));g.translate(m.x,m.y,m.z);put('dish',g)}
    const fg=new THREE.BoxGeometry(.5,.5,.5);fg.translate(f.x,f.y,f.z);put('white',fg)
    put('gray',cyl(x-dx*r*.3,y-dy*r*.3,r*.26,z,cz,12));put('dish',box(x-dx*r*.5-r*.4,y-dy*r*.5-r*.4,z,x-dx*r*.5+r*.4,y-dy*r*.5+r*.4,z+1.1))
  }

  const R=12.1
  put('roofDark',top(-195.4,36,-175.5,112.6,R+.05))
  const skies=[236.5,229,221.7,214.4,207,199.6,192.2,184.7,176.8,169.2,162,155.8,149.4,143,136.6,130.2,123.8,117.4,104,98.4]
  for(const y of skies){put('gray',box(-185.6,y-1.2,R,-183.2,y+1.2,R+.5));put('white',box(-185.4,y-1,R+.5,-183.4,y+1,R+.72))}
  for(const y of [215,139.5,128,113])put('gray',box(-195.5,y-.15,R,-175.3,y+.15,R+.55))
  put('gray',box(-188,107.6,R+.2,-181,113.6,R+1));fans(-187,108,-182,113,R+.6,1,1,2)
  for(const [x,y,w,d,h] of [[-178.5,108,3,5,2.2],[-179,101,2.4,3,1.6],[-192,101,2,3,1.4]])put('dish',box(x-w/2,y-d/2,R,x+w/2,y+d/2,R+h))
  put('dish',box(-194.2,47.2,R,-178,96.6,R+1.3));for(const y of [59.7,72,84.4])put('gray',box(-194.25,y-.12,R,-177.95,y+.12,R+1.34))
  for(const y of [88.6,76.8,66.6,55.6])bowl(-187.2,y,R+1.3,3.3)
  put('dish',box(-194.5,24,R,-166,42,R+.9));for(const [x,y,r] of [[-189.5,37.6,2.7],[-181,31,2.7],[-172.2,29,2.7]])bowl(x,y,R+.9,r)
  for(const x of [-135.5,-121,-106.5])bowl(x,27.2,20.9,3.2)
  bowl(-110.5,37,17.6,2.1)

  {const Z=37.9
    put('roofPale',box(-169.5,209.3,41.6,-145.1,235.5,42.3));for(const b of [[-169.6,209.2,-145,209.5],[-169.6,235.3,-145,235.6],[-169.6,209.2,-169.3,235.6],[-145.3,209.2,-145,235.6]])put('gray',box(b[0],b[1],41.2,b[2],b[3],42.5))
    for(const x of [-168.6,-160.8,-153.4,-146])for(const y of [210.2,218.4,226.6,234.6])put('gray',box(x-.22,y-.22,Z,x+.22,y+.22,41.6))
    for(let i=0;i<6;i++)solar(-164,195.1-i*7.33,-146.6,199.1-i*7.33,Z)
    block(-144,155.6,Z,-129.6,173,45.2,'mainWall','roofMoss')
    fans(-148.5,146.6,-136,150.6,Z,4,1);fans(-148.5,140,-143,144,Z,2,1);fans(-142.2,140,-136,144,Z,2,1)
    put('gray',box(-167.2,135.6,Z,-160,151.8,Z+3));put('dish',box(-167.3,147,Z,-159.9,151.9,Z+3.1))
    put('roofDark',top(-173.8,136,-170.6,206,Z+.05))
    for(const [x,y] of [[-138,206],[-134,196]]){put('white',box(x-1,y-.4,Z,x+1,y+.4,Z+2.6));put('metal',cyl(x,y,.07,Z,Z+7,6))}
    put('mainWall',box(-130.2,174,Z-.1,-129.8,240,Z+1.1))
  }
  {const Z=36.5
    put('roofDark',top(-173.8,40.6,-60.6,72.7,Z+.05));put('roofDark',top(-173.8,86,-60.6,117.4,Z+.05));put('roofDark',top(-173.8,72.7,-167.2,86,Z+.05));put('roofDark',top(-66.8,72.7,-60.6,86,Z+.05))
    block(-167,73,Z,-67,85.4,39.6,'whitePanel','roofMoss')
    for(const [a,b] of [[-163,-121.2],[-118.2,-73]]){solar(a,64.4,b,69,Z);solar(a,56,b,60.6,Z)}
    solar(-92,77.8,-74,81.9,39.6)
    for(const [x,y] of [[-150,48.5],[-128,50.5],[-100,48],[-82,52]])put('gray',box(x-.7,y-.7,Z,x+.7,y+.7,Z+.5))
    put('gray',box(-174,52,Z+1,-173.3,114,Z+1.12));block(-70.4,40.4,Z,-61,48.6,40.2)
    block(-129.6,92,Z,-116.8,106,41.8,'dish','gray');bowl(-125.2,102.4,41.8,2.6);bowl(-121.4,96.4,41.8,2.6);bowl(-136,95.5,Z+.3,2.9)
    fans(-109,96,-97.6,99.4,Z,4,1);fans(-109,100.4,-97.6,103.8,Z,4,1);fans(-155,94.4,-144.6,97.8,Z,4,1);fans(-155,99.4,-144.6,102.8,Z,4,1)
    block(-78,95.2,Z,-61.2,115,42.4,'mainWall','roofGreen')
    block(-172.8,104.5,Z,-164.6,116,40.4);put('gray',box(-163,96,Z,-158.5,104,Z+2.6))
    for(const [x,y,w,d,h] of [[-92,99,4,7,3.2],[-86,101,4,8,2.6],[-113,110,6,4,2.4],[-140,110,8,3,2],[-152,110,5,4,2.8],[-98,112,9,2.4,1.6],[-125,112,7,2.6,2]])put(h>2.5?'dish':'gray',box(x-w/2,y-d/2,Z,x+w/2,y+d/2,Z+h))
    for(const y of [107.8,90.4])for(let x=-160;x<-80;x+=9)put('gray',box(x,y-.3,Z+.5,x+8.6,y+.3,Z+1.1))
  }
  solar(-102,141.4,-82.2,147.9,30);block(-74.6,136.9,30,-69.4,143.3,32.4,'base','gray');put('fascia',box(-69.4,139,30,-64.6,144,30.5))
  put('roofPale',top(-60.6,138.4,-42.6,165.6,22.85));put('gray',top(-60.6,118.4,-42.6,138.4,22.85))
  for(let i=0;i<8;i++){const y=140.5+i*1.72;put('gray',box(-58.6,y-.5,22.8,-56.2,y+.5,23.8))}
  for(const y of [118.6,138.2])put('whitePanel',box(-60.8,y,22.7,-42.4,y+.4,23.7))
  for(const [x,y] of [[-52.3,100.4],[-57.2,96.9],[-52.1,94],[-47.9,93.8],[-47.5,88.9],[-48.3,84.6],[-48.8,80.9],[-49,76.8]]){put('white',box(x-.9,y-.9,22.8,x+.9,y+.9,23.8))}
  {const a=-Math.atan2(15.2,36.2)
    for(const [x,y] of [[-20.6,50.6],[-13.7,48.2],[-7.3,45.5],[-.6,42.8],[5.5,40.3],[12,37.7],[18.2,35.1]]){put('brown',cyl(x,y,1.05,25.5,26.6,14,.9));put('gray',cyl(x,y,.8,26.55,26.75,14))}
    const sol=(x,y)=>{const L=36;for(let i=0;i<9;i++){const t=-L/2+4*(i+.5),g=new THREE.BoxGeometry(3.85,.12,4);g.rotateX(.17);g.rotateY(a);g.translate(x+t*Math.cos(a),26.4,-(y+t*Math.sin(a)));put('solar',g)}}
    sol(-3.2,36.6);sol(-5.2,31.6)
  }
  for(const z of [25.4,28.9,32.4]){put('fascia',box(-60.4,62,z,-59.86,114,z+1.5));for(let y=64.6;y<114;y+=2.6)put('gray',box(-60.3,y-.06,z,-59.8,y+.06,z+1.5))}
  for(const [a,b] of [[[-52,29],[-49,28]],[[-49,28],[-47,27]],[[-47,27],[-36,22]]])put('whitePanel',boxGeo(...a,...b,.4,22.6,24.3))
}
