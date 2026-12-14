export const GZ=12, LOW=1.3;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), s=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};

export const WEST={x0:-460,y0:-200,x1:-60,y1:262};

export function dz(x,y){
  if(x>=WEST.x1||x<=WEST.x0||y<=WEST.y0||y>=WEST.y1)return 0;
  const yard=s((-104-x)/12)*s((y-42)/12)*s((250-y)/8), slope=s((-70-x)/110);
  return -(GZ-LOW)*Math.max(yard,slope)*s((x-WEST.x0)/130)*s((y-WEST.y0)/140)*s((WEST.y1-y)/26);
}
export const groundAt=(x,y)=>GZ+dz(x,y);
