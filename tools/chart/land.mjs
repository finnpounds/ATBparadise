import fs from 'fs';
// Writes one island's land for tools/chart/chart.py: heights and what is wet, 5 m apart, with the shore the game grows past the map's edge (farland.js).
//   MAP=paradise node tools/chart/land.mjs OUT_DIR
//   MAP=paradise node tools/chart/land.mjs --print      only the island's print, a coarse sketch of it that check.mjs holds against the one the picture was drawn from (prints.json)
const OUT=process.argv[2], R=new URL('../../src/', import.meta.url);
const world=await import(new URL('world.js',R)), V=await import(new URL('venues.js',R));
// What main.js lays later that shows from this high: High Flange's plateau lakes, and the roads that are no PATHS of the map's.
const {layPlateaus}=await import(new URL('plateaus.js',R)),{layTopRoads,topWays}=await import(new URL('toproads.js',R)),{layHobbyTowns,hobbyWays}=await import(new URL('hobbyTowns.js',R));
layPlateaus(world);layTopRoads(world);layHobbyTowns(world);
const LINES=[...world.PATHS,...topWays(),...hobbyWays()];
const id=process.env.MAP,H=world.HALF,S=5,EXT=500;
const wet=(x,z)=>{const s=world.surfaceAt(x,z);return s==='water'||s==='ice'};
// The print: a letter for every 100 m square, W mostly water, else a to z by height, 12 m a letter, a capital where a road or trail runs through.
const print=()=>{const C=100,m=Math.ceil(2*world.HALF/C),ways=new Set();
 for(const p of LINES){const v=p.pts.flat();for(let i=0;i<v.length;i+=2)ways.add(Math.floor((v[i+1]+world.HALF)/C)*m+Math.floor((v[i]+world.HALF)/C))}
 let out='';for(let j=0;j<m;j++)for(let i=0;i<m;i++){let y=0,w=0;for(let a=0;a<25;a++){const x=(i+(a%5+.5)/5)*C-world.HALF,z=(j+(Math.floor(a/5)+.5)/5)*C-world.HALF;y+=world.height(x,z,false)/25;w+=wet(x,z)}
  const l=String.fromCharCode(97+Math.max(0,Math.min(21,Math.floor(y/12))));out+=w>12?'W':ways.has(j*m+i)?l.toUpperCase():l}
 return out};
if(OUT==='--print'){process.stdout.write(print());process.exit(0)}
const area=p=>{let a=0;for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length;a+=p[i]*p[j+1]-p[j]*p[i+1]}return Math.abs(a/2)};
let sea=null,low=1e9;const edge={n:0,s:0,e:0,w:0},cnt=2*H/20;
for(let t=-H+5;t<H;t+=20)for(const [k,x,z] of [['n',t,5-H],['s',t,H-5],['w',5-H,t],['e',H-5,t]]){if(wet(x,z))edge[k]++;else low=Math.min(low,world.height(x,z,false))}
for(const k in edge)edge[k]=+(edge[k]/cnt).toFixed(2);
for(const w of world.WATERS)if(area(w.p)>4e5&&w.p.some(v=>Math.abs(v)>H-20))sea=Math.min(sea??1e9,w.y);
sea??=low-2;
const hash=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)},ramp=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
const fold=v=>v>H?2*H-v-1:v<-H?-2*H-v+1:Math.max(1-H,Math.min(H-1,v));
// Water at the sea's own level is the sea, though a causeway shuts it in (The Big Ring's west coast).
const atSea=(x,z)=>{const w=world.WATERS[world.waterAt(x,z)];return !!w&&Math.abs(w.y-sea)<.3};
const n=Math.round(2*(H+EXT)/S),h=new Float32Array(n*n),k=new Uint8Array(n*n);
const blob=(x,z)=>{const u=x/300,v=z/300,i=Math.floor(u),j=Math.floor(v),f=ramp(u-i),g=ramp(v-j);return (hash(i,j)*(1-f)+hash(i+1,j)*f)*(1-g)+(hash(i,j+1)*(1-f)+hash(i+1,j+1)*f)*g};
for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=-H-EXT+(i+.5)*S,z=-H-EXT+(j+.5)*S,mx=fold(x),mz=fold(z),out=Math.max(0,Math.abs(x)-H,Math.abs(z)-H);
 let y=world.height(mx,mz,false),w=wet(mx,mz);
 const px=Math.max(0,x-H),nx=Math.max(0,-H-x),pz=Math.max(0,z-H),nz=Math.max(0,-H-z);
 const o=out?Math.hypot(px+nx,pz+nz):0;
 if(out){const shut=(px&&edge.e>.5)||(nx&&edge.w>.5)||(pz&&edge.s>.5)||(nz&&edge.n>.5)||(id==='fourwinds'&&px&&Math.abs(z-440)<150+o);
  const al=Math.min(1,px||nx?(pz||nz?1:Math.abs(z)/H):Math.abs(x)/H),big=blob(x*.55+700,z*.55+300);
  const shore=22+(1-al**2.4)*(70+430*big)+45*blob(x*2.7+99,z*2.7)+22*blob(x*6,z*6+50),q=ramp(o/shore/1.35);
  y=y*(1-q)+(sea-25)*q;if(o>shore||shut){w=true}}
 h[j*n+i]=y;const c=world.CITY&&!out&&world.CITY.edge(x,z)>0;
 k[j*n+i]=w?(!out&&atSea(mx,mz)?5:1):out?2:c?4:world.openAt(x,z)?3:0}
fs.writeFileSync(`${OUT}/${id}.h`,Buffer.from(h.buffer));fs.writeFileSync(`${OUT}/${id}.k`,Buffer.from(k));
const xz=o=>o&&({n:o.name??o.n,x:Math.round(o.x),z:Math.round(o.z)});
const L=l=>(l??[]).map(xz);
fs.writeFileSync(`${OUT}/${id}.json`,JSON.stringify({id,print:print(),H,EXT,S,n,sea,edge,station:xz(V.STATION),heli:xz(world.HELIPAD),halts:L(world.LOOP),far:L(world.FAR),summits:L(world.SUMMITS),sights:L(world.SIGHTS),views:[],
 lifts:world.LIFTS.map(l=>({n:l.name,from:l.from,to:l.to})),ferries:world.FERRIES,harbour:world.HARBOUR?Object.keys(world.HARBOUR):null,spawn:world.SPAWN,store:xz(world.WORKSHOPS[0]),gliders:L(world.GLIDERS),
 hx:world.HARBOUR,quays:world.QUAYS,rail:world.VIADUCT?.length,
 waters:world.WATERS.filter(w=>area(w.p)>3000).map(w=>({n:w.name,a:Math.round(area(w.p)),x:Math.round(w.p.filter((_,i)=>!(i%2)).reduce((a,b)=>a+b)/(w.p.length/2)),z:Math.round(w.p.filter((_,i)=>i%2).reduce((a,b)=>a+b)/(w.p.length/2))})),
 paths:LINES.map(p=>({n:p.name,k:p.surface,w:p.half,p:p.pts.map(v=>Array.isArray(v)?v.map(Math.round):Math.round(v))})),b:world.BUILDINGS.map(b=>[Math.round(b.x),Math.round(b.z),b.w,b.d,b.n])}));
process.exit(0)
