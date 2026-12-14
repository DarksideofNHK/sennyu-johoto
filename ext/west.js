import * as THREE from 'three'
import {V,boxGeo,prism} from './geometry.js'
import {groundAt} from './terrain.js'

const box=(x0,y0,z0,x1,y1,z1)=>{const g=new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0);g.translate((x0+x1)/2,(z0+z1)/2,-(y0+y1)/2);return g}
const ground=(x,y)=>groundAt(x,y)
export const westTrees=[[-223.6,48,11,3.4],[-223.4,72,12.5,3.9],[-223.6,97,11.5,3.6],[-223.4,122,12.5,4],[-223.6,146,11.5,3.6],[-223.5,172,12,3.8]]

export function west(put){
  const g0=ground(-199,120),F=-196,Y0=20,Y1=241,R=12.1,B=-175.05
  const z1=g0+4.6
  put('westPane',box(F-.04,Y0+.6,g0+1.1,F+.06,145,z1-.7))
  put('stucco',box(F-.14,157.6,g0-.4,F+.1,Y1,g0+2.75));put('westPane',box(F-.04,157.6,g0+2.75,F+.06,Y1,z1));for(let y=158.6;y<Y1;y+=1.05)put('metal',box(F-.1,y-.03,g0+2.75,F+.04,y+.03,g0+3.85))
  put('stucco',box(F-.12,157.6,g0+3.8,F+.1,Y1,z1))
  for(let y=Y0+.5;y<Y1;y+=7.35){if(y>145&&y<159)continue;put('base',box(F-.5,y-.5,g0-.4,F+.2,y+.5,z1))}
  for(let y=Y0+4.2;y<Y1-2;y+=14.7){if(y>140)continue;put('gray',box(F-.12,y-2.1,g0-.2,F+.1,y+2.1,g0+3.1));put('metal',box(F-.16,y-.04,g0,F+.1,y+.04,g0+3.1))}
  put('mainWall',box(F-.45,Y0,z1,F+.1,Y1,z1+1.5))
  put('westPane',box(F-.1,Y0+.4,z1+1.5,F+.08,Y1-.4,z1+4.7))
  for(let y=Y0+.4;y<Y1;y+=2.45)put('metal',box(F-.2,y-.06,z1+1.5,F+.05,y+.06,z1+4.7))
  put('mainWall',box(F-.75,Y0,z1+4.7,F+.1,Y1,R+.35))
  for(const h of [.75,1.2])put('metal',box(F-.5,Y0,R+h,F-.44,Y1,R+h+.06))
  for(let y=Y0+.1;y<Y1;y+=2.4)put('metal',box(F-.5,y-.03,R+.3,F-.44,y+.03,R+1.25))
  put('westPane',box(F+.4,Y0-.06,z1+1.5,-188.2,Y0+.06,z1+4.7))
  const e0=145.6,e1=157.4,W=-209.3,S0=g0+4.2,EF=F-1.6
  put('soffit',box(W+.12,e0+.42,S0,F,e1-.42,S0+.12));put('gray',box(W+.2,e0+.5,S0+.1,F,e1-.5,S0+.72))
  for(const b of [[W,e0+.3,W+.14,e1-.3],[W,e0+.3,F,e0+.44],[W,e1-.44,F,e1-.3]])put('canopy',box(b[0],b[1],S0-.03,b[2],b[3],S0+.85))
  for(const b of [[W-.05,e0+.25,W+.2,e1-.25],[W-.05,e0+.25,F,e0+.5],[W-.05,e1-.5,F,e1-.25]])put('steel',box(b[0],b[1],S0+.85,b[2],b[3],S0+.95))
  for(let x=W+2.92;x<F-.4;x+=2.56)for(const y of [e0+.3,e1-.3])put('metal',box(x-.018,y-.012,S0-.02,x+.018,y+.012,S0+.85))
  for(let y=e0+2.6;y<e1-1;y+=2.2)put('metal',box(W-.012,y-.018,S0-.02,W+.012,y+.018,S0+.85))
  for(let x=W+2.2;x<EF-.4;x+=2.55)for(let y=e0+1.9;y<e1-1;y+=2.55)put('lampW',box(x-.15,y-.12,S0-.03,x+.15,y+.12,S0+.02))
  for(const y of [e0+2.2,e1-2.2]){const z=ground(W+1.4,y);put('canopy',box(W+1.16,y-.24,z-.4,W+1.64,y+.24,S0));put('stone',box(W+1.12,y-.28,z-.3,W+1.68,y+.28,z+.2))}
  put('fascia',box(F-.16,e0+.5,g0-.3,F+.1,e1-.5,S0))
  put('steel',box(EF-.12,146.6,g0+3.05,F,155.4,g0+3.5));put('fascia',box(EF,146.6,g0+3.5,F,155.4,S0))
  for(const y of [146.7,150.9,153.5,155.3])put('steel',box(EF-.06,y-.09,g0-.3,EF+.14,y+.09,g0+3.06))
  put('darkGlass',box(EF,153.6,g0+.3,EF+.08,155.2,g0+3.05));put('steel',box(EF-.02,153.6,g0-.3,EF+.1,155.2,g0+.3));put('darkGlass',box(EF,155.2,g0,F,155.32,g0+3.05))
  put('shutter',box(F-.32,146.8,g0-.3,F-.2,150.8,g0+3.05))
  put('steel',box(F-.36,150.95,g0-.2,F-.2,152.2,g0+2.35));put('darkGlass',box(F-.4,151.12,g0+.2,F-.3,152.03,g0+2.2))
  for(let y=152.35;y<153.5;y+=.14)put('metal',box(F-.4,y-.02,g0,F-.34,y+.02,g0+2.9));for(const h of [.9,1.8,2.7])put('metal',box(F-.4,152.3,g0+h,F-.34,153.5,g0+h+.05))
  for(const y of [148,150,152,154.2])put('lampW',box(F-1,y-.14,g0+3.48,F-.72,y+.14,g0+3.52))
  const sheet=(k,x0,y0,x1,y1,h)=>{const n=Math.max(1,Math.ceil((y1-y0)/2));for(let i=0;i<n;i++){const a=y0+(y1-y0)*i/n,b=y0+(y1-y0)*(i+1)/n,zz=Math.max(ground(x0,a),ground(x1,a),ground(x0,b),ground(x1,b),ground((x0+x1)/2,(a+b)/2));put(k,box(x0,a,zz-.5,x1,b,zz+h))}}
  sheet('tiles',EF-.5,146.4,F,155.6,.06);sheet('greenWalk',-200,143,EF-.5,166,.035);sheet('grayWalk',-201.6,143,-200,166,.03)
  for(const y of [156,157]){put('grayWalk',box(F-1,y-.42,g0-.2,F-.2,y+.42,g0+.55));const g=new THREE.IcosahedronGeometry(.62,1);g.scale(.8,1,.8);g.translate(F-.6,g0+1,-y);put('hedge',g)}
  const isle=(k,cx,cy,a,b,h,n=40)=>{const p=[];for(let i=0;i<n;i++){const t=i*2*Math.PI/n,c=Math.cos(t),s=Math.sin(t),q=Math.pow(Math.abs(c),2.6)+Math.pow(Math.abs(s),2.6),r=Math.pow(q,-1/2.6);p.push([cx+a*r*c,cy+b*r*s])}
    const lo=Math.min(...p.map(v=>ground(...v))),hi=Math.max(...p.map(v=>ground(...v))),g=prism(p,lo-.4,hi+h);put(k,g.walls);put(k,g.cap)}
  isle('stone',-209.2,152,2.9,9.4,.13);isle('grayWalk',-209.2,152,2.65,9.15,.15);isle('stone',-210.1,156,2.75,5.3,.55)
  for(let i=0;i<22;i++){const y=151.7+(i>>1)*.86,r=.72+.18*Math.sin(i*2.3),g=new THREE.IcosahedronGeometry(r,1);g.scale(1.25,.85,1);g.translate(-210.1+(i%2?1.15:-1)+.3*Math.sin(i*1.7),ground(-210,y)+.85+.12*Math.sin(i*3.1),-y);put('hedge',g)}
  const bus=(x,y)=>{
    const z=ground(x+3,y),s=new THREE.Shape([[0,.38],[0,1.12],[.22,1.36],[.78,2.32],[1.05,2.52],[1.4,2.6],[6.85,2.6],[7,2.45],[7,.38]].map(([a,b])=>new THREE.Vector2(a,b)))
    const g=new THREE.ExtrudeGeometry(s,{depth:1.96,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2});g.translate(0,0,-.98);g.translate(x,z,-y);put('canopy',g)
    const q=new THREE.Shape([[.46,1.42],[.86,2.2],[6.75,2.2],[6.75,1.42]].map(([a,b])=>new THREE.Vector2(a,b))),e=new THREE.ExtrudeGeometry(q,{depth:2.1,bevelEnabled:false});e.translate(x,z,-y-1.05);put('darkGlass',e)
    for(const a of [1.75,3.1,4.4,5.6])put('canopy',box(x+a-.04,y-1.07,z+1.4,x+a+.04,y+1.07,z+2.22))
    const f=new THREE.BoxGeometry(1.06,.05,1.78);f.rotateZ(Math.atan2(.96,.56));f.translate(x+.47,z+1.86,-y);put('darkGlass',f)
    put('steel',box(x-.07,y-.8,z+.75,x+0,y+.8,z+.98));for(const a of [-.78,.78])put('white',box(x-.08,y+a-.16,z+.72,x+0,y+a+.16,z+1))
    put('metal',box(x+.1,y-1.02,z+.28,x+6.9,y+1.02,z+.45))
    for(const a of [1.35,5.35])for(const b of [-.95,.95]){const w=new THREE.CylinderGeometry(.39,.39,.26,16);w.rotateX(Math.PI/2);w.translate(x+a,z+.39,-y-b);put('metal',w);const h=new THREE.CylinderGeometry(.2,.2,.32,10);h.rotateX(Math.PI/2);h.translate(x+a,z+.39,-y-b);put('gray',h)}
  }
  bus(-204,160.6);bus(-204.4,163.9);bus(-203.8,170.6)

  for(let i=0;i<8;i++){
    const y=231.9-i*7.66
    put('fascia',box(B-.16,y-4.9,29.6,B+.1,y,31.2));for(let k=1;k<4;k++)put('gray',box(B-.2,y-4.9*k/4-.05,29.6,B+.1,y-4.9*k/4+.05,31.2))
    for(const b of [[y-5.02,29.48,y+.12,29.6],[y-5.02,31.2,y+.12,31.32],[y-5.02,29.48,y-4.9,31.32],[y,29.48,y+.12,31.32]])put('steel',box(B-.24,b[0],b[1],B+.1,b[2],b[3]));put('gray',box(B-.18,y-4.2,24.1,B+.1,y-.8,26.4));put('stuccoGray',box(B-.22,y-3.95,24.35,B+.1,y-1.05,26.15))
  }
  const stair=(x,a,b,lo,hi,n)=>{
    put('stairWell',box(x-.12,a,lo,x+.1,b,hi))
    for(let i=0;i<=n;i++){
      const z=lo+(hi-lo)*i/n;put('white',box(x-2.5,a,z-.22,x,b,z))
      for(const h of [.55,1.05])put('white',box(x-2.5,a,z+h,x-2.42,b,z+h+.07))
      for(let y=a;y<=b+.01;y+=(b-a)/6)put('white',box(x-2.5,y-.04,z,x-2.42,y+.04,z+1.1))
      if(i<n){const h=(hi-lo)/n,m=(a+b)/2,s=i%2?1:-1
        const g=new THREE.BoxGeometry(1,.25,Math.hypot(h,b-a-2.4));g.rotateX(s*Math.atan2(h,b-a-2.4));g.translate(x-1.1,z+h/2,-m);put('gray',g)}
    }
    for(const y of [a,b])put('white',box(x-2.5,y-.14,lo-2,x-2.22,y+.14,hi+1.1))
  }
  stair(B,147.4,157.7,R+2,34.4,4)
  put('westDark',box(B-.35,116.8,R-.5,-169,133.6,37.6));for(let y=116.8;y<133.7;y+=2.1)put('metal',box(B-.5,y-.06,R,B-.3,y+.06,37.6))
  for(let z=16.2;z<37;z+=4.1)put('metal',box(B-.46,116.8,z,B-.3,133.6,z+.16))
  for(let x=-166;x<-126;x+=5.6)put('white',box(x,117.4,36.4,x+1.1,133.8,37.5))
  const M=-174.75
  for(let i=0;i<10;i++)for(let k=0;k<5;k++){
    const y=84.1-i*3.36,z=17.1+k*3.78
    put('gray',box(M-.22,y-1.05,z-1.12,M+.5,y+1.05,z+1.12));put('fascia',box(M-.27,y-.86,z-.93,M+.5,y+.86,z+.93))
  }
  stair(M,101.2,108.8,R+1,33.6,4)
  put('mainWall',box(-107,166,0,-42.8,198,11.9))

  const flat=(k,x0,y0,x1,y1)=>{const z=Math.max(ground(x0,y0),ground(x1,y0),ground(x0,y1),ground(x1,y1));put(k,box(x0,y0,z-.3,x1,y1,z+.035))}
  for(let y=33;y<60;y+=2.7)if(y>38)flat('white',-216.6,y-.06,-211.8,y+.06)
  for(let y=84;y<142;y+=2.7)flat('white',-216.6,y-.06,-211.8,y+.06)
  const car=(y,k)=>{
    const x=-214.2,L=k===2?3.2:k?2.15:2.4,body=k===1?'carDark':'white',z=ground(x,y)
    if(k===2){put('gray',box(x-L,y-1.05,z+.75,x+1.5,y+1.05,z+3.05));put('white',box(x+1.6,y-.98,z+.45,x+L+.1,y+.98,z+2.25));put('fascia',box(x+2.6,y-.99,z+1.25,x+L+.13,y+.99,z+2))}
    else if(k){put(body,box(x-L,y-.87,z+.32,x+L,y+.87,z+.95));put('fascia',box(x-1.25,y-.8,z+.95,x+1.05,y+.8,z+1.45));put(body,box(x-1.1,y-.76,z+1.43,x+.85,y+.76,z+1.5))}
    else{put(body,box(x-L,y-.88,z+.35,x+L,y+.88,z+1.95));put('fascia',box(x+.9,y-.9,z+1.15,x+L+.02,y+.9,z+1.75))}
    for(const a of [-L*.64,L*.64])for(const b of [-.8,.8]){const w=new THREE.CylinderGeometry(.34,.34,.22,14);w.rotateX(Math.PI/2);w.translate(x+a,z+.34,-y-b);put('metal',w)}
  }
  for(const [y,k] of [[45.15,1],[50.55,1],[53.25,0],[85.35,0],[90.75,1],[93.45,1],[98.85,0],[107,2],[112.4,0],[120.4,1],[128.6,0],[133.9,1]])car(y,k)
  const hx=-221.5
  for(const [a,b] of [[38,62],[80,142]])for(let y=a;y<b;y+=2){const z=ground(hx,y);put('hedge',box(hx-.85,y,z-.5,hx+.85,Math.min(b,y+2.02),z+1.02+.06*Math.sin(y*3)))}
}
