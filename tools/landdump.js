// For tools/landings.mjs: what the finished game has standing near every lift landing, and the ground there. Paste it in the console of a game that has loaded; it returns the JSON to save.
(async()=>{const W=await import('/src/world.js');window.W=W;
const A=[];for(const l of W.LIFTS){if(W.liftKind(l)==='cable')continue;for(const s of l.stops??[])A.push([s.x,s.z,l.name,s.at])}
const near=(x,z)=>A.some(a=>Math.abs(a[0]-x)<62&&Math.abs(a[1]-z)<62);
const mods=[...new Set(performance.getEntriesByType('resource').map(e=>e.name.split('?')[0]).filter(n=>/\/src\/.*\.js$/.test(n)))];
const objs=[],lines=[];const num=Number.isFinite;
for(const u of mods){const f=u.split('/src/')[1];if(/^(maps|trees)/.test(f))continue;let m;try{m=await import(new URL(u).pathname)}catch{continue}
 for(const k of Object.keys(m)){let v;try{v=m[k]}catch{continue}if(!v||typeof v!=='object'||/^(TREES|BUSHES|PLANTS|TUFTS|FLORA)$/.test(k))continue;const seen=new Set();let n=0;
  const go=(o,d,p)=>{if(!o||typeof o!=='object'||d>5||seen.has(o)||n++>60000||o.isObject3D||o.nodeType||ArrayBuffer.isView(o)&&d>0&&0)return;seen.add(o);
   if(Array.isArray(o)||ArrayBuffer.isView(o)){
    if(o.length>=2&&num(o[0])&&num(o[1])){ if(o.length<=12){if(near(o[0],o[1]))objs.push([p,o[0],o[1],o[2]??null,null])}
      if(o.length>=4&&o.length%2===0&&num(o[2])){let hit=0;for(let i=0;i+1<o.length;i+=2)if(near(o[i],o[i+1]))hit++;if(hit>1)lines.push([p,Array.from(o)])} return}
    for(const q of o)go(q,d+1,p+'[]');return}
   if(num(o.x)&&num(o.z)&&near(o.x,o.z))objs.push([p,o.x,o.z,o.r??o.w??o.hw??null,o.y??null,o.n??o.name??o.k??'',o.d??o.hd??null]);
   if(o instanceof Map){for(const q of o.values())go(q,d+1,p+'()');return}
   for(const q of Object.keys(o)){let t;try{t=o[q]}catch{continue}go(t,d+1,p+'.'+(/^\d+$/.test(q)||Object.keys(o).length>40?'#':q))}};
  go(v,0,f+':'+k)}}
W.feetAt(null);
const grids=A.map(([x,z,n,at])=>{const x0=Math.round(x)-60,z0=Math.round(z)-60,h=[],d=[],s=[];for(let j=0;j<=120;j++)for(let i=0;i<=120;i++){const X=x0+i,Z=z0+j;h.push(Math.round(W.height(X,Z,false)*100)/100);d.push(Math.round(W.height(X,Z)*100)/100);s.push(W.surfaceAt(X,Z))}return{n,at,x0,z0,h,d,s}});
const lifts=W.LIFTS.filter(l=>W.liftKind(l)!=='cable').map(l=>({n:l.name,kind:W.liftKind(l),look:l.look,from:l.from,to:l.to,ux:l.ux,uz:l.uz,len:l.len,pad:W.lookOf(l)?.pad,stops:(l.stops??[]).map(s=>({at:s.at,x:s.x,z:s.z,y:s.y,t:s.t,off:s.off,hut:s.hut})),towers:l.towers,boards:(l.boards??[]).map(b=>({x:b.x,z:b.z,up:b.up})),}));
const paths=W.PATHS.map(p=>({n:p.name,s:p.surface,half:p.half,b:!!p.bridge,pts:Array.from(p.pts)})).filter(p=>{for(let i=0;i<p.pts.length;i+=2)if(near(p.pts[i],p.pts[i+1]))return true});
const trees=(W.TREES??[]).map(t=>Array.isArray(t)?t:[t.x,t.z]).filter(t=>near(t[0],t[1])).map(t=>[...t].slice(0,5));
return JSON.stringify({map:(await import('/src/maps.js')).MAP_ID,objs,lines,grids,lifts,paths,trees})})()
