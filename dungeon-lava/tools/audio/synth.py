"""Instruments and effects for the Dungeon Lava soundtrack. Everything is
generated from oscillators and noise in this file: no samples, no third-party audio."""
import numpy as np,zlib
from functools import lru_cache
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
SR=32000
TAU=2*np.pi
def rng(s):return np.random.default_rng(zlib.crc32(str(s).encode()))
def T(d):return np.arange(int(d*SR))/SR
def hz(m):return 440*2**((m-69)/12)
def filt(x,lo=None,hi=None,o=2):
    if lo and hi:s=butter(o,[lo,min(hi,SR*.49)],'band',fs=SR,output='sos')
    elif lo:s=butter(o,lo,'high',fs=SR,output='sos')
    else:s=butter(o,min(hi,SR*.49),'low',fs=SR,output='sos')
    return sosfilt(s,x)
def env(n,a,r,s=1.,d=0):
    """attack / decay-to-sustain / release, seconds"""
    e=np.ones(n);A=max(1,int(a*SR));R=max(1,int(r*SR));D=int(d*SR)
    e[:A]=np.linspace(0,1,A)[:n]**1.5
    if D:
        e[A:A+D]=np.linspace(1,s,D)[:max(0,n-A)][:D];e[A+D:]=s
    e[-R:]*=np.linspace(1,0,R)[-n:]**1.5
    return e
def noise(n,seed=0):return rng(seed).standard_normal(n)
def norm(x,p=1.):
    m=np.abs(x).max();return x*(p/m) if m>0 else x
def saw(f,t,k,tilt=1.,ph=0):
    """band-limited: sum partials below Nyquist"""
    y=np.zeros_like(t)
    for h in range(1,k+1):
        if h*np.max(f)>SR*.45:break
        y+=np.sin(TAU*h*f*t+ph*h*1.7)/h**tilt
    return y
# ---- instruments: (freq, seconds) -> mono array ----
def strings(f,d):
    t=T(d+.7);y=0
    for i,c in enumerate((-7,-2.5,3,8)):
        v=1+.0028*np.sin(TAU*(4.7+i*.3)*t+i*2)*np.minimum(1,t/.8)
        ph=np.cumsum(f*2**(c/1200)*v)/SR;y=y+sum(np.sin(TAU*h*ph+i*h)/h**1.25 for h in range(1,min(13,int(9000/f)+1)))
    return filt(y,90,5200)*env(len(t),.22,.65)*.25
def lowstr(f,d):
    """short bowed ostinato note"""
    t=T(d+.18);y=sum(saw(f*2**(c/1200),t,18,1.05,i) for i,c in enumerate((-6,5)))
    y+=noise(len(t),int(f))*.25*np.exp(-t*30)
    return filt(y,60,3400)*env(len(t),.012,.14,.55,.14)*.42
def pad(f,d):
    t=T(d+1.2);y=0
    for i,c in enumerate((-9,0,10)):y=y+saw(f*2**(c/1200),t,7,1.7,i)
    return y*env(len(t),.6,1.1)*(1+.12*np.sin(TAU*.23*t+f))*.3
def choir(f,d):
    t=T(d+.8);v=1+.005*np.sin(TAU*5.1*t)*np.minimum(1,t/.6);src=0
    for i,c in enumerate((-10,0,9)):
        ph=np.cumsum(f*2**(c/1200)*v)/SR;src=src+sum(np.sin(TAU*h*ph+i)/h**.9 for h in range(1,min(22,int(4200/f)+1)))
    src=src+noise(len(t),7)*.12
    y=sum(filt(src,a,b,1)*g for a,b,g in ((520,860,1.),(980,1300,.6),(2300,2900,.22)))+filt(src,hi=300)*.3
    return y*env(len(t),.32,.7)*.42
def brass(f,d):
    t=T(d+.25);e=env(len(t),.05,.22,.72,.2);y=0;v=1+.003*np.sin(TAU*5.4*t)*np.minimum(1,t/.7)
    ph=np.cumsum(f*v)/SR
    for h in range(1,min(16,int(9000/f)+1)):y=y+np.sin(TAU*h*ph+h*.3)*e**(1+h*.32)/h**.72
    return np.tanh(y*.55)*.6
def flute(f,d):
    t=T(d+.15);v=1+.006*np.sin(TAU*5.2*t)*np.clip((t-.18)/.4,0,1);ph=np.cumsum(f*v)/SR
    y=np.sin(TAU*ph)+.32*np.sin(TAU*2*ph)+.09*np.sin(TAU*3*ph)
    b=filt(noise(len(t),int(f)),f*.9,min(f*2.6,14000))*(.16+.5*np.exp(-t*22))
    return (y*.55+b*.35)*env(len(t),.06,.14)
def pluck(f,d,bright=.5,dec=.996):
    """Karplus-Strong string: koto, harp and lute"""
    n=int((d+1.4)*SR);P=max(2,int(SR/f-.5));k=f*(P+.5)/SR;N=int(n*k)+4
    ex=noise(P,int(f*7));ex=lfilter([bright],[1,-(1-bright)],ex);x=np.zeros(N);x[:P]=ex-ex.mean()
    a=np.zeros(P+2);a[0]=1;a[P]=a[P+1]=-dec*.5
    y=np.interp(np.arange(n)*k,np.arange(N),lfilter([1],a,x))  # retune: the loop only allows whole-sample periods
    return norm(y,.62)*env(n,.001,.5)
def harp(f,d):return pluck(f,d,.35,.9975)
def koto(f,d):
    y=pluck(f,d,.8,.995);t=T(len(y)/SR)[:len(y)];return y+.2*filt(noise(len(y),3),1800,6000)*np.exp(-t*160)
def lute(f,d):return pluck(f,d,.5,.992)
def bell(f,d):
    t=T(d+2.2);return sum(a*np.sin(TAU*f*r*t)*np.exp(-t*k) for r,a,k in ((.5,.3,1.),(1,1,1.5),(1.19,.35,2.1),(2,.6,2.6),(2.74,.42,3.5),(4.1,.22,6),(5.4,.15,9)))*.34*env(len(t),.002,.4)
def glass(f,d):
    t=T(d+1.6);return (np.sin(TAU*f*t+1.6*np.exp(-t*6)*np.sin(TAU*f*3.01*t))*np.exp(-t*2.4)+.35*np.sin(TAU*f*2.004*t)*np.exp(-t*4))*.5*env(len(t),.003,.3)
def musette(f,d):
    t=T(d+.12);y=sum(saw(f*2**(c/1200),t,14,.95,i) for i,c in enumerate((-11,0,12)));return filt(y,250,4300)*env(len(t),.03,.1)*(1+.1*np.sin(TAU*6*t))*.26
def bass(f,d):
    t=T(d+.12);return np.tanh((np.sin(TAU*f*t)+.5*np.sin(TAU*2*f*t)+.22*np.sin(TAU*3*f*t))*1.4)*env(len(t),.012,.1,.75,.2)*.55
def growl(f,d):
    """distorted low brass / synth for demon themes"""
    t=T(d+.2);m=np.sin(TAU*f*t*.5);y=saw(f,t,26,.8)+saw(f*1.007,t,26,.8,2);y=y*(1+.35*m)
    c=filt(y,hi=900)+.5*filt(y,900,2600)*np.exp(-t*2.5);return np.tanh(c*.9)*env(len(t),.02,.16,.7,.25)*.5
INST=dict(strings=strings,lowstr=lowstr,pad=pad,choir=choir,brass=brass,flute=flute,harp=harp,koto=koto,lute=lute,bell=bell,glass=glass,musette=musette,bass=bass,growl=growl)
@lru_cache(4000)
def tone(inst,m,d):return INST[inst](hz(m),d)
# ---- percussion ----
@lru_cache(None)
def drum(name,s=0):
    if name=='taiko':
        t=T(1.5);ph=np.cumsum(62+90*np.exp(-t*26))/SR;return np.tanh(np.sin(TAU*ph)*1.7)*np.exp(-t*4.2)+.4*filt(noise(len(t),s),200,1800)*np.exp(-t*42)
    if name=='tom':
        t=T(.8);ph=np.cumsum(118+90*np.exp(-t*24))/SR;return np.sin(TAU*ph)*np.exp(-t*7)+.3*filt(noise(len(t),s+1),400,3000)*np.exp(-t*50)
    if name=='kick':
        t=T(.5);ph=np.cumsum(47+130*np.exp(-t*38))/SR;return np.tanh(np.sin(TAU*ph)*2)*np.exp(-t*8)
    if name=='snare':
        t=T(.45);return .6*filt(noise(len(t),s+2),900,8500)*np.exp(-t*15)+.6*np.sin(TAU*185*t)*np.exp(-t*26)
    if name=='hat':
        t=T(.12);return .5*filt(noise(len(t),s+3),6500)*np.exp(-t*55)
    if name=='shaker':
        t=T(.12);return .4*filt(noise(len(t),s+4),4200,11000)*np.sin(np.pi*np.minimum(1,t/.1))**2
    if name=='anvil':
        t=T(1.1);return sum(a*np.sin(TAU*f*t)*np.exp(-t*k) for f,a,k in ((1190,.7,5),(1873,.6,6),(2741,.5,8),(4130,.35,12),(5630,.2,16)))*.5
    if name=='cym':
        t=T(3.2);return filt(noise(len(t),s+5),3000)*np.exp(-t*1.5)*.4*np.minimum(1,t/.01)
    if name=='swell':
        t=T(2.);return filt(noise(len(t),s+6),2000)*(t/2)**3*.5
    if name=='gong':
        t=T(4.5);return sum(a*np.sin(TAU*f*t+.8*np.sin(TAU*f*.503*t))*np.exp(-t*k) for f,a,k in ((71,.9,.8),(113,.6,.9),(187,.5,1.2),(293,.35,1.7),(467,.22,2.4)))*.5*np.minimum(1,t/.02)
    if name=='clap':
        t=T(.3);return filt(noise(len(t),s+7),800,5000)*(np.exp(-t*30)+.6*np.exp(-np.abs(t-.018)*300))*.5
    raise KeyError(name)
def reverb(x,secs=2.2,dark=4200,wet=.25,seed=1):
    """stereo convolution with decaying noise; x: (2,n)"""
    n=int(secs*SR);t=np.arange(n)/SR;out=[]
    for c in (0,1):
        ir=noise(n,seed*10+c)*np.exp(-t*6.9/secs);ir=filt(ir,120,dark);ir[:int(.012*SR)]*=.1;ir/=np.sqrt((ir**2).sum())
        out.append(fftconvolve(x[c],ir)[:x.shape[1]])
    return x+wet*np.array(out)
class Track:
    """A loop. Tails that run past the end wrap onto the beginning, so the loop
    point carries reverb and decays instead of cutting them."""
    def __init__(s,bpm,bars,beats=4):
        s.spb=60/bpm;s.L=int(round(bars*beats*s.spb*SR));s.beats=beats;s.x=np.zeros((2,s.L+7*SR))
    def add(s,y,beat,vol=1.,pan=0.):
        i=int(round(beat*s.spb*SR))%s.L;n=min(len(y),s.x.shape[1]-i);a=(pan+1)*np.pi/4
        s.x[0,i:i+n]+=y[:n]*vol*np.cos(a)*1.414;s.x[1,i:i+n]+=y[:n]*vol*np.sin(a)*1.414
    def note(s,inst,m,beat,dur,vol=1.,pan=0.):s.add(tone(inst,m,round(dur*s.spb,4)),beat,vol,pan)
    def hit(s,name,beat,vol=1.,pan=0.,v=0):s.add(drum(name,v),beat,vol,pan)
    def render(s,secs=2.2,wet=.25,dark=4200,rms=.12):
        y=reverb(np.tanh(s.x*.55)/.55,secs,dark,wet)
        z=y[:,:s.L].copy();tail=y[:,s.L:]
        for k in range(0,tail.shape[1],s.L):
            c=tail[:,k:k+s.L];z[:,:c.shape[1]]+=c
        z=np.array([filt(np.concatenate([c[-SR:],c]),32)[SR:] for c in z])
        z*=rms/np.sqrt((z**2).mean());return np.tanh(z*1.15)*.87
