# A road written as a co-driver would read it out, so its corners can be mixed on purpose (Finn, 2026-12-29: "hairpins are all too regular, I want some chicanes and dips and sweepers
# and stuff, maybe some back to back hairpins that just chain into eachother"). Used by toproads.py; numpy and scipy only.
#   notes: 'R170 r15 | L120 r40>22 | 12 | R35 r24 L40 r26' : R or L, how far round in degrees, the radius in metres (a>b: it opens or tightens on the way round); a number alone is that
#          many metres straight. Bars are only for reading. `@g` after a piece is its grade in percent, carried on until the next one.
#   line(start, notes, end): (x, z, compass heading in radians) at both ends. The lengths and radii are stretched a little, all alike as far as can be, until the road ends where it should;
#          `through` [(x, z, piece)] pulls the end of that piece to a place. Returns the points, a metre apart, and how steep each is meant to be.
import re
import numpy as np
from scipy.optimize import least_squares
from scipy.ndimage import gaussian_filter1d as soft

def read(notes):
    out=[];g=None
    for t in re.findall(r'([RL])\s*([\d.]+)\s*r([\d.]+)(?:>([\d.]+))?(?:\s*@(-?[\d.]+))?|(?<![\w.@])([\d.]+)(?:\s*@(-?[\d.]+))?',notes):
        way,deg,r0,r1,ga,run,gb=t;g=float(ga or gb) if (ga or gb) else g
        out.append(dict(run=float(run),g=g) if run else dict(turn=np.radians(float(deg))*(1 if way=='R' else -1),r=(float(r0),float(r1 or r0)),g=g))
    return out
def lay(start,pieces,q,step=1.,ease=3.5,N=None):
    ks=[];gs=[];ends=[]
    for p,(a,b) in zip(pieces,q.reshape(-1,2)):
        if 'run' in p: n=max(4,int(round(p['run']*4)));k=np.zeros(n);h=p['run']*np.exp(a)/n
        else:
            turn=p['turn']*np.exp(b*.35);r0,r1=[r*np.exp(a) for r in p['r']];L=abs(turn)*(r1-r0)/np.log(r1/r0) if abs(r1-r0)>.1 else abs(turn)*r0
            n=max(8,int(round(abs(p['turn'])*sum(p['r'])*2)));h=L/n;R=np.linspace(r0,r1,n);k=np.sign(turn)/R;k*=abs(turn)/(np.abs(k).sum()*h)
        ks.append((k,h));gs.append(np.full(n,p['g'] if p['g'] is not None else 20.));ends.append(sum(len(x[0])*x[1] for x in ks))
    s=np.concatenate([np.full(len(k),h) for k,h in ks]);S=np.cumsum(s);N=N or int(round(S[-1]/step));u=np.linspace(0,S[-1],N+1);h=S[-1]/N
    A=start[2]+soft(np.interp(u,np.r_[0,S],np.r_[0,np.cumsum(np.concatenate([k for k,_ in ks])*s)]),ease/h,mode='nearest');K=np.gradient(A,h);m=(A[1:]+A[:-1])/2
    xz=np.c_[start[0]+np.r_[0,np.cumsum(np.sin(m)*h)],start[1]-np.r_[0,np.cumsum(np.cos(m)*h)]]     # compass: 0 is up the map (less z), to the right is more
    return xz,A,soft(np.interp(u,S-s/2,np.concatenate(gs)),6/h,mode='nearest'),K,u,ends
def line(start,notes,end=None,through=(),stiff=1.,step=1.):
    P=read(notes);q0=np.zeros(2*len(P));N=len(lay(start,P,q0,step)[0])-1
    def off(q):
        xz,A,_,_,u,ends=lay(start,P,q,N=N);e=list(q*stiff*6)
        if end is not None: e+=[(xz[-1,0]-end[0])*3,(xz[-1,1]-end[1])*3,np.sin(A[-1]-end[2])*60]
        for x,z,i in through: e+=[(np.interp(ends[i],u,xz[:,0])-x)*1.2,(np.interp(ends[i],u,xz[:,1])-z)*1.2]
        return e
    q=least_squares(off,q0).x if (end is not None or through) else q0
    xz,A,g,K,u,ends=lay(start,P,q,step);return dict(xz=xz,A=A,g=g,K=K,S=u,ends=ends,miss=float(np.hypot(*(xz[-1]-np.array(end[:2])))) if end is not None else 0.,stretch=float(np.abs(q).max()))
def rise(g,S,y0,y1):
    # How high it runs: the grades as asked for, all steeper or gentler by the same share until it comes down from y0 to y1.
    d=np.r_[0,np.cumsum((g[1:]+g[:-1])/200*np.diff(S))];return y0-d*(y0-y1)/d[-1],(y0-y1)/d[-1]
