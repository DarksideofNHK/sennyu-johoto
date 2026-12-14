import * as THREE from 'three';

const panes=`
  vec2 cell=vec2(u/1.85,(vWP.y-23.5)/2.75);
  float pane=h21(floor(cell));
  float frame=max(joint(u,1.85,.065),joint(vWP.y-23.5,2.75,.10));
  diffuseColor.rgb*=.82+.32*pane;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.07,.085),frame);
  fxRough=frame;
  vec3 lamp=mix(vec3(.86,.94,1.),vec3(1.,.67,.32),step(.43,h21(floor(cell)+7.)));
  float lit=mix(step(.7,pane),.14,smoothstep(.3,1.,fwidth(cell.x)));
  fxE=lamp*lit*uNight*side*(1.-frame)*.95;`;
const KINDS={

  city: `float bw = 2.0 + 1.8 * h21(vec2(vBid, 1.0)); float fh = 3.3 + 0.7 * h21(vec2(vBid, 2.0));
    vec2 cc = vec2(u / bw, y / fh); vec2 ff = fract(cc); vec2 id = floor(cc);
    float aa = clamp(1.5 - max(fwidth(cc.x), fwidth(cc.y)) * 3.0, 0.0, 1.0);
    float win = step(0.15, ff.x) * step(ff.x, 0.85) * step(0.3, ff.y) * step(ff.y, 0.86) * step(1.2, y);
    float band = h21(vec2(vBid, 5.0)) > 0.55 ? step(0.3, ff.y) * step(ff.y, 0.86) * step(1.2, y) : win;
    win = mix(0.42, band, aa) * side;
    float r = h21(id + vBid * 7.31);
    vec3 tint = mix(vec3(0.88, 0.9, 0.94), vec3(0.98, 0.92, 0.84), h21(vec2(vBid, 3.0))) * (0.78 + 0.3 * h21(vec2(vBid, 4.0)));
    diffuseColor.rgb *= tint;
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.16, 0.22, 0.3), vec3(0.42, 0.55, 0.68), r * 0.7), win * 0.92);
    if (n.y > 0.6) diffuseColor.rgb *= 0.72 + 0.16 * h21(floor(vWP.xz / 4.0));
    fxE = vec3(1.0, 0.76, 0.42) * win * step(0.68, r) * uNight * 1.25 * aa;`,
  panel: `float j = max(joint(u, 3.0, 0.09), joint(y, 2.75, 0.08));
    diffuseColor.rgb *= (0.94 + 0.09 * h21(vec2(floor(u / 3.0), floor(y / 2.75)))) * (1.0 - 0.38 * j * side);`,
  darkbox: `float j = max(joint(u, 1.8, 0.07), joint(y, 1.1, 0.06));
    diffuseColor.rgb *= (0.92 + 0.12 * h21(vec2(floor(u / 1.8), floor(y / 1.1)))) * (1.0 - 0.45 * j * side);`,

  plant: `diffuseColor.rgb *= .78+.4*h21(floor(vWP.xz*3.)+floor(vWP.y*5.));`,
  tower: `float sx=step(abs(n.x),.6),sy=step(abs(n.z),.6),flat1=max(sx,sy);
    float uu=sx>.5?vWP.x+104.28:-vWP.z-169.52;float w=sx>.5?1.4638:1.5725;
    float h=97.-vWP.y,hh=h-4.85;float up=step(h,4.85);
    float fw=fwidth(vWP.y);float k=fract(hh/3.84)*3.84;
    float winD=smoothstep(1.92-fw*.5,1.92+fw*.5,k)*(1.-smoothstep(3.84-fw*.5,3.84+fw*.5,k+fw*.5));
    float win=mix(mix(winD,.5,smoothstep(.8,2.2,fw)),smoothstep(2.42-fw*.5,2.42+fw*.5,h),up);
    float hj=mix(joint(hh,1.92,.1),joint(h,1.2125,.09),up);
    float m=max(flat1*joint(uu,w,.085),hj);
    vec2 id=vec2(floor(uu/w)+97.*sx,floor(mix(hh/3.84+3.,0.,up)));float pv=h21(id),bay=h21(vec2(floor(uu/w/4.)+53.*sx,id.y+9.));
    float far=smoothstep(.3,.9,fwidth(uu)/w);
    vec3 pane=mix(vec3(.052,.112,.158),vec3(.115,.172,.205),step(.5,bay))*(.9+.2*pv);
    vec3 blind=mix(vec3(.29,.335,.32),vec3(.37,.40,.37),pv);
    float open=step(.80,bay)*step(.35,pv);
    vec3 wc=mix(blind,pane*1.15,mix(open,.13,far));
    diffuseColor.rgb=mix(pane*.92,wc,win);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.085,.095),m*.85);
    fxRough=max(m,.34*win);
    fxE=vec3(1.,.83,.59)*step(.62,pv)*uNight*.8*side*win*(1.-m);`,
  topTile:`diffuseColor.rgb*=1.-.16*max(joint(u,1.9,.05),joint(vWP.y-97.,1.2,.05))*side;`,
  tile: `vec2 cc = vec2(u / 0.6, y / 0.2); cc.x += step(1.0, mod(floor(cc.y), 2.0)) * 0.5;
    float aa = clamp(1.5 - max(fwidth(cc.x), fwidth(cc.y)) * 2.0, 0.0, 1.0);
    float r = h21(floor(cc)); vec2 ff = fract(cc);
    float gr = (1.0 - step(0.06, ff.x) * step(0.1, ff.y)) * aa;
    diffuseColor.rgb *= mix(1.0, 0.89 + 0.18 * r, aa) * (1.0 - 0.14 * gr) * (0.9 + 0.12 * h21(floor(vec2(u, y) / 6.0)));`,
  lobby: `float col = joint(u, 7.5, 0.9); float m = joint(u, 1.5, 0.08);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04, 0.05, 0.06), m * side);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.66, 0.64), col * side);
    fxRough = max(col, m) * side;
    fxE = vec3(1.0, 0.74, 0.42) * (0.35 + 1.1 * uNight) * (1.0 - max(col, m)) * side * smoothstep(0.3, 1.0, y + 0.2);`,
  concrete: `vec2 cc = vec2(u / 3.2, y / 3.8); vec2 ff = fract(cc); vec2 id = floor(cc);
    float aa = clamp(1.5 - max(fwidth(cc.x), fwidth(cc.y)) * 3.0, 0.0, 1.0);
    float win = step(0.3, ff.x) * step(ff.x, 0.7) * step(0.35, ff.y) * step(ff.y, 0.75) * step(1.0, y);
    win = mix(0.16, win, aa) * side;
    diffuseColor.rgb *= 0.93 + 0.1 * h21(floor(vec2(u, y) / 5.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.16, 0.2), win);
    fxE = vec3(1.0, 0.78, 0.45) * win * step(0.6, h21(id)) * uNight * 1.6 * aa;`,
  grid: `vec2 cc = vec2(u / 1.8, y / 3.8); vec2 ff = fract(cc);
    float aa = clamp(1.5 - max(fwidth(cc.x), fwidth(cc.y)) * 3.0, 0.0, 1.0);
    float gl = step(0.12, ff.x) * step(ff.x, 0.88) * step(0.15, ff.y) * step(ff.y, 0.9);
    gl = mix(0.6, gl, aa) * side;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.09, 0.12, 0.16) * (0.8 + 0.4 * h21(floor(cc))), gl);
    fxE = vec3(1.0, 0.78, 0.45) * gl * step(0.7, h21(floor(cc))) * uNight * 1.4 * aa;`,

  glass:panes, green:panes,
  precast:`diffuseColor.rgb*=.96+.07*h21(vec2(floor(u/2.35),floor(y/6.5)));diffuseColor.rgb*=1.-.3*joint(u,2.35,.05)*side;`,
  ribs:`float rp=y/.3,rw=fwidth(rp),ra=clamp(1.35-rw*2.6,0.,1.);float rf=fract(rp);
    float rs=mix(.58,1.06,smoothstep(0.,.3,rf)*(1.-smoothstep(.82,1.,rf)));
    diffuseColor.rgb*=mix(.88,rs,ra*side);diffuseColor.rgb*=.94+.11*h21(vec2(floor(u/5.4),floor(y/1.95)));`,
  south:`float row=floor(vWP.y/.93);
    float tint=h21(vec2(row,floor(u/7.4)));
    diffuseColor.rgb=mix(vec3(.10,.20,.21),mix(vec3(.27,.47,.43),vec3(.46,.62,.57),step(.64,tint)),step(.24,tint));
    diffuseColor.rgb*=1.-.48*joint(vWP.y,.93,.06);`+panes,
  column:`float edge=min(localUV.x,1.-localUV.x);
    float rim=1.-smoothstep(0.,max(.045,fwidth(localUV.x)),edge);
    float face=mix(.41,1.18,abs(n.z));
    float contact=smoothstep(0.,.75,y)*smoothstep(0.,1.65,14.-y);
    diffuseColor.rgb*=mix(face,1.36,rim)*mix(.50,1.,contact);`,
  entryGlass:`float pane=floor((-vWP.z-146.)*.5);
    float light=.65+.48*h21(vec2(pane,1.));
    fxE=vec3(1.,.56,.21)*(.03+.92*uNight)*light*smoothstep(.05,.85,y);
    diffuseColor.rgb*=light;`,
  entryEdge:`float bevel=smoothstep(5.,5.1,y);
    diffuseColor.rgb*=.62+.88*smoothstep(4.4,4.95,y)+1.8*bevel;`,
  roof:`float j=max(joint(vWP.x,4.,.034),joint(vWP.z,4.,.034));
    float band=max(joint(vWP.x,16.,.16),joint(vWP.z,16.,.16));
    diffuseColor.rgb*=1.-max(.24*j,.30*band);`,
  agedRoof:`vec2 g=vec2(vWP.x*.91+vWP.z*.41,vWP.z*.91-vWP.x*.41);
    float tone=h21(vec2(floor(vWP.y*3.+.5),7.));
    float far=smoothstep(.25,.9,fwidth(g.x));
    float big=vn(g/23.)*.6+vn(g/9.+31.)*.4;
    float mid=mix(vn(g/2.9+11.)*.6+vn(g/1.1+57.)*.4,.5,far);
    vec3 c=mix(vec3(0.262,0.319,0.292),vec3(0.296,0.296,0.238),clamp(.15+.55*tone+.5*(big-.5),0.,1.));
    c=mix(c,vec3(0.238,0.254,0.238),.38*smoothstep(.45,.80,vn(g/13.+90.)*.6+mid*.4));
    c=mix(c,vec3(0.114,0.130,0.122),.36*smoothstep(.56,.86,vn(g/vec2(6.,3.4)+140.)*.7+mid*.3));
    vec2 sh=vec2(floor(g.x/2.),floor(g.y/10.+.5*mod(floor(g.x/2.),2.)));
    c*=.94+.11*h21(sh);
    vec2 pq=floor(g/vec2(8.,5.));
    c=mix(c,vec3(0.202,0.254,0.231),.42*step(.90,h21(pq+3.)));
    c*=.95+.10*mid;
    c*=1.-.30*max(joint(g.x,2.,.05),joint(g.y+5.*mod(floor(g.x/2.),2.),10.,.06));
    diffuseColor.rgb=c;`,
  moss:`float b=vn(vWP.xz/14.)*.6+vn(vWP.xz/4.+9.)*.4,f=vn(vWP.xz*.9+40.);
    diffuseColor.rgb=mix(vec3(.255,.262,.178),vec3(.315,.308,.205),b)*(.93+.12*f);diffuseColor.rgb*=1.-.2*joint(vWP.x,6.,.06);`,
  darkRoof:`float b=vn(vec2(vWP.x/3.,vWP.z/16.))*.6+vn(vWP.xz/6.+9.)*.4;
    diffuseColor.rgb=mix(vec3(.085,.098,.092),vec3(.175,.19,.172),b);diffuseColor.rgb*=1.-.2*max(joint(vWP.x,5.,.06),joint(vWP.z,5.,.06));`,
  mainWall:`diffuseColor.rgb*=(.95+.09*vn(vec2(u,y)/3.1))*(.94+.12*vn(vec2(u,y)*2.6)*(1.-smoothstep(.1,.5,fwidth(u))))*(1.-.10*joint(y,4.1,.05)*side);`,
  whitePanel:`diffuseColor.rgb*=(.97+.05*h21(floor(vec2(u/1.25,(y-3.3)/2.2))))*(1.-.30*max(joint(u,1.25,.035),joint(y-3.3,2.2,.04))*side);`,
  brick:`vec2 b=vec2(vWP.x/.22,vWP.z/.11);b.x+=.5*mod(floor(b.y),2.);
    float bf=clamp(1.5-max(fwidth(b.x),fwidth(b.y))*2.,0.,1.);
    diffuseColor.rgb*=mix(.93+.1*vn(vWP.xz*.8),.8+.34*h21(floor(b)),bf);`,
  westWall:`float nr=1.-smoothstep(.08,.45,fwidth(u)+fwidth(y));
    diffuseColor.rgb*=(.95+.08*vn(vec2(u/7.,y/5.)))*(1.+nr*(.22*vn(vec2(u,y)*vec2(5.,7.))+.12*vn(vec2(u,y)*13.)-.17))*(1.-.05*joint(u,5.7,.06)*side);`,
  canopyMetal:`diffuseColor.rgb*=1.-.22*max(joint(vWP.z,1.6,.03),joint(vWP.x,2.4,.03));`,
  court:`diffuseColor.rgb*=.95+.09*h21(floor(vWP.xz/.9));`,
  soffit:`diffuseColor.rgb*=1.-.55*joint(vWP.z,.16,.03);`,
  tiles:`diffuseColor.rgb*=(.94+.1*h21(floor(vWP.xz/.15)))*(1.-.2*max(joint(vWP.x,.15,.015),joint(vWP.z,.15,.015)));`,
  shutter:`diffuseColor.rgb*=1.-.35*joint(vWP.y,.1,.025);`,
  westPane:`float p=h21(floor(vec2(u/2.,y/2.6)));
    diffuseColor.rgb*=.8+.4*p;
    fxE=vec3(1.,.8,.52)*side*step(.5,p)*uNight*.9;`,
  westGlow:`fxE=vec3(1.,.74,.42)*(.16+.75*uNight)*side*(.7+.3*h21(vec2(floor(u/1.6),2.)));`,
  westGrid:`vec2 c=vec2(u/1.9,y/1.75);float r=h21(floor(c));
    float sp=step(.5,fract(c.y*.5));
    diffuseColor.rgb=mix(mix(vec3(.075,.068,.092),vec3(.13,.13,.155),r),mix(vec3(.16,.145,.12),vec3(.27,.25,.2),r),sp*step(.35,r));
    diffuseColor.rgb*=1.-.5*joint(y,1.75,.1);
    fxE=vec3(1.,.8,.5)*side*step(.72,r)*uNight*.7;`
};

const SITE_KINDS={

  lot:`float grain=1.-smoothstep(.04,.18,fwidth(vWP.x)+fwidth(vWP.z));
    diffuseColor.rgb*=1.+grain*.09*(h21(floor(vWP.xz*12.))-.5);`,
  ground:`vec2 q=vWP.xz/vec2(2.,1.);
    float aa=1.-smoothstep(.25,.85,max(fwidth(q.x),fwidth(q.y)));
    float seam=max(joint(q.x,1.,.011),joint(q.y,1.,.019));
    float border=max(joint(vWP.x,8.,.055),joint(vWP.z,8.,.055));
    diffuseColor.rgb*=(1.+.08*aa*(h21(floor(q))-.5))*(1.-max(.29*seam,.16*border));`,
  sidewalk:`float a=localUV.x/.75,b=localUV.y*8.;
    float aa=1.-smoothstep(.2,.7,max(fwidth(a),fwidth(b)));
    float stagger=.5*mod(floor(b),2.);
    float seam=max(joint(a,1.,.024),joint(b,1.,.032));
    float jointAlt=joint(a+.5,1.,.024);
    float stone=mix(seam,max(jointAlt,joint(b,1.,.032)),stagger*2.);
    diffuseColor.rgb*=(1.+.17*(h21(floor(vec2(a+stagger,b)))-.5)*aa)*(1.-.38*stone);
    float v=localUV.y,fw=max(fwidth(v),.001);
    float curb=1.-smoothstep(.078-fw,.078+fw,v);
    vec3 edge=vec3(.82,.78,.68)*(1.-.55*max(joint(v,1.,.01),max(joint(v-.078,1.,.013),joint(a,1.,.027))));
    diffuseColor.rgb=mix(diffuseColor.rgb,edge,curb);
    float strip=1.-smoothstep(.051-fw,.051+fw,abs(v-.418));
    vec3 tactile=mix(vec3(.79,.46,.05),vec3(1.,.76,.18),joint(v-.418,1./32.,.009));
    diffuseColor.rgb=mix(diffuseColor.rgb,tactile*(1.-.32*joint(a,1.,.02)),strip);`,
  asphalt:`float v=min(localUV.y,1.-localUV.y),fw=max(fwidth(v),.001);
    // 南の車道の北縁。東の車道が合流する幅だけ側溝・路側線を切る。
    float edge=(localUV.x>100. && localUV.y<.5 && vWP.z>0. && vWP.x>81.5 && vWP.x<93.5) ? 0. : 1.;
    float gutter=edge*(1.-smoothstep(.031-fw,.031+fw,v));
    float grate=joint(localUV.x-.54,6.,.26)*joint(localUV.x,.07,.015);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.045,.075)+.23*grate,gutter);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.98,.92,.76),edge*(joint(localUV.y-.055,1.,.008)+joint(localUV.y+.055,1.,.008)));`
};

export function materials(game){
  const { toon, fx:gameFx, FX_KIND, glassStd, MAT_OUT:BASE, LINE } = game;
  for(const [k,v] of Object.entries({...KINDS,...SITE_KINDS}))FX_KIND['x_'+k]=v;
  const fx=(mat,kind)=>{
    if(kind==='city')return gameFx(mat,'city');
    gameFx(mat,'x_'+kind);return mat;
  };
  function patterned(kind,mat){
    fx(mat,kind);
    if(['sidewalk','asphalt','column'].includes(kind)){
      mat.defines={...mat.defines,LOCAL_UV:1};
      const compile=mat.onBeforeCompile;
      mat.onBeforeCompile=sh=>{
        compile(sh);
        sh.vertexShader='varying vec2 localUV;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalUV = uv;');
        sh.fragmentShader='varying vec2 localUV;\n'+sh.fragmentShader;
      };
    }
    return mat;
  }
  const offset=k=>({polygonOffset:true,polygonOffsetFactor:k,polygonOffsetUnits:8*k});
  const MAT_OUT = {
  pedestal: toon('#f4f6f6',{emissive:'#45484b'}),
  tower: fx(glassStd('#59656d', { metalness: 0.62, roughness: 0.13 }), 'tower'),
  concrete: fx(toon('#d9caa9'), 'concrete'),
  grid: fx(toon('#4b3628'), 'grid'),
  nhk: fx(toon('#d3d6da'), 'city'),
  tile: fx(toon('#cbc1ab'), 'tile'),
  lobby: fx(glassStd('#4e5d68', { metalness: 0.35, roughness: 0.06 }), 'lobby'),
  fascia: toon('#24262b', { side: THREE.DoubleSide }), gray: toon('#bfc2c4'), base: toon('#a59d90'), brown: toon('#6e5d4c'), hallCol: toon('#cdbfa4'), slate: toon('#4f5870'), solar: toon('#434a5c'),
  roof: toon('#8f969e'), roofGreen: toon('#5f8f57'), hallRoof: toon('#7d3f35'),
  white: toon('#f4f6f6', { emissive: '#45484b' }), metal: toon('#3c4047'), dish: toon('#e6e8e9', { emissive: '#1e2022' }), red: toon('#d9362b'), towerFin: toon('#99a2a6'), towerCap: toon('#4c565c'), topTile: fx(toon('#eef0ef',{emissive:'#33363a'}),'topTile'), topArm: toon('#b4babd'), topRing: toon('#dfe3e4',{side:THREE.DoubleSide,emissive:'#26292c'}), stairWell: toon('#85847f'), hallPale: toon('#cfd3d2'), hallTan: toon('#b08f76'), roofPale: toon('#bfc4c6'),
  aviation: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.025, 0.009) }),
};
  return {
    site:{
      ...BASE,
      lot:patterned('lot',toon('#8f949c',offset(1))),
      ground:patterned('ground',toon('#abbacd')),
      sidewalk:patterned('sidewalk',toon('#dcd5c8')),
      asphalt:patterned('asphalt',toon('#49536a')),
      line:toon('#f2f2ee',offset(-1))
    },
    cityLine:new THREE.LineBasicMaterial({color:'#56607a',transparent:true,opacity:.28}),
    campus: {
      pier: toon('#7a7772'),
      ...MAT_OUT,
      hallCol: patterned('column', toon('#cdbfa4')),
      roofGreen: patterned('agedRoof', toon('#ffffff')),
      hallRoof: patterned('roof', toon('#8d4238')), roofMoss: patterned('moss',toon('#ffffff')), roofDark: patterned('darkRoof',toon('#ffffff')),
      stuccoGray: patterned('westWall', toon('#a6a8a3')),
      mainWall: patterned('mainWall', toon('#bdbab1')), whitePanel: patterned('whitePanel', toon('#e9ebea',{emissive:'#20221f'})), fenceTeal: toon('#b4c4bc'),
      entryGlass: patterned('entryGlass', glassStd('#5f6f78', { metalness:.35 })),
      entryEdge: patterned('entryEdge', toon('#24262b'))
    },
    joho: {
      door:toon('#a9cfdd',{emissive:'#3f6f80'}), band:toon('#cfd3d3'), panel:fx(toon('#c3c8ca'),'panel'), bandW:toon('#dcdedd'), frameW:toon('#e5e7e5'),
      precast:fx(toon('#c4c8c8'),'precast'), basePanel:fx(toon('#adb2b4'),'precast'), ribs:fx(toon('#b0b6b8'),'ribs'), ledge:toon('#d2d6d6'), seam:toon('#6e7270'), roofEdge:toon('#a5aaac'),
      glassLine:toon('#86a8a8'), slotGlass:glassStd('#33434a',{metalness:.4,roughness:.2}), baseDark:toon('#5d646c'), baseRib:toon('#747c84'), slotDark:toon('#25282c'), spandrel:toon('#2c4163'), louverM:toon('#6d7275'),
      frame:toon('#bfc2be'), mullion:toon('#606a72'), rail:toon('#949da0'),
      glass:fx(glassStd('#537683',{metalness:.42}),'glass'),
      green:fx(glassStd('#5c9189',{metalness:.34}),'green'),
      south:fx(glassStd('#829ba7',{metalness:.12,roughness:.2}),'south'),
      darkbox:fx(toon('#aab2b7'),'darkbox'), darkRib:toon('#a3a9ab'), darkbox2:toon('#30353b'),
      cooler:toon('#9fa9ad'), pale:toon('#b7bbb8',{side:THREE.DoubleSide}), paleRib:toon('#a9aca7'), paleTop:toon('#c4c7c3'), pane:glassStd('#5f6a6e',{metalness:.25,roughness:.3}),
      louverD:toon('#262a31'), louver:toon('#999fa4'),
      deck:fx(toon('#a6a9aa',{side:THREE.DoubleSide}),'roof'),
      plant:fx(toon('#578642'),'plant'), eave:toon('#d9dbda'),
      roof:fx(toon('#848b95',{side:THREE.DoubleSide}),'roof')
    },
    west: {
      canopyMetal:patterned('canopyMetal',toon('#b5b4af')), court:toon('#8b94a2'), walk:patterned('tiles',toon('#8d8a86')), pier:toon('#7a7772'), lineW:toon('#e8eae9'), lineO:toon('#d9922e'),
      westWall:patterned('westWall',toon('#aeaba2')), stucco:patterned('westWall',toon('#c6bfb0')), soffit:patterned('soffit',toon('#4a4441')), tiles:patterned('tiles',toon('#b58f76')), shutter:patterned('shutter',toon('#b3a595')), steel:toon('#c9ccca',{emissive:'#1c1d1d'}), darkGlass:glassStd('#1b2228',{metalness:.5}), lampW:new THREE.MeshBasicMaterial({color:'#fff3dc'}), stone:toon('#aaa79d'), canopy:toon('#dfe3e5',{emissive:'#26292b'}), greenWalk:toon('#737d66'), grayWalk:toon('#a6a7a4'), westPane:patterned('westPane',glassStd('#7d90a0',{metalness:.5})),
      westGlow:patterned('westGlow',glassStd('#6f7d86',{metalness:.3})), westGrid:patterned('westGrid',glassStd('#ffffff',{metalness:.35,roughness:.16})),
      frost:toon('#c9cdca'), westDark:patterned('westPane',glassStd('#27303a',{metalness:.5})), brick:patterned('brick',toon('#a98672')), bronze:toon('#a8977a'), asphalt:toon('#565a60'), lampG:new THREE.MeshBasicMaterial({color:'#4fe3b0'}), lampOff:toon('#4a3b34'),
      mullion2:toon('#8d7a50'), railGreen:toon('#5d8577'), concrete2:toon('#bdb9b0'), terrace:toon('#8f857f'), hedge:patterned('plant',toon('#4c7a3c')), carDark:toon('#5a6470')
    },
    pad: {
      frame: toon('#9aa0a6'), tower: toon('#b9bec2'), slab: toon('#a9aeb2'), deck: toon('#2f63b4'), white: toon('#f3f3ef'),
      ring: toon('#f3f3ef'),
      net: new THREE.MeshBasicMaterial({ color:'#1b1e24', transparent:true, opacity:.55,
        side:THREE.DoubleSide, depthWrite:false })
    },
    outline: LINE,
    campusLine: new THREE.LineBasicMaterial({ color:'#2a2f3d', transparent:true, opacity:.3 }),
  }
}
