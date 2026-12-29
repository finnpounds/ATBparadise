// Rides every named trail that drops, downhill, as somebody in a hurry (Finn, 2026-12-29: "cooking down a trail"): brakes for bends only. Prints how often it left the ground
// where nothing was built and off what was, and where it got stuck, by kind of trail and for the worst. MAP=fourwinds node tools/descents.mjs [out.json]; TOP=11.5 is its top speed, m/s.
import fs from 'node:fs';
import { wholeLand } from './wholeland.mjs';
import * as P from '../src/physics.js';
process.env.MAP ??= 'fourwinds';
const { world: w } = await wholeLand();
const DT=1/60,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),out=[];
const TOP=+(process.env.TOP??11.5);
for(const p of w.PATHS){if(!p.name||p.street||p.flow||p.bridge||p.link)continue;let L=[];for(let i=2;i<p.pts.length;i+=2){const [a,b,c,d]=p.pts.slice(i-2,i+2),l=Math.hypot(c-a,d-b),m=Math.max(1,Math.round(l));for(let q=0;q<m;q++)L.push([a+(c-a)*q/m,b+(d-b)*q/m])}
 if(L.length<80)continue;let h0=w.height(...L[0]),h1=w.height(...L.at(-1));if(h0<h1){L.reverse();[h0,h1]=[h1,h0]}if((h0-h1)/L.length<.03||h0-h1<8)continue;
 const n=L.length,R=new Float32Array(n).fill(99);for(let i=6;i<n-6;i++){const a=L[i-6],b=L[i],c=L[i+6],t=Math.abs(wrap(Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1])));R[i]=6/Math.max(.02,t)}
 const vmax=Float32Array.from(R,r=>Math.min(TOP,Math.sqrt(7*r)));for(let i=n-2;i>=0;i--)vmax[i]=Math.min(vmax[i],Math.sqrt(vmax[i+1]**2+2*3.5));
 const r={n:p.name,surf:p.surface,g:!!p.groomed,len:n,drop:h0-h1,fl:[],off:0,stuck:[],t:0,hits:0,shake:0};
 const start=(k)=>{const h=Math.atan2(L[Math.min(n-1,k+3)][0]-L[k][0],L[Math.min(n-1,k+3)][1]-L[k][1]),b=P.createBike(...L[k],h,w);b.vx=Math.sin(h)*5;b.vz=Math.cos(h)*5;return b};
 let at=0,b=start(0),t=0,last=0,lt=0,air=null,pv=0;
 while(at<n-5&&t<n){let near=1e9,k=at;for(let i=at;i<Math.min(n,at+12);i++){const d=Math.hypot(L[i][0]-b.x,L[i][1]-b.z);if(d<near){near=d;k=i}}at=k;
  if(at>last){last=at;lt=t}if(near>2.5)r.off+=DT;
  if(near>10||b.crash||t-lt>6){r.stuck.push([at,b.x|0,b.z|0,b.crash??(near>10?'off':'stuck')]);at=Math.min(n-6,at+12);b=start(at);last=at;lt=t;air=null;if(r.stuck.length>25)break;continue}
  const v=Math.hypot(b.vx,b.vz),la=Math.max(3,Math.round(v*.7)),to=L[Math.min(n-1,at+la)],err=wrap(Math.atan2(to[0]-b.x,to[1]-b.z)-b.heading);
  P.stepBike(b,{pedal:v<vmax[at]-.5?1:0,brake:v>vmax[at]+.5?.6:0,steer:Math.max(-1,Math.min(1,-err*2.2))},DT,w);t+=DT;
  if(!b.grounded){air??={at,x:b.x,z:b.z,t:0,v,hi:0};air.t+=DT;air.hi=Math.max(air.hi,b.y-w.height(b.x,b.z))}else if(air){if(air.t>.12){let j=null,jd=1e9;for(const q of w.JUMPS){const d=Math.hypot(q[0]-air.x,q[1]-air.z);if(d<q[3]/2+2.5&&d<jd){jd=d;j=q}}r.fl.push({at:air.at,to:at,x:air.x|0,z:air.z|0,t:+air.t.toFixed(2),v:+air.v.toFixed(1),hi:+air.hi.toFixed(2),j:j?.[5]??0})}air=null}}
 r.t=t;out.push(r)}
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(out));
const sum=(f)=>out.reduce((a,r)=>a+f(r),0),km=sum(r=>r.len)/1609;
const cls={'plain dirt':r=>r.surf=='dirt'&&!r.g,'park':r=>r.g,'gravel':r=>r.surf=='gravel','rock':r=>r.surf=='rock','road':r=>r.surf=='road'};
for(const c in cls){const l=out.filter(cls[c]);if(!l.length)continue;const s=f=>l.reduce((a,r)=>a+f(r),0),mi=s(r=>r.len)/1609;
 console.log(c.padEnd(11),l.length,mi.toFixed(1)+'mi','flights/mi not built',(s(r=>r.fl.filter(f=>!f.j).length)/mi).toFixed(1),'>0.3s',(s(r=>r.fl.filter(f=>!f.j&&f.t>.3).length)/mi).toFixed(1),'built/mi',(s(r=>r.fl.filter(f=>f.j).length)/mi).toFixed(1),'air share',(100*s(r=>r.fl.reduce((a,f)=>a+f.t,0))/s(r=>r.t)).toFixed(1)+'%','stuck/mi',(s(r=>r.stuck.length)/mi).toFixed(1),'off',(100*s(r=>r.off)/s(r=>r.t)).toFixed(1)+'%','avg mph',(mi*3600/s(r=>r.t)).toFixed(1))}
for(const r of out.sort((a,b)=>b.fl.length+b.stuck.length*2-a.fl.length-a.stuck.length*2).slice(0,30)){let chain=0;for(let i=1;i<r.fl.length;i++)if(r.fl[i].at-r.fl[i-1].to<10)chain++;console.log(r.n,r.surf+(r.g?'*':''),r.len+'m',r.drop.toFixed(0)+' drop','flights',r.fl.length,'not built',r.fl.filter(f=>!f.j).length,'chained<10m',chain,'maxair',Math.max(0,...r.fl.map(f=>f.t)),'stuck',r.stuck.map(s=>s[1]+','+s[2]+s[3]).slice(0,6).join(' '))}
process.exit()
