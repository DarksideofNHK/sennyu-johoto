import * as THREE from 'three'
import {surface} from './geometry.js'
const box=(x0,y0,z0,x1,y1,z1)=>{const g=new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0);g.translate((x0+x1)/2,(z0+z1)/2,-(y0+y1)/2);return g}
const canopy=(x0,x1,y0,y1,zi,zo,ti,to)=>{
  const s=new THREE.Shape([[x0,zi],[x1,zo],[x1,to],[x0,ti]].map(p=>new THREE.Vector2(...p)))
  const g=new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false});g.translate(0,0,-y1);return g
}

export function plazaFront(put,G){
  put('darkGlass',box(-42.2,69,G+.1,-42.05,166,G+3.1))
  for(let y=69;y<166.1;y+=1.62){if(y>115.4&&y<132.4)continue;put('steel',box(-42.06,y-.035,G+.1,-41.98,y+.035,G+3.1))}
  for(const z of [.1,2.35])put('steel',box(-42.06,69,G+z,-41.97,166,G+z+.08))
  for(let y=70.5;y<165;y+=6.2)put('pier',box(-41.55,y-.5,G-.2,-40.55,y+.5,G+3.25))
  put('walk',box(-42.2,68,G-.2,-39.5,167,G+.05));put('walk',box(-39.5,107.6,G-.2,-36.1,139.4,G+.05))

  put('canopyMetal',canopy(-40.5,-30.9,108.2,138.8,G+3.35,G+4.2,G+4.75,G+4.95))
  put('canopyMetal',box(-37.5,109,G+2.85,-36.35,138,G+3.2))
  for(let i=0;i<5;i++){const y=110.6+i*6.45;put('pier',box(-37.3,y-.38,G-.1,-36.55,y+.38,G+2.86));put('metal',box(-37.05,y-.12,G+3.2,-36.8,y+.12,G+3.75))}

  put('canopyMetal',canopy(-40.4,-31.4,182.4,197.8,G+2.95,G+3.8,G+4.35,G+4.45))
  for(const y of [183.4,190,196.8])put('pier',box(-40,y-.35,G-.1,-39.3,y+.35,G+3.1))

  put('court',surface([[-39.5,67],[-38.6,64.6],[-35.9,62.9],[-21.4,57],[23,39.6],[23,45],[18.2,49.4],[-1.6,57.1],[-6,62],[-11.4,68],[-11.4,146],[-10.5,183.6],[-11.2,199],[-39.5,199]],G+.05))
  const L=(x0,y0,x1,y1,k='lineW')=>put(k,box(x0,y0,G+.03,x1,y1,G+.075))
  const bays=(x0,x1,y0,n,d,front)=>{for(let i=0;i<=n;i++)L(x0,y0+i*d-.06,x1,y0+i*d+.06);for(const x of front)L(x-.06,y0-.06,x+.06,y0+n*d+.06)}
  bays(-38.6,-32.4,72,10,3.1,[-32.4]);bays(-16.6,-11.7,69.6,22,2.55,[-16.6])
  bays(-38.6,-33.2,160,4,2.6,[-33.2]);bays(-26.5,-21.2,160.2,5,2.55,[-26.5,-21.2]);bays(-15.6,-10.9,162.4,6,2.6,[-15.6])
  for(let x=-38;x<-11.4;x+=.9)L(x,153.7,x+.45,157.9)
  for(const y of [78,94]){L(-28.75,y,-28.45,y+3.2,'lineO');const g=surface([[-29.35,y+3.2],[-27.85,y+3.2],[-28.6,y+5.2]],G+.075);put('lineO',g)}
  for(let y=72;y<127;y+=2)put('hedge',box(-11.1,y,G-.1,-9.7,y+2.02,G+.95+.08*Math.sin(y*1.7)))
  put('roofPale',box(-11.35,71.8,G-.1,-11.1,128.2,G+.28))

  const car=(x,y,k,a=0,van=false)=>{
    const p=(m,g)=>{g.rotateY(a);g.translate(x,0,-y);put(m,g)},b=(x0,y0,z0,x1,y1,z1)=>box(x0,y0,G+z0,x1,y1,G+z1)
    if(van){p(k,b(-2.35,-.92,.4,2.1,.92,2.05));p(k,b(2.1,-.9,.4,2.4,.9,1.15));p('darkGlass',b(-2,-.94,1.2,2.12,.94,1.8));p('darkGlass',b(-2.38,-.8,1.2,2.16,.8,1.85))}
    else{p(k,b(-2.35,-.9,.34,2.35,.9,.92));p('darkGlass',b(-1.35,-.8,.92,1.05,.8,1.36));p(k,b(-1.1,-.76,1.34,.75,.76,1.44))}
    for(const u of [-1.45,1.45])for(const v of [-.86,.86]){const w=new THREE.CylinderGeometry(.34,.34,.2,14);w.rotateX(Math.PI/2);w.translate(u,G+.36,-v);p('metal',w)}
  }
  car(-13.2,163.7,'carDark',Math.PI);car(-13.2,166.3,'carDark',Math.PI);car(-13.3,171.5,'carDark',Math.PI);car(-13.2,176.7,'steel',Math.PI)
  car(-23.8,161.5,'white',0,true);car(-23.9,169.1,'steel',0,true);car(-35.9,161.3,'white',0,true);car(-35.8,166.5,'white',0,true)
}
