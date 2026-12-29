#!/usr/bin/env python3
# Writes src/toproadspots.js: the roads round Topmount on High Flange (src/toproads.js lays them; docs/high-flange.md).
#   python3 tools/toproads.py Downtube        needs numpy and scipy, and tools/cache/highflange-land.json (about 10 s)
# Only the roads named there are written anew: the others stay as they are in src/toproadspots.js to the letter, for trails laid since move the land under them a little. (No name: every one.)
# Each road below is a line through a few points, seen from above. How high it runs at each step is worked out (a linear
# program): as near the land as it can be, level with the road it leaves and the road it joins, no steeper than `gmax` going
# down, no quicker to change grade than `bend`, and high enough over whatever it crosses. `gmax` is for the straights: in a
# corner it is `gbend` (10% if none is given), and that from 80 ft before it (`before`, in metres), so there is room to slow down.
#   join   [(road, 'a' | 'b')]: at its start or its end it runs out on that road's own ground
#   over   [(x, z, within, up)]: at least that far over the land there (a trail, water)
#   above  [(road, within, up, from, to)]: that far over that road, between those metres along
#   plane  it leaves the other road in a bend: with that road's lean as well as its height
#   high   on the ground it may be this far over the land (else 2.2) before it is a deck, with no rails and no line down the middle (dash: rails, and a broken line)
#   cap    [(x, z, within, y)]: no higher than that there; selfover: how far apart its own turns are, one over the other
# A road can instead be written corner by corner: `notes`, `start`, `end`, `through` (roadnotes.py says how); then its height comes from its notes, not from the land (`land`: the line from the notes, the height worked out over the land all the same).
# The land (all metres) comes from the running game, ?test&map=highflange, with this in the console, its answer saved as that file:
#   (() => { const w = __world, o = {}; w.setRoads(null); w.feetAt(null);
#     for (const p of w.PATHS) if (['Long Spoke Road', 'Station Road'].includes(p.name)) { const P = []; for (let i = 0; i + 3 < p.pts.length; i += 2) {
#       const [ax, az, bx, bz] = p.pts.slice(i, i + 4), n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2); for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; P.push([x, z, w.height(x, z, false)]); } } o[p.name] = { P }; }
#     const g = []; for (let z = -860; z <= 60; z += 2) for (let x = -500; x <= 760; x += 2) g.push(+w.height(x, z, false).toFixed(2)); return JSON.stringify({ o, g, w: 631 }); })()
import json, math, os, re, sys
import numpy as np
from scipy.optimize import linprog
import scipy.sparse as sp
import roadnotes as notes
HERE=os.path.dirname(os.path.abspath(__file__))
d=json.load(open(HERE+'/cache/highflange-land.json'));W=d.get('w',521);G=np.array(d['g']).reshape(-1,W)
def H(x,z):
    u=(np.asarray(x)+500)/2;v=(np.asarray(z)+860)/2;i=np.floor(u).astype(int);j=np.floor(v).astype(int);a=u-i;b=v-j
    return (G[j,i]*(1-a)+G[j,i+1]*a)*(1-b)+(G[j+1,i]*(1-a)+G[j+1,i+1]*a)*b
OLD={k:np.array(v['P']) for k,v in d['o'].items()}
def curve(c,step=2.5):
    P=[np.array(q[:2],float) for q in c];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];f=[]
    for i in range(1,len(P)-2):
        a,b,c_,e=P[i-1:i+3];T=lambda p,q:max(np.hypot(*(p-q))**.5,1e-3);t0=0;t1=T(a,b);t2=t1+T(b,c_);t3=t2+T(c_,e)
        t=np.linspace(t1,t2,60,endpoint=False)[:,None];L=lambda p,q,ta,tb:(p*(tb-t)+q*(t-ta))/(tb-ta)
        A1,A2,A3=L(a,b,t0,t1),L(b,c_,t1,t2),L(c_,e,t2,t3);f.append(L(L(A1,A2,t0,t2),L(A2,A3,t1,t3),t1,t2))
    f=np.vstack(f+[P[-2][None]]);s=np.r_[0,np.cumsum(np.hypot(*np.diff(f,axis=0).T))];N=int(round(s[-1]/step));S=np.linspace(0,s[-1],N+1)
    xy=np.c_[np.interp(S,s,f[:,0]),np.interp(S,s,f[:,1])]
    for _ in range(6): xy[1:-1]=(xy[:-2]+2*xy[1:-1]+xy[2:])/4       # rounds a kink out
    S=np.r_[0,np.cumsum(np.hypot(*np.diff(xy,axis=0).T))];return xy,S
def curv(xy,S,k=4):
    n=len(xy);K=np.zeros(n)
    for i in range(1,n-1):
        a=xy[max(0,i-k)];b=xy[min(n-1,i+k)];p=xy[i];h0=np.arctan2(*(p-a));h1=np.arctan2(*(b-p));dd=(h1-h0+np.pi)%(2*np.pi)-np.pi;K[i]=dd/((S[min(n-1,i+k)]-S[max(0,i-k)])/2)
    return K
def ease(K,most,bend,h,before):
    # As steep as `most` where it is straight, `bend` in a corner of 60 ft and less, and that already `before` metres short of it: room to slow down.
    R=1/np.maximum(np.abs(K),1e-4);g=bend+(most-bend)*np.clip((R-20)/45,0,1);n=len(g);k=max(1,round(before/h));return np.array([g[i:i+k+1].min() for i in range(n-1)])*h
def lean(R):
    S=np.array(R['S']);K=np.array(R['K']);l=np.clip(K*3.2,-.12,.12);n=len(l);pin=set(R['pin'])-set(R['tilt'])
    w=np.array([min([1.]+[abs(i-p)/6 for p in pin]) for i in range(n)]);l=l*w
    for _ in range(8):l[1:-1]=(l[:-2]+2*l[1:-1]+l[2:])/4
    if R['tilt']:       # with the road it leaves, then over to its own in 12 m
        k=max(R['tilt']);T=np.array([R['tilt'].get(i,R['tilt'][k]) for i in range(n)]);t=np.clip((np.arange(n)-k)*(S[1]-S[0])/12,0,1);t=t*t*(3-2*t);l=T*(1-t)+l*t
    return l
def plane(R,xy):
    # Another road's top carried on sideways under each point: how high it is there and how it falls across this one, so one that leaves it in a bend leaves with no step.
    P=np.array(R['P']);L=lean(R)
    def top(q):
        a=P[:-1,:2];v=P[1:,:2]-a;l2=(v**2).sum(1);t=np.clip(((q-a)*v).sum(1)/l2,0,1);e=q-a-v*t[:,None];k=np.hypot(*e.T).argmin();m=np.sqrt(l2[k])
        return P[k,2]+(P[k+1,2]-P[k,2])*t[k]+(L[k]+(L[k+1]-L[k])*t[k])*(-e[k,0]*v[k,1]+e[k,1]*v[k,0])/m
    t=np.gradient(xy,axis=0);t/=np.hypot(*t.T)[:,None];r=np.c_[-t[:,1],t[:,0]]*2.5
    return np.array([top(p) for p in xy]),np.array([(top(p+o)-top(p-o))/5 for p,o in zip(xy,r)])
def spoken(r,done):
    # A road from its notes: the line fitted to its two ends, its grades as asked for, all by the same share steeper or gentler until it comes out on the road it joins.
    a,b=r['start'],r['end'];q=notes.line((a[0],a[1],np.radians(a[2])),r['notes'],(b[0],b[1],np.radians(b[2])),r.get('through',()),r.get('stiff',1.));xy,S,K=q['xz'],q['S'],q['K'];n=len(xy);pin={};tilt={}
    for nm,which in r.get('join',[]):
        P=OLD[nm] if nm in OLD else np.array(done[nm]['P']);D=np.hypot(xy[:,0,None]-P[None,:,0],xy[:,1,None]-P[None,:,1]);k=D.argmin(1);dd=D.min(1);y=P[k,2];lp=None
        if nm in done: y,lp=plane(done[nm],xy)
        for i in (range(n) if which=='a' else range(n-1,-1,-1)):
            if dd[i]>8.8 or min(S[i],S[-1]-S[i])>r.get('run',45): break
            pin[i]=y[i]
            if lp is not None: tilt[i]=lp[i]
    for i,y in r.get('pin',{}).items(): pin[i%n]=y
    top=max([i for i in pin if i<n/2],default=0);foot=min([i for i in pin if i>=n/2],default=n-1);y,share=notes.rise(q['g'][top:foot+1],S[top:foot+1],pin[top],pin[foot]);Y=np.array([pin.get(i,0.) for i in range(n)]);Y[top:foot+1]=y
    for _ in range(12): Y[1:-1]=np.where([i in pin and 0<i<n-1 and i not in (top,foot) for i in range(1,n-1)],Y[1:-1],(Y[:-2]+2*Y[1:-1]+Y[2:])/4)
    land=H(xy[:,0],xy[:,1]);df=Y-land;g=-np.diff(Y)/np.diff(S)*100
    print(f"== {r['n']}: {S[-1]*3.281:.0f} ft, {Y[0]:.1f}->{Y[-1]:.1f}, avg {(Y[0]-Y[-1])/S[-1]*100:.1f}% max {g.max():.1f}% min {g.min():.1f}% (as asked x{share:.2f}), tightest {1/np.abs(K).max()*3.281:.0f} ft, misses its end by {q['miss']:.2f}, stretched {q['stretch']:.2f}")
    print('   over the land:',' '.join(f'{int(S[i])}:{df[i]:.0f}' for i in range(0,n,10)))
    return dict(n=r['n'],c=r['c'],P=np.c_[xy,Y].tolist(),S=S.tolist(),K=K.tolist(),land=land.tolist(),pin=sorted(pin),tilt={i:v for i,v in tilt.items() if i<n/2})
def solve(r,done):
    if 'notes' in r and not r.get('land'): return spoken(r,done)
    if 'notes' in r: a,b=r['start'],r['end'];q=notes.line((a[0],a[1],np.radians(a[2])),r['notes'],(b[0],b[1],np.radians(b[2])),r.get('through',()),r.get('stiff',1.),2.5);xy,S=q['xz'],q['S'];print(f"   its notes miss by {q['miss']:.2f}, stretched {q['stretch']:.2f}")
    else: xy,S=curve(r['pts'])
    n=len(xy);h=S[-1]/(n-1);land=H(xy[:,0],xy[:,1]);lo=np.full(n,-1e3);pin={};tilt={}
    side=np.array([min(H(*(xy[i]+o)) for o in [(0,0)]) for i in range(n)])
    def near(P):
        D=np.hypot(xy[:,0,None]-P[None,:,0],xy[:,1,None]-P[None,:,1]);k=D.argmin(1);return D.min(1),P[k,2]
    for nm,which in r.get('join',[]):
        P=OLD[nm] if nm in OLD else np.array(done[nm]['P']);dd,y=near(P);rng=range(n) if which=='a' else range(n-1,-1,-1)
        if r.get('plane') and nm in done: y,lp=plane(done[nm],xy)
        for i in rng:
            if dd[i]>8.8 or r.get('on') and min(S[i],S[-1]-S[i])>7: break
            pin[i]=y[i]
            if r.get('plane') and nm in done: tilt[i]=lp[i]
    ks=sorted(pin)
    if ks:
        runs=np.split(np.array(ks),np.where(np.diff(ks)>1)[0]+1)
        for q in runs:
            if len(q)>4 and not r.get('plane'): f=np.polyfit(q,[pin[k] for k in q],2);pin.update({int(k):float(np.polyval(f,k)) for k in q})
    for i,y in r.get('pin',{}).items(): pin[i%n]=y
    for x,z,rad,up in r.get('over',[]):
        q=np.hypot(xy[:,0]-x,xy[:,1]-z)<rad;lo[q]=np.maximum(lo[q],land[q]+up)
    for nm,rad,up,s0,s1 in r.get('above',[]):
        P=OLD[nm] if nm in OLD else np.array(done[nm]['P']);dd,y=near(P);q=(dd<rad)&(S>s0)&(S<s1);lo[q]=np.maximum(lo[q],y[q]+up)
    for x,z,rad,y in r.get('floor',[]):
        q=np.hypot(xy[:,0]-x,xy[:,1]-z)<rad;lo[q]=np.maximum(lo[q],y)
    lo=np.maximum(lo,land-r.get('cut',2.5))
    for i in pin: lo[i]=min(lo[i],pin[i]-.01)
    hi=np.full(n,1e3)
    if r.get('on'): hi=np.maximum(land+1.7,lo+.1)      # on the ground all the way
    for x,z,rad,y in r.get('cap',[]):
        q=np.hypot(xy[:,0]-x,xy[:,1]-z)<rad;hi[q]=y;lo[q]=np.minimum(lo[q],y-3)
    # variables y, e+, e-  ; slack on lo
    I=sp.identity(n,format='csr');Z=sp.csr_matrix((n,n));c=np.r_[np.zeros(n),np.full(n,1.),np.full(n,2.),np.full(n,60.)]
    Aeq=[sp.hstack([I,-I,I,Z])];beq=[land]
    if pin:
        ks=sorted(pin);Aeq.append(sp.csr_matrix((np.ones(len(ks)),(range(len(ks)),ks)),shape=(len(ks),4*n)));beq.append([pin[k] for k in ks])
    D=sp.diags([1,-1],[0,1],shape=(n-1,n),dtype=float);gm=ease(curv(xy,S),r['gmax'],r.get('gbend',.10),h,r.get('before',25));gn=np.full(n-1,-r.get('gmin',.02)*h);near_=[k for k in range(n-1) if any(abs(k-j)<9 for j in (min(pin,default=0),)+tuple(pin))];gn[near_]=.03*h
    out=[k for k in range(n//2,n-1) if any(abs(k-j)<9 for j in pin)];gm[out]=np.minimum(gm[out],.14*h)     # easing off before it runs in with another road
    for k in range(n-1):
        if k in pin and k+1 in pin: gm[k]=max(gm[k],pin[k]-pin[k+1]+1e-6);gn[k]=max(gn[k],-(pin[k]-pin[k+1])+1e-6)
    C=sp.diags([1,-2,1],[0,1,2],shape=(n-2,n),dtype=float);cv=np.full(n-2,r.get('bend',.0045)*h*h)
    for k in range(n-2):
        if all(j in pin for j in (k,k+1,k+2)): cv[k]=max(cv[k],abs(pin[k]-2*pin[k+1]+pin[k+2])+1e-6)
        elif any(j in pin for j in (k,k+1,k+2)): cv[k]*=4
    pr=[];pc=[];
    A_=[D,-D,C,-C];b_=[gm,gn,cv,cv];w_=[4000,400,4000,4000]
    if r.get('selfover'):
        rows=[(i,j) for i in range(n) for j in range(i+24,n) if np.hypot(*(xy[i]-xy[j]))<9]
        if rows:A_.append(sp.csr_matrix((np.r_[-np.ones(len(rows)),np.ones(len(rows))],(list(range(len(rows)))*2,[a for a,b in rows]+[b for a,b in rows])),shape=(len(rows),n)));b_.append(np.full(len(rows),-r['selfover']));w_.append(60)
    M=sp.vstack(A_);m=M.shape[0];cc=np.r_[c,np.concatenate([np.full(a.shape[0],w) for a,w in zip(A_,w_)])]
    top=sp.hstack([M,sp.csr_matrix((m,3*n)),-sp.identity(m)]);low=sp.hstack([-I,Z,Z,-I,sp.csr_matrix((n,m))])
    Ae=sp.vstack(Aeq);Ae=sp.hstack([Ae,sp.csr_matrix((Ae.shape[0],m))])
    R=linprog(cc,A_ub=sp.vstack([top,low]),b_ub=np.r_[np.concatenate(b_),-lo],A_eq=Ae,b_eq=np.concatenate(beq),bounds=[(None,v) for v in hi]+[(0,None)]*(3*n+m),method='highs')
    if R.status: print(r['n'],R.message);return None
    bad=R.x[4*n:];o=0
    for a,b,nm in zip(A_,b_,('steep','up','bend','bend','self')):
        q=bad[o:o+len(b)];o+=len(b);w=np.where(q>1e-3)[0]
        if len(w):print('   !',r['n'],nm,'over at s',sorted(set(int(S[min(k,n-1)]) for k in w))[:12] if nm!='self' else [rows[k] for k in w][:3],'by',round(q.max(),3))
    y=R.x[:n];sl=R.x[3*n:4*n];K=curv(xy,S);g=-np.diff(y)/h;df=y-land
    G5=[-(y[min(n-1,i+4)]-y[i])/((min(n-1,i+4)-i)*h)*100 for i in range(0,n-1,4)];print('   ',' '.join(f'{v:.0f}' for v in G5))
    print(f"== {r['n']}: {S[-1]:.0f} m, {y[0]:.1f}->{y[-1]:.1f}, avg {100*(y[0]-y[-1])/S[-1]:.1f}% max {100*g.max():.1f}% min {100*g.min():.1f}%, minR {1/abs(K).max():.0f}, deck {100*(df>2.2).mean():.0f}%, highest {df.max():.1f} deepest {df.min():.1f}, short of clearance {sl.max():.1f}, pinned {len(pin)}")
    print('   over the land:',' '.join(f'{int(S[i])}:{df[i]:.0f}' for i in range(0,n,4)))
    return dict(n=r['n'],c=r['c'],P=np.c_[xy,y].tolist(),S=S.tolist(),K=K.tolist(),land=land.tolist(),pin=sorted(pin),tilt=tilt)
LS='Long Spoke Road'
# Long Spoke Road's own long straights, bent: between the road's points `a` and `b` (3 m apart, as src/highflange.js has them) it swings off its old line by each of `by` in turn, metres to the
# right of the way down (less than 0: left), in even swings. toproads.js puts the road's points there.
_t=open(HERE+'/../src/highflange.js').read();_p=[q for q in json.loads(_t[_t.index('export default')+14:].strip().rstrip(';'))['paths'] if q.get('n')==LS][0]['p'];LP=np.array(_p,float).reshape(-1,2)
def bent(k,a,b,by):
    q=LP[a:b+1];s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];S=np.arange(0,s[-1]+.5);t=np.gradient(np.c_[np.interp(S,s,q[:,0]),np.interp(S,s,q[:,1])],axis=0);t/=np.hypot(*t.T)[:,None]
    u=np.clip((S-10)/(S[-1]-20),0,.9999)*len(by);o=np.array(by,float)[u.astype(int)]*np.sin(np.pi*(u%1));g=np.exp(-.5*(np.arange(-21,22)/7)**2);o=np.convolve(np.pad(o,21),g/g.sum(),'valid')*np.clip(np.minimum(S,S[-1]-S)/12,0,1)**2
    x=np.interp(S,s,q[:,0])-t[:,1]*o;z=np.interp(S,s,q[:,1])+t[:,0]*o
    return dict(n=LS+' '+str(k),on=(a,b),half=3.8,c='blue',gmax=.13,gbend=.12,cut=2.2,join=[(LS,'a'),(LS,'b')],pts=[(x[i],z[i]) for i in list(range(0,len(S)-4,8))+[len(S)-1]])
BENDS=[bent(1,110,156,[-9,8]),bent(2,164,226,[-10,7,-9]),bent(3,290,338,[-9,10]),bent(4,532,566,[-6,5])]
# Fishmouth Road, after Tuna Canyon above Malibu (docs/high-flange.md): down the sea cliff, where the line follows the height it should be at. fall: [metres east, how high the road is there], swing: [metres east, metres it
# stands out from the cliff toward the sea there], both smoothed between.
def cliff(fall,swing,step=6):
    fx,fy=np.array(fall,float).T;sx,sy=np.array(swing,float).T;out=[]
    from scipy.interpolate import PchipInterpolator as Pc
    F=Pc(fx,fy);O=Pc(sx,sy);zs=np.arange(-835,-700,.5)
    for x in np.arange(fx[0],fx[-1]+.1,step):
        h=H(np.full(len(zs),x),zs);k=np.argmax(h>=F(x)*1.5);out.append([x,zs[k]])
    z=np.array(out)[:,1];z=np.convolve(np.pad(z,3,'edge'),np.ones(7)/7,'valid');return [(o[0],q-float(O(o[0]))) for o,q in zip(out,z)]
ROUTES=[
 dict(n='Non-Drive Side',c='red',gmax=.18,before=45,join=[(LS,'a'),(LS,'b')],pts=[(52,-586.5),(34,-585),(18,-589),(2,-590.3),(-22,-588.5),(-44,-593),(-68,-608),(-98,-620),(-134,-622),(-172,-615),(-203,-594),(-222,-565),(-244,-541),(-273,-526),(-299,-504),(-317,-476),(-338,-450),(-344,-421),(-327,-390),(-294,-363),(-262,-358),(-232,-366),(-208,-365),(-187,-352.5),(-171,-333),(-150,-319),(-125,-313.5),(-104,-303)],
  over=[(-205,-586,14,3.6),(-179,-341,10,5),(-216,-349,12,7)]),
 dict(n='Drive Side',c='magenta',gmax=.18,join=[(LS,'a')],pin={-1:99.6},pts=[(96,-587),(125,-592),(149,-602),(167,-620),(192,-633),(228,-636),(264,-622),(298,-598),(318,-568),(320.5,-538),(319,-508),(328,-482)]),
 dict(n='Quarter Turn',c='orange',gmax=.195,bend=.007,join=[(LS,'a'),('Drive Side','b')],pts=[(176,-569),(199,-567),(223,-572),(246,-566),(265,-551),(285,-541),(303,-526),(314,-506),(328,-482)]),
 dict(n='The Threads',c='red',high=2.6,dash=1,land=1,gmax=.38,gbend=.27,gmin=.0,before=9,cut=6,bend=.011,join=[('Drive Side','a'),(LS,'b')],start=(328,-482,128),end=(329,-302,147),
  notes='36 | R12 r60 | R25 r60 | R15 r50 | 10 | R95 r17 | 56 | L165 r14 | 62 | R170 r13 | 40 | L135 r15>26 | L14 r60 R16 r60 | 14',through=[(393,-420,4)]),
 dict(n='Short Spoke',c='purple',high=4,dash=1,land=1,gmax=.38,gbend=.27,gmin=.06,before=9,cut=6,bend=.011,join=[(LS,'a'),(LS,'b')],start=(140,-579,103),end=(180,-359,90),above=[(LS,12,5.1,90,220)],
  notes='14 | R100 r30 | L35 r28 R60 r22 L40 r30 | 10 | R20 r60 L25 r50 | 14 | 12 | R40 r32 | 6 | L148 r17 | 20 | R30 r32 L15 r40 | 40',through=[(101,-458,8),(80,-425,9)]),
 dict(n='Bottom Bracket',c='orange',high=4,dash=1,land=1,gmax=.38,gbend=.27,gmin=.06,before=9,cut=6,bend=.011,join=[(LS,'a'),('Station Road','b')],start=(-62,-290.5,93),end=(-84,-112,196),over=[(-73,-203,10,5)],
  notes='16 | R17 r40 | 44 | R155 r13 | 44 | L125 r18 | 8 | R70 r26 L50 r30 R36 r50 | 14'),
 dict(n='Fishmouth Road',c='red',half=2.9,high=5,gmax=.2,gbend=.145,before=12,plane=1,cut=5,bend=.008,join=[('Non-Drive Side','a')],pin={-1:9.85},pts=[(-213,-579),(-217.5,-571),(-222.5,-563.5),(-229.5,-555),(-239,-548),(-250,-549),(-257,-558),(-255,-570),(-245,-578),(-234,-584),(-227,-594),(-232,-605),(-244,-610),(-252,-618),(-251,-630),(-241,-640),(-235,-652),(-239,-665),(-245,-678),(-243,-692),(-234,-703),(-221,-710)]+
  cliff([(-206,80.5),(-160,73),(-120,66),(-60,57.5),(0,49),(60,41),(110,33),(160,25),(205,16.8),(240,12.6),(268,11.2),(292,10.6)],[(-206,0),(-190,-1),(-168,3),(-140,-4),(-115,3.5),(-88,-4),(-50,1),(-28,-3),(0,3.5),(18,-4),(36,3.5),(75,-2),(112,3),(136,-4),(156,3.5),(174,-4),(205,2),(230,-2),(255,0),(292,0)])),
 dict(n='The Steerer',c='orange',half=3.4,dash=1,land=1,gmax=.38,gbend=.27,gmin=.06,before=9,cut=6,bend=.011,plane=1,over=[(423,-402,9,4.8)],join=[('The Threads','a')],pin={-1:33.9},start=(365,-457,121),end=(603.5,-170.5,73),
  notes='16 | L30 r30 | 8 | R80 r26 | 20 | L150 r14 | 20 | R160 r14 | 14 | L95 r30>20 | R20 r60 | 30 | R90 r20 L140 r15 R100 r17 | L25 r50 R20 r40 | 16 | L78 r26>50 | 14'),
 # The first road read out corner by corner (roadnotes.py): off Topmount, a chicane, two hairpins straight into each other, a dip, the long sweeper round onto the cliff, a dip, fast bends to the sea.
 dict(n='Downtube',c='red',half=3.8,high=5,dash=1,land=1,gmax=.38,gbend=.31,gmin=.1,before=7,cut=12,bend=.011,plane=1,over=[(-5,-722,24,-2.5)],cap=[(33,-722,9,135.2)],join=[(LS,'a'),('Fishmouth Road','b')],start=(46,-587.4,84),end=(291,-768,102),
  notes='12@14 L82 r17@24 | 4@30 | R56 r22 L56 r18@30 | R30 r24 | L122 r19@26 | 5@22 | R178 r12@22 L170 r16@24 | 46 | L16 r60 | 16 | R10 r60 | 10 | R60 r17@22 | R111 r19>36@34 | 14@36 | L30 r60@38 | R48 r24@30 | 8@24 | L52 r26@32 R44 r32@34 | 14@38 L30 r32@34 R36 r32@32 L26 r32@34 | 10@38 | R46 r80@38 | L27 r60@30 | 14@14',
  through=[(82,-646,6),(74,-675,8),(28,-723,10),(-14,-758,16),(140,-767,21),(236,-762,27)]),
 dict(n='Toe Clip',c='red',half=3.6,high=4,dash=1,land=1,gmax=.38,gbend=.27,gmin=.06,before=9,cut=6,bend=.011,plane=1,over=[(-385,-286,9,5.6)],join=[('Non-Drive Side','a')],pin={-1:37.0},start=(-338,-450,200),end=(-376,-160,180),
  notes='26 | R45 r30 L120 r17 | 26 | R170 r14 | 26 | L155 r14 | 12 | R70 r60 | L30 r30 R30 r26 L35 r30 | 12 | R40 r70 | L75 r26>44 | R40 r60 | 14',through=()),
]

# The island was made half as tall again after these were drawn (tools/build_highflange.mjs, TALL): the heights and grades of a road drawn over the land are as they were, and go up with it here.
# Notes are read as they stand.
TALL=1.5
for r in ROUTES+BENDS:
    if 'notes' in r: continue
    for k in ('gmax','gbend','gmin','bend','cut'): r[k]=r.get(k,dict(gbend=.10,gmin=.02,bend=.0045,cut=2.5).get(k))*TALL
    if 'pin' in r: r['pin']={i:y*TALL for i,y in r['pin'].items()}
    if 'cap' in r: r['cap']=[(x,z,w,y*TALL) for x,z,w,y in r['cap']]

WAS={l.split("'")[1]+(re.search(r' on: \[\d+',l) or [''])[0]:l for l in open(HERE+'/../src/toproadspots.js') if l.startswith('  { n:')}
def kept(r):
    if len(sys.argv)<2 or r['n'] in sys.argv[1:]: return None
    on=r.get('on');return WAS.get(LS+' on: [%d'%on[0] if on else r['n'])
done={}
for r in ROUTES+BENDS:
    R=solve(r,done)
    if not R: sys.exit(1)
    if kept(r): q=np.array(re.search(r'pts: \[(.*?)\]',kept(r))[1].split(','),float).reshape(-1,4);P=np.array(R['P']);P[:,2]=np.interp(R['S'],np.linspace(0,R['S'][-1],len(q)),q[:,2]);R['P']=P.tolist()
    R['r']=r;done[r['n']]=R
out=[]
for R in done.values():
    if kept(R['r']): out.append(kept(R['r']).rstrip('\n'));continue
    P=np.array(R['P']);S=np.array(R['S']);L=lean(R);N=round(S[-1]/3);s=np.linspace(0,S[-1],N+1)
    y=P[:,2].copy()
    c=[np.interp(s,S,P[:,0]),np.interp(s,S,P[:,1]),np.interp(s,S,y),np.interp(s,S,L)]
    pts=[]
    for i in range(N+1): pts+= [f"{c[0][i]:.1f}",f"{c[1][i]:.1f}",f"{c[2][i]:.2f}",f"{c[3][i]:.3f}".replace('0.','.').replace('-0.','-.')]
    on=R['r'].get('on')
    out.append("  { n: '%s', half: %s,%s pts: [%s] },"%(LS if on else R['n'],R['r'].get('half',3.6),' on: [%d, %d],'%on if on else ' high: %g, %s: 1,'%(R['r']['high'],'dash' if R['r'].get('dash') else 'bare') if R['r'].get('high') else '',', '.join(x if x not in('.000','-.000') else '0' for x in pts)))
open(HERE+'/../src/toproadspots.js','w').write('''// The roads round Topmount as tools/toproads.py wrote them (toproads.js lays them; docs/high-flange.md): written by that tool, so change the tool and not this.
// pts: x, z, how high the road is, how far it leans (metres up a metre to its right), every 3 m from the top.
export const TOP_WAYS = { highflange: [
'''+'\n'.join(out)+'''
] };
''')
