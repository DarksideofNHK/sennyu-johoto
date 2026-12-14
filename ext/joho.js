import * as THREE from 'three'
import { V, batch, segBox, boxGeo, rectGeo, surface, triGeo, prism, mergeLines } from './geometry.js'

function facadeParts(e,put){
  const [ax,ay,bx,by,z,h,kind,nx,ny]=e
  const L=Math.hypot(bx-ax,by-ay)
  if(kind==='buried'||L<.2)return
  const main=nx<-.3&&ny<-.85
  const at=(t,d=0)=>[ax+(bx-ax)*t/L+nx*d,ay+(by-ay)*t/L+ny*d]
  const strip=(key,d,w,a,b,l=0,r=L)=>put(key,segBox(at(l,d),at(r,d),w,a,b))
  const lo=z+.25,hi=h===60.5?h-.03:h-.4
  const east=nx>.8, west=nx<-.9, south=ny<-.8&&Math.max(ay,by)<10
  const center=false
  const blades=(key,l=0,r=L,step=.32)=>{
    for(let a=lo+.14;a<hi-.08;a+=step)strip(key,.22,.37,a,a+.092,l,r)
  }
  const post=(t,d,w)=>put('mullion',segBox(at(t,d),at(t,d+w),.075,lo,hi))
  if((main&&z>=17.5)||(west&&kind==='darkbox')){
    if(main&&L>10&&h<=50.1){
      const end=v=>L-Math.max(0,(50-v)*.42),q=(d,a,b)=>[[0,a],[end(a),a],[end(b),b],[0,b]].map(([t,v])=>V(...at(t,d),v))
      const g=new THREE.BufferGeometry().setFromPoints(q(.33,z-.02,h));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();put('pale',g)
      const e=new THREE.BufferGeometry().setFromPoints([...[z-.02,h].map(v=>V(...at(end(v),.34),v)),...[h,z-.02].map(v=>V(...at(end(v),-.2),v))]);e.setIndex([0,1,2,0,2,3,2,1,0,3,2,0]);e.computeVertexNormals();put('frame',e)
      strip('paleRib',.36,.1,z-.1,z+.06,0,end(z))
      for(const k of [.34,.67]){const v=z+(h-z)*k;strip('paleRib',.335,.04,v,v+.06,0,end(v))}
      strip('slotGlass',-.14,.1,z-.4,h)
      for(let a=z+.1;a<h-.1;a+=.62)if(L-end(a+.2)>.3)strip('louverM',.1,.34,a,a+.13,end(a+.13)+.05,L)
      if(z>=23.5&&z<45)strip('darkbox2',.33,.06,z+2.3,z+2.95,L*.1,L*.4)
      return
    }
    strip('pale',.16,.34,z-.4,h+.02);strip('paleRib',.36,.1,z-.1,z+.06)
    for(const k of [.34,.67])strip('paleRib',.335,.04,z+(h-z)*k,z+(h-z)*k+.06)
    if(main&&L>10&&z>=23.5&&z<45)strip('darkbox2',.33,.06,z+2.3,z+2.95,L*.1,L*.45)
    if(main&&L>10)strip('frame',.4,.2,z,h,L-.4,L)
    return
  }
  strip(kind==='darkbox'&&!center?'darkbox':'band',.18,.36,z-.4,lo)
  if(center){
    strip('green',.08,.14,lo,hi)
    for(let i=0;i<L;i+=1.85)post(i,.15,.13)
  }else if(kind==='darkbox'){
    strip('darkbox',.12,.24,lo,hi)
    for(let a=lo+.15;a<hi-.05;a+=.32)strip('darkRib',.296,.108,a,a+.065)
    if(ny<-.85&&Math.min(ay,by)<57){
      strip('frame',.36,.18,hi-.3,hi)
      if(nx<-.2)strip('frame',.36,.18,lo,hi,Math.max(0,L-.52),L)
    }
  }else if(south&&z>12){
    strip('south',.03,.09,lo,hi)
    if(z!==34.5)strip('frame',.56,1.12,z-.4,lo+.16)
    if(z!==29)strip('frame',.56,1.12,hi-.32,h-.01)
    for(const t of [0,L])put('frame',segBox(at(t,0),at(t,1.12),.68,z-.4,h-.02))
    if(z===29||z===23.5||z===17.5){
      const depth=z===29?8.4:z===23.5?1.7:1
      const g=new THREE.BoxGeometry(L,.34,depth+1.12)
      const p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const d=p.getZ(i)+(1.12-depth)/2,[x,y]=at(p.getX(i)+L/2,d)
        p.setXYZ(i,x,z-.53+p.getY(i)+.26*(d-1.12),-y)
      }
      g.computeVertexNormals()
      put('frame',g)
    }
  }else if(kind==='louver_dark'){
    strip('glass',-.1,.2,lo,hi)
    blades('louverD',0,L,.215)
  }else if(west&&L>10&&Math.max(ay,by)>110){
    const cut=height=>Math.max(0,Math.min(L,ay-119-.55*(height-28)))
    strip('glass',-.07,.14,lo,hi)
    for(let a=lo+.1;a<hi-.09;a+=.32)strip('louver',.2,.28,a,a+.09,0,cut(a))
    const verts=[[cut(lo),lo],[L,lo],[L,hi],[cut(hi),hi]].map(([t,v])=>V(...at(t,.14),v))
    const g=new THREE.BufferGeometry().setFromPoints(verts)
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
    put('panel',g)
    strip('mullion',.37,.09,z-.23,z-.08)
  }else if(kind==='ribbed'||(east&&z>=29&&by<=43)){
    strip('panel',.12,.24,lo,hi)
    strip('mullion',.37,.09,z-.23,z-.08)
  }else{
    strip('glass',-.19,.14,lo,hi)
    for(const t of [0,L])post(t,-.26,.58)
    if(east&&z>=23.5){
      const n=Math.max(1,Math.round(L/9))
      for(let i=0;i<n;i++){
        if((i+Math.round(z/5))%3!==1){
          strip('panel',.02,.1,lo,hi,L*i/n,L*(i+1)/n)
          blades('louver',L*i/n,L*(i+1)/n)
        }
        post(L*i/n,-.16,.49)
      }
      strip('band',.04,.68,hi-.26,hi)
      strip('band',.04,.68,lo,lo+.25)
    }else if(kind==='glassband')blades('louver',0,L,.56)
  }
}

const stairs=[]
function planters(D,put){
  for(const [,p,q,z,nx,ny] of D.planters){
    const L=Math.hypot(q[0]-p[0],q[1]-p[1])
    const at=(t,d)=>[p[0]+(q[0]-p[0])*t/L-nx*d,p[1]+(q[1]-p[1])*t/L-ny*d]
    let spans=[[0,L]]
    if(z>=29&&nx>.99&&q[1]>p[1]){
      const dir=[29,39.5].includes(z)?1:-1
      for(const y of stairs){
        const t=y+dir*5.4-p[1]
        spans=spans.flatMap(([a,b])=>[[a,Math.min(b,t-1.35)],[Math.max(a,t+1.35),b]]).filter(([a,b])=>b>a+.05)
      }
    }
    for(const [a,b] of spans){
      const row=(k,d,w,l,h)=>put(k,segBox(at(a,d),at(b,d),w,z+l,z+h))
      row('band',.34,.68,0,.95)
      row('plant',.47,.42,.95,1.4)
      for(const h of [1.2,1.48])row('rail',.05,.064,h,h+.065)
      const n=Math.ceil((b-a)/2.25)
      for(let i=0;i<=n;i++)put('rail',rectGeo(...at(a+(b-a)*i/n,.05),.064,.064,0,z+.94,.6))
    }
  }
}

function flights(D,put){
  const levels=D.floors.filter(f=>f.z>=23.5&&f.z<=45)
  for(const y of stairs)for(let i=0;i<levels.length-1;i++){
    const {z,facade}=levels[i],rise=levels[i+1].z-z
    const e=facade.find(([x,a,u,b,,,,nx])=>nx>.99&&a<y&&b>y)
    const x=e[0]+1.32,dir=i%2?-1:1,n=Math.ceil(rise/.18)
    const Y=t=>y+dir*(t-.5)*10.8
    for(let j=0;j<n;j++){
      put('frame',rectGeo(x,Y((j+.5)/n),1.62,10.8/n+.016,0,z+rise*(j+1)/n-.16,.23))
    }
    for(const side of [-1,1]){
      for(const [key,offset,h] of [['frame',-.03,.41],['rail',1.1,.08]]){
        const g=new THREE.BoxGeometry(.105,h,Math.hypot(rise,10.8))
        g.rotateX(dir*Math.atan2(rise,10.8))
        g.translate(x+.81*side,z+rise/2+offset,-y)
        put(key,g)
      }
      for(let j=0;j<=6;j++)put('rail',rectGeo(x+.81*side,Y(j/6),.07,.07,0,z+rise*j/6,1.12))
    }
    put('band',rectGeo(x-1,Y(1)+dir*.62,3.8,1.45,0,z+rise-.29,.36))
  }
}

function rooftop(D,put){
  const {cy,size,z_base}=D.heli
  const edge=cy-size/2
  const roof=D.top
  const box=roof.filter(([,y])=>y>=edge)
  box.unshift([box[0][0],edge]);box.push([box.at(-1)[0],edge])
  for(const [z,d] of [[z_base-.1,2.4],[z_base-2.6,1.6]]){
    for(let i=0;i<box.length;i++){
      const a=box[i],b=box[(i+1)%box.length]
      const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)
      const offset=(p,w)=>[p[0]-dy*w/L,p[1]+dx*w/L]
      put('eave',segBox(offset(a,d/2),offset(b,d/2),d,z-.35,z,d/2))
      for(let j=.5;j<L;j+=.85){
        const pt=[a[0]+dx*j/L,a[1]+dy*j/L]
        put('mullion',segBox(pt,offset(pt,d),.06,z-.51,z-.35))
      }
    }
  }
  const Z=z_base,b=(k,x0,y0,x1,y1,z0,z1)=>put(k,rectGeo((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,0,z0,z1-z0))
  for(const [y0,y1] of [[60.5,71.5],[73.5,84.5],[86.5,98.5],[101,112.5]]){
    b('cooler',18.4,y0,24,y1,Z+1,Z+4.2);b('darkbox',18.7,y0+.3,23.7,y1-.3,Z-.04,Z+1.02)
    for(let y=y0+1.5;y<y1-.8;y+=2.65){const g=new THREE.CylinderGeometry(1.05,1.05,.4,16);g.translate(21.2,Z+4.4,-y);put('rail',g);const f=new THREE.CylinderGeometry(.88,.88,.04,16);f.translate(21.2,Z+4.62,-y);put('mullion',f)}
    for(let y=y0+1.2;y<y1;y+=1.2)b('mullion',18.34,y-.05,18.42,y+.05,Z+1.1,Z+4.1)
  }
  for(const [x0,y0,x1,y1,h] of [[3,66,8.5,71.5,3.6],[4,79,10,88,2.6],[4.5,91,9.5,98,3.4],[11.5,66,15,76,1.8],[11.5,80,15,92,2.2],[4,101,12,108,2.4]]){b('cooler',x0,y0,x1,y1,Z-.04,Z+h);b('mullion',x0+.5,y0+.5,x1-.5,y1-.5,Z+h,Z+h+.05)}
  {const g=new THREE.SphereGeometry(1.7,20,10,0,Math.PI*2,0,Math.PI/2);g.translate(8,Z+1.2,-75.3);put('frame',g);const c=new THREE.CylinderGeometry(1.7,1.7,1.3,20);c.translate(8,Z+.6,-75.3);put('frame',c)}
  for(const x of [1.2,28.6])for(let y=59;y<113;y+=3)put('mullion',rectGeo(x,y,.1,.1,0,Z-.03,1.25))
  for(const x of [1.2,28.6])for(const h of [.6,1.2])b('rail',x-.05,59,x+.05,113,Z+h,Z+h+.07)
}

function cascade(D,put0){
  const put=(k,g)=>put0({band:'bandW',frame:'frameW'}[k]||k,g)
  const b=(k,x0,y0,x1,y1,z0,z1)=>put(k,rectGeo((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,0,z0,z1-z0))
  const up1={17.5:23.5,23.5:29,29:34.5,34.5:39.5,39.5:45,45:50,50:50},floorAt=(x,y)=>{if(x>86)return 12;let z=17.5;for(const s of D.slabs)if(s.z>z&&s.z<54){let c=false;const P=s.p;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[u,v]=P[j];if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)c=!c}if(c)z=s.z}return up1[z]??z}
  const slab=(k,x0,x1,y0,y1,z0,z1,h,dz=0)=>{const L=Math.hypot(x1-x0,z1-z0),g=new THREE.BoxGeometry(L,h,y1-y0);g.rotateZ(Math.atan2(z1-z0,x1-x0));g.translate((x0+x1)/2,(z0+z1)/2+dz,-(y0+y1)/2);put(k,g)}
  const N=6,X0=38.5,X1=85.6,S=(X1-X0)/N,line=x=>52.7-(x-X0)*.58
  for(let i=0;i<N;i++){
    const x0=X0+S*i-.5,x1=X0+S*(i+1)+.4,c=i%2?76.2:79.6,y0=c-7.4,y1=c+7.4,up=i%2?.0:.35,z0=line(x0)+up,z1=line(x1)+up
    slab('frame',x0,x1,y0,y1,z0,z1,.34)
    slab('pane',x0+.5,x1-.9,y0+.5,y1-.5,z0-.27,z1+.48,.08,.2)
    for(let y=y0+.5;y<y1;y+=2.3)slab('rail',x0+.5,x1-.9,y-.05,y+.05,z0-.27,z1+.48,.1,.22)
    b('frame',x1-.5,y0,x1+.1,y1,z1-.5,z1+.2)
    for(const y of [y0+1,y1-1]){const f=floorAt(x1-.6,y);if(z1-f>1.2)for(const s of [-1,1]){const h=z1-.4-f,g=new THREE.BoxGeometry(.26,Math.hypot(h,1.3),.26);g.rotateX(s*Math.atan2(1.3,h));g.translate(x1-.5,f+h/2,-(y+s*.65));put('frame',g)}}
    for(const y of [y0+.3,y1-.3]){const xa=x0+.4,xb=x0+S*.62,f=floorAt(xb,y),v=[[xa,f],[xb,f],[xb,line(xb)+up-.2],[xa,line(xa)+up-.2]]
      if(line(xb)-f>1)for(const d of [-.12,.12]){const g=new THREE.BufferGeometry().setFromPoints(v.map(([x,z])=>V(x,y+d,z)));g.setIndex(d<0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);g.computeVertexNormals();put('band',g)}}
  }
  const wedge=(x0,x1,y0,y1,z,h0,h1)=>{
    for(const [y,f] of [[y0,0],[y1,1]]){const g=new THREE.BufferGeometry().setFromPoints([V(x0,y,z),V(x1,y,z),V(x1,y,z+h1),V(x0,y,z+h0)]);g.setIndex(f?[0,2,1,0,3,2]:[0,1,2,0,2,3]);g.computeVertexNormals();put('band',g)}
    b('band',x0-.1,y0,x0+.1,y1,z,z+h0);b('band',x1-.1,y0,x1+.1,y1,z,z+h1)
    slab('frame',x0-.2,x1+.2,y0-.15,y1+.15,z+h0,z+h1,.2)
    for(const [p,q] of [[y0+.35,(y0+y1)/2-.15],[(y0+y1)/2+.15,y1-.35]])slab('pane',x0+.4,x1-.4,p,q,z+h0,z+h1,.08,.1)
  }
  for(const [f,z] of [[39,45],[48.2,39.5],[57.5,34.5],[66.7,29],[76.2,23.5]])for(const c of [48.8,106]){
    wedge(f+2.6,f+7.4,c-2.6,c+2.6,z,2.9,.7)
  }
  const z=39.5,sy=x=>-3-(x-26)*.28+1.6,wall=(k,A,B,a,h,w=.35)=>put(k,segBox(A,B,w,a,h,w/2))
  const ring=(P,h)=>{P.forEach((p,i)=>{const q=P[(i+1)%P.length];wall('darkbox2',p,q,z,z+1,.2);wall('ribs',p,q,z+1,h);wall('band',p,q,h,h+.18,.5)
  })}
  ring([[28.6,sy(28.6)],[37.2,sy(37.2)],[37.2,46.6],[28.6,46.6]],51)
  ring([[37.5,sy(37.5)],[47,sy(47)],[47,42.6],[37.5,42.6]],41.3)
  put('roof',surface([[28.8,sy(28.6)+.2],[37,sy(37.2)+.2],[37,46.5],[28.8,46.5]],50))
  put('roof',surface([[37.7,sy(37.5)+.2],[46.8,sy(47)+.2],[46.8,42.4],[37.7,42.4]],40.5))
  put('paleTop',surface([[47.2,sy(47)+.4],[57.4,sy(57.4)+.4],[57.4,42.4],[47.2,42.4]],39.62))
  b('frame',34,-1,36.6,2.2,50,54.4);b('mullion',33.9,-1.1,36.7,2.3,54.4,54.5)
  for(const [x0,y0,x1,y1] of [[30,32,35.4,40],[30,22,35.4,29],[30,10,34.6,18]]){b('cooler',x0,y0,x1,y1,50,51.8);b('mullion',x0+.6,y0+.6,x1-.6,y1-.6,51.8,51.86)}
  for(const x of [39,42.8])for(let y=0;y<37;y+=4.2){const g=new THREE.BoxGeometry(2.9,.12,4);g.rotateX(.14);g.translate(x+.4,41.2,-y-2);put('pane',g);b('mullion',x-.9,y+1.9,x+1.7,y+2.1,40.5,41.1)}
  for(const [x0,y0,x1,y1,h] of [[32,49,34.2,66,1.2],[35,52,38,55,2],[32,70,35,74,1.8],[33,95,36.5,99,2.2],[31.6,102,33.4,122,1.1],[35,126,38,130,1.8]])b('frame',x0,y0,x1,y1,50-.03,50+h)
}
function southFront(D,put){
  const G=D.ground_z,B=22.6
  const line=(A,C)=>{const L=Math.hypot(C[0]-A[0],C[1]-A[1]),ux=(C[0]-A[0])/L,uy=(C[1]-A[1])/L,at=(t,d)=>[A[0]+ux*t+uy*d,A[1]+uy*t-ux*d]
    return {L,at,s:(k,d,w,a,b,l=0,r=L)=>put(k,segBox(at(l,d),at(r,d),w,a,b)),p:(k,t,d,w,e,a,b)=>put(k,segBox(at(t-e/2,d),at(t+e/2,d),w,a,b))}}
  const ledge=(q,z,l=0,r=q.L)=>q.s('ledge',.42,.5,z-.12,z+.12,l,r)
  const leaves=(x,y,t=.05)=>{
    for(const s of [-1,1])put('door',segBox([x,y+s*.03],[x,y+s*.9],t,G+.05,G+2.4));
    for(const s of [-.92,0,.92])put('frameW',segBox([x,y+s-.035],[x,y+s+.035],t+.05,G,G+2.45));
    put('frameW',segBox([x,y-.95],[x,y+.95],t+.05,G+2.4,G+2.5));
  };
  const base=(A,C)=>{const q=line(A,C);q.s('baseDark',.05,.3,G-.2,B);const n=Math.max(1,Math.round(q.L/4.1));for(let i=0;i<=n;i++)if(!(A[0]===85.5&&Math.abs(A[1]+q.L*i/n-DOOR_E)<1.4))q.p('baseRib',Math.min(q.L-.05,Math.max(.05,q.L*i/n)),.3,.26,.16,G,B)
    q.s('baseRib',.24,.1,G+5.3,G+5.42);return q}
  base([46.3,-2.5],[60.9,-2.5]);base([60.9,-2.5],[85.5,41.2]);base([85.5,41.2],[85.5,146]);
  leaves(85.71,DOOR_E)
  for(const [A,C] of [[[67.3,8.9],[85.5,41.2]],[[85.5,41.2],[85.5,146]]]){const q=line(A,C);q.s('precast',.5,.6,B,24.5);q.s('ledge',.5,.8,24.5,24.66);q.s('precast',-.3,1.2,B,B+.2)}
  const w=line([27.9,43],[27.9,1.9]);const d0=43-DOOR_W-1.6,d1=43-DOOR_W+1.6;
  for(const [a,b] of [[0,d0],[d1,w.L]]){w.s('ribs',.12,.36,G+2.3,39.6,a,b);w.s('basePanel',-.5,.3,G-.2,G+2.4,a,b)}
  w.s('ribs',.12,.36,G+4,39.6,d0,d1);
  for(const y of [DOOR_W-1.68,DOOR_W+1.68])put('precast',segBox([27.7,y],[30.95,y],.16,G-.2,G+4.1));
  put('precast',segBox([29.3,DOOR_W-1.75],[29.3,DOOR_W+1.75],3.3,G+4,G+4.15));
  leaves(30.72,DOOR_W,.04);
  for(const s of [-1,1])put('precast',segBox([30.85,DOOR_W+s*.95],[30.85,DOOR_W+s*1.7],.14,G-.2,G+4.1));
  put('precast',segBox([30.85,DOOR_W-.95],[30.85,DOOR_W+.95],.14,G+2.45,G+4.1))
  for(const z of [17.6,23.5,29,34.5,39.5])ledge(w,z)
  const r=line([27.9,1.9],[45.8,-1.9]);r.s('ribs',.12,.36,G+2.3,B+3.6,-.3,10.6);r.s('basePanel',.05,.3,G-.2,G+2.4,0,10.6);r.s('basePanel',.05,.36,G-.2,B+3.6,10.6,r.L+.6)
  ledge(r,17.6,-.3,10.6);ledge(r,23.5,-.3,10.6);r.s('baseRib',.24,.04,G+5.4,G+5.46,10.6,r.L)
  put('baseDark',segBox([46.3,-1.6],[46.3,-2.6],.3,G-.2,B))
  const T2=35.3,s2=line([34,-4.2],[67.3,-4.2]),e2=line([67.3,-4.2],[67.3,17.9]),w2=line([34,.8],[34,-4.2])
  s2.s('precast',.05,.5,B,T2,-.2,30.4);w2.s('precast',.05,.5,B,T2);e2.s('precast',.05,.5,B,T2)
  s2.s('precast',.05,.5,B,B+.5,30.4,s2.L);s2.s('precast',.05,.5,T2-.6,T2,30.4,s2.L);s2.s('slotDark',-.6,.1,B,T2,30.2,s2.L);s2.p('precast',s2.L+.05,.05,.5,.5,B,T2)
  for(let z=B+.75;z<T2-.7;z+=.74)s2.s('ledge',.1,.6,z,z+.2,30.4,s2.L-.1)
  for(const q of [s2,e2]){q.s('seam',.31,.03,29.2,29.26,0,q===s2?30.3:q.L);q.s('ledge',.05,.62,T2,T2+.14)}
  const B1=26,T1=39.7,f=line([26.4,-3.2],[58,-11.8]),w1=line([26.4,13.1],[26.4,-3.2]),e1=line([58,-11.8],[58,18.5])
  for(const q of [w1,e1]){q.s('precast',.05,.5,B1,T1+.45);q.s('seam',.31,.03,32.9,32.96);q.s('ledge',.05,.66,T1+.45,T1+.6)}
  put('precast',segBox([26.1,13.1],[28.2,13.1],.4,B1,T1+.45));put('precast',segBox([58.3,18.5],[57,18.5],.4,34.5,T1+.45))
  const N=-.55
  f.s('south',N-.1,.1,B1+.5,T1,0,f.L)
  f.s('ledge',-.1,1.1,B1-.02,B1+.42,-.1,f.L+.1);f.s('roofEdge',.25,1.9,T1+.1,T1+.62,-.3,f.L+.3)
  const c=3.2,n=4,S=(f.L-c-.3)/n,h=(T1-B1-.5)/3
  for(let k=1;k<3;k++)for(let i=0;i<n;i++){const z=B1+.5+h*k+.5-i*.32,l=c+S*i,m=l+S;f.s('spandrel',N+.02,.16,z-.42,z,l,m);f.s('ledge',N+.14,.34,z,z+.12,l,m);f.p('ledge',m,N+.14,.34,.12,z-.32,z+.12)}
  for(let t=c;t<f.L;t+=S/4)f.p('glassLine',t,N+.0,.08,.05,B1+.4,T1)
  for(let z=B1+.5;z<T1-.2;z+=h/3)f.s('glassLine',N+.0,.08,z-.025,z+.025,c,f.L)
  f.s('slotDark',N+.1,.1,B1+.4,T1,.1,c);for(let z=B1+.75,i=0;z<T1-.5;z+=1.32,i++)f.s('ledge',-.35,.9,z,z+(i%3===1?.5:.85),.1,c-(i%3===2?.25:0))
  f.p('precast',c,N+.2,.5,.16,B1+.4,T1)
  const under=(P,z)=>{put('precast',surface(P,z,null,true));put('precast',prism(P,z,z+.3).walls)}
  under([[58.2,4],[58.2,-12.05],[26.2,-3.4],[26.2,13.1],[28.2,13.1],[28.2,4]],B1-.02)
  under([[85.9,146],[85.9,41.1],[67.5,8.5],[67.5,-4.45],[33.8,-4.45],[33.8,.9],[46,-1.7],[60.7,-2.3],[84.8,41.2],[84.8,146]],B)
}


const DOOR_W=22.5, DOOR_E=66;

export function buildJoho(D0,mats) {
  const D=D0
  const root=new THREE.Group();
  root.name='terraces';
  const parts={};
  const put=(key,g)=>{ if(g) (parts[key]??=[]).push(g); };
  for(const f of D.floors){
    for(const e of f.facade){
      facadeParts(e,put)
    }
    if(f.terr.length)put('deck',triGeo(f.terr,f.z+.06))
  }
  planters(D,put)
  flights(D,put)
  rooftop(D,put)
  cascade(D,put)
  southFront(D,put)
  D.facade_extra.forEach(e=>facadeParts(e,put));

  for(const {p,z} of D.slabs){
    if(z<=D.ground_z)continue;
    const slab=prism(p,z-.395,z-.04);
    put('band',slab.walls);
    put('band',surface(p,z-.395,null,true));
    put('roof',slab.cap);
  }
  for(const [z,x0,x1] of [[23.5,76.2,84.2],[29,66.7,75.7],[34.5,57.5,66.3],[39.5,48.2,57.2],[45,38.9,47.8]])put('deck',surface([[x0,64.3],[x1,64.3],[x1,94],[x0,94]],z+.05))
  for(const {p,z} of D.roofs) put('roof',surface(p,z-.03));
  for(const [k,gs] of Object.entries(parts)){
    const mat=mats.joho[k];
    batch(root,k,gs,mat,['band','panel','frame','bandW','frameW','darkbox','eave','precast','pale','roofEdge','baseDark','basePanel'].includes(k) && mats.outline,
      !['rail','mullion','plant','darkRib','louver','louverD','louverM','seam','glassLine','baseRib','spandrel'].includes(k));
  }
  mergeLines(root);
  if(D.heli) helipad(D,root,mats.pad);
  return root;
}

function helipad(D,root,hm){
  const { cx, cy, size: Sz, z_base: zb, z_deck: zt } = D.heli, h = Sz / 2;
  const x0 = cx - h, x1 = cx + h, y0 = cy - h, y1 = cy + h;
  const hg = new THREE.Group(); hg.userData.z = zb; const part = { frame: [], tower: [], slab: [], deck: [], white: [], net: [] };
  part.tower.push(rectGeo(cx, cy - .5, Sz - 8, Sz - 7, 0, zb - .1, zt - 1.5 - zb));
  for (let z = zb + 1; z < zt - 2; z += .5) part.frame.push(boxGeo(cx - Sz / 2 + 3.9, cy - Sz / 2 + 2.95, cx + Sz / 2 - 3.9, cy - Sz / 2 + 2.95, .1, z, z + .1), boxGeo(cx + Sz / 2 - 3.95, cy - Sz / 2 + 3, cx + Sz / 2 - 3.95, cy + Sz / 2 - 4, .1, z, z + .1));
  part.slab.push(rectGeo(cx, cy, Sz, Sz, 0, zt - 1.5, 1.45));
  for (const q of [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]]) for (const h of [.5, 1]) part.frame.push(boxGeo(q[0] + Math.sign(cx - q[0]) * -1.4, q[1] + Math.sign(cy - q[1]) * -1.4, q[2] + Math.sign(cx - q[2]) * -1.4, q[3] + Math.sign(cy - q[3]) * -1.4, .07, zt - 1.4 + h, zt - 1.33 + h));
  const bx = 11.6, by = 10.2; part.deck.push(rectGeo(cx, cy, bx * 2, by * 2, 0, zt - .05, .06));
  const e = zt + 0.04, bw = 0.35;
  const u0 = cx - bx, u1 = cx + bx, v0 = cy - by, v1 = cy + by; for (const [a, b, c, d] of [[u0, v0, u1, v0 + bw], [u0, v1 - bw, u1, v1], [u0, v0, u0 + bw, v1], [u1 - bw, v0, u1, v1]]) part.white.push(rectGeo((a + c) / 2, (b + d) / 2, c - a, d - b, 0, e - 0.02, 0.04));
  const Hh = Sz * 0.3, Hw = Sz * 0.2, Hb = 0.9;
  part.white.push(rectGeo(cx - Hw / 2 + Hb / 2, cy, Hb, Hh, 0, e - 0.02, 0.06), rectGeo(cx + Hw / 2 - Hb / 2, cy, Hb, Hh, 0, e - 0.02, 0.06), rectGeo(cx, cy, Hw - 2 * Hb, Hb, 0, e - 0.02, 0.06));
  for (const [pa, pb, nx, ny] of [[[x0, y0], [x1, y0], 0, -1], [[x1, y0], [x1, y1], 1, 0], [[x1, y1], [x0, y1], 0, 1], [[x0, y1], [x0, y0], -1, 0]]) {
    const g = new THREE.BufferGeometry();
    const q = [[pa[0], pa[1], zt - 0.1], [pb[0], pb[1], zt - 0.1], [pb[0] + nx * 1.5, pb[1] + ny * 1.5, zt + 0.15], [pa[0] + nx * 1.5, pa[1] + ny * 1.5, zt + 0.15]].map(([x, y, z]) => [x, z, -y]);
    g.setAttribute('position', new THREE.Float32BufferAttribute([...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]], 3)); g.computeVertexNormals(); part.net.push(g);
    part.frame.push(boxGeo(pa[0] + nx * 1.5, pa[1] + ny * 1.5, pb[0] + nx * 1.5, pb[1] + ny * 1.5, 0.06, zt + 0.1, zt + 0.2));
  }

  for(const k of ['white','ring'])Object.assign(hm[k],{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
  for(const k in part)batch(hg,'deck-'+k,part[k],hm[k]);
  const lights=[];
  const ring = new THREE.Mesh(new THREE.RingGeometry(7.4, 7.9, 64), hm.ring); ring.rotation.x = -Math.PI / 2; ring.position.copy(V(cx, cy, e + 0.03)); hg.add(ring);
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.8, 0.8) });
  for (const [pa, pb] of [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]]) {
    for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), lampMat); l.position.copy(V(pa[0] + (pb[0] - pa[0]) * i / 8, pa[1] + (pb[1] - pa[1]) * i / 8, zt + 0.15)); lights.push(l.geometry.translate(...l.position.toArray())); }
  }

  batch(hg,'lights',lights,lampMat,false,false);
  root.add(hg);
}
