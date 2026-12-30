#!/usr/bin/env python3
# Draws src/chart.webp, the picture of every island that the full map zooms out to, from the islands' own land laid out as src/chart.js says (docs/archipelago.md, "The chart").
#   python3 tools/chart/chart.py        needs node, numpy, scipy and pillow; about a minute. Run it after an island's land, roads or LAY change; check.mjs says when it is owed
#   (it holds each island against prints.json, which this writes: what every island was like when the picture was drawn).
import json,os,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
ROOT=os.path.abspath(os.path.dirname(__file__)+'/../..')
D=sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp()   # a folder with the land already written is used as it is
lay=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{LAY,SHEET}} from '{ROOT}/src/chart.js';console.log(JSON.stringify([LAY,SHEET]))"]))
POS,S0=lay;X0,Y0=S0['x'],S0['y'];X1,Y1=X0+S0['w'],Y0+S0['w']
def land_of(i):
    if not os.path.exists(f'{D}/{i}.json'): subprocess.run(['node',ROOT+'/tools/chart/land.mjs',D],env={**os.environ,'MAP':i},check=True,stdout=subprocess.DEVNULL)
with ThreadPoolExecutor(4) as pool: list(pool.map(land_of,POS))
# woods, open ground, high ground
# woods, open, high ground, height at which high starts (share of max)
PAL=dict(tutorial=((92,128,82),(146,168,98),(150,150,120)),wheelhouse=((78,118,80),(140,164,96),(150,150,130)),highflange=((94,132,82),(150,172,98),(150,150,120)),bridges=((116,128,74),(158,164,94),(150,150,125)),
fourwinds=((86,120,84),(150,162,100),(176,178,172)),homespoke=((84,118,84),(148,162,100),(158,154,136)),paradise=((78,122,84),(142,168,98),(150,150,130)),ridgegap=((104,124,78),(152,160,96),(150,150,135)),
driftless=((92,130,78),(166,178,98),(170,176,110)),fellsisland=((80,112,82),(140,158,98),(150,148,140)),highland=((126,124,92),(150,142,104),(150,146,142)),redwood=((58,98,76),(168,162,100),(150,150,110)),
volcano=((70,112,76),(112,132,82),(92,84,82)),strade=((132,140,84),(200,184,114),(170,164,110)),fattire=((84,136,90),(214,196,140),(236,242,246)),harvard=((104,134,88),(150,170,104),(150,150,130)),dropout=((186,164,92),(200,178,108),(170,150,90)))
def load(i):
    j=json.load(open(f'{D}/{i}.json'));n=j['n'];return j,np.fromfile(f'{D}/{i}.h','f4').reshape(n,n),np.fromfile(f'{D}/{i}.k','u1').reshape(n,n)
def draw(i):
    j,h,k=load(i);n=j['n'];S=j['S'];H=j['H']+j['EXT']
    wet=(k==1)|(k==5);a,b,c=[np.array(v,float) for v in PAL[i]]
    lab,m=nd.label(wet);bd=np.bincount(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));bd[0]=0;sea=np.isin(lab,np.nonzero(bd)[0])|(k==5)
    # sea also: water touching it level
    lake=wet&~sea
    lb,_=nd.label(~wet);ct=np.bincount(lb.ravel());tiny=(ct[lb]<60)&~wet;sea|=tiny;wet=wet|tiny
    col=np.where((k==3)[...,None],b,a)
    land=~wet;top=np.percentile(h[land],99.5);lo=j['sea'];t=np.clip((h-lo)/(top-lo),0,1)
    if i in('fourwinds','homespoke','volcano','fattire','highland','wheelhouse'): 
        f=np.clip((t-.6)/.3,0,1)[...,None]; col=col*(1-f)+c*f
    if i=='fourwinds':
        yy=np.arange(n)*S-H; s=np.clip((yy-500)/500,0,1)[:,None,None]; col=col*(1-s*.75)+np.array((198,132,92))*s*.75
    
    if i=='harvard':
        bl=np.zeros((n,n))
        for x,z,*_ in j['b']: bl[min(n-1,int((z+H)/S)),min(n-1,int((x+H)/S))]=1
        for p in j['paths']:
            if p['k']=='road':
                v=p['p'];v=v if isinstance(v[0],list) else list(zip(v[::2],v[1::2]))
                for x,z in v: bl[int((z+H)/S),int((x+H)/S)]=1
        u=np.clip(nd.gaussian_filter(bl,9)*28,0,1)[...,None];col=col*(1-u)+np.array((186,140,120))*u
    if i=='homespoke':
        xx=np.arange(n)*S-H;d2=((xx[None,:]-600)/230)**2+((xx[:,None]-430)/210)**2;s=np.clip(1.3-d2,0,1)[...,None]*.85;col=col*(1-s)+np.array((202,136,98))*s
    col=nd.gaussian_filter(col,(1.2,1.2,0))
    g=nd.gaussian_filter(h,1.0);gy,gx=np.gradient(g,S);
    nz=1/np.sqrt(1+(1.6*gx)**2+(1.6*gy)**2);li=(1.6*gx*.5+1.6*gy*.5+.75)*nz
    sh=np.clip(.55+.6*li,.45,1.4);col=col*sh[...,None]
    # beach
    ds=nd.distance_transform_edt(~sea)*S; m=(ds<14)&land; col[m]=col[m]*.35+np.array((226,212,168))*.65
    col[lake]=(84,150,178)
    dw=nd.distance_transform_edt(sea)*S
    rgba=np.zeros((n,n,4),'u1');rgba[...,:3]=np.clip(col,0,255);rgba[...,3]=np.where(sea,0,255)
    im=Image.fromarray(rgba).resize((2*n,2*n),Image.LANCZOS);d=ImageDraw.Draw(im);q=lambda x,z:((x+H)/S*2,(z+H)/S*2)
    for p in j['paths']:
        v=p['p'];pts=[q(*e) for e in v] if isinstance(v[0],list) else [q(v[e],v[e+1]) for e in range(0,len(v),2)]
        road=p['k'] in('road','paved','gravel','street') or p['w']>1.6
        if len(pts)>1:d.line(pts,fill=(246,238,214,255) if road else (236,226,196,210),width=3 if road else 1)
    for x,z,w,dd,nn in j['b']:
        X,Z=q(x,z);r=2.4;d.rectangle((X-r,Z-r,X+r,Z+r),fill=(150,62,48,255))
    return j,im,sea
P=200
W,Hh=int((X1-X0)*P),int((Y1-Y0)*P)
land=Image.new('RGBA',(W,Hh),(0,0,0,0))
for i,(cx,cy,_) in POS.items():
    j,im=draw(i)[:2];s=j['n']*j['S']/1000;w=round(s*P);im=im.resize((w,w),Image.LANCZOS)
    land.alpha_composite(im,(round((cx-X0)*P-w/2),round((cy-Y0)*P-w/2)))
a=np.asarray(land)[...,3];q=nd.zoom(a,.5,order=1)>120
d=nd.zoom(nd.distance_transform_edt(~q)*2/P*1000,2,order=1)[:Hh,:W];d=np.pad(d,((0,Hh-d.shape[0]),(0,W-d.shape[1])),'edge')
rng=np.random.default_rng(3);nz=nd.zoom(rng.random((40,44)),((Hh+2)/40,(W+2)/44),order=3)[:Hh,:W]
t=np.clip((d+90*(nz-.5))/620,0,1)[...,None]
sea=np.array((128,190,196.))*(1-t)+np.array((58,128,152.))*t
sh=(d<55)[...,None]*.35;sea=sea*(1-sh)+np.array((176,216,210.))*sh
sea=np.clip(sea,0,255).astype('u1')
im=Image.fromarray(sea).convert('RGBA');im.alpha_composite(land);im.convert('RGB').resize((1600,1600),Image.LANCZOS).save(ROOT+'/src/chart.webp',quality=80,method=6)
json.dump({i:json.load(open(f'{D}/{i}.json'))['print'] for i in POS},open(ROOT+'/tools/chart/prints.json','w'),indent=0)
