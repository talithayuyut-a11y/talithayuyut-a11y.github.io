"""Original score for Dungeon Lava. Every melody, chord and rhythm below was
written for this game. The five-note theme (1-5-6-5-4) is quoted in the menu,
citadel, victory and final-boss cues so the world shares one identity."""
from synth import *
SC=dict(minor=[0,2,3,5,7,8,10],harm=[0,2,3,5,7,8,11],dorian=[0,2,3,5,7,9,10],phryg=[0,1,3,5,7,8,10],hijaz=[0,1,4,5,7,8,10],major=[0,2,4,5,7,9,11],mixo=[0,2,4,5,7,9,10],lyd=[0,2,4,6,7,9,11],miyako=[0,1,5,7,8])
class Song(Track):
    def __init__(s,bpm,bars,root,scale,beats=4):super().__init__(bpm,bars,beats);s.root=root;s.sc=SC[scale];s.bars=bars
    def deg(s,d,o=0):
        d-=1;n=len(s.sc);return s.root+s.sc[d%n]+12*(d//n+o)
    def mel(s,inst,text,bar=0,o=0,vol=.5,pan=0.,leg=.95,rep=1):
        b=bar*s.beats
        for _ in range(rep):
            for tok in text.replace('|',' ').split():
                p=tok.split(':');d=float(p[1]) if len(p)>1 else 1.
                if p[0]!='-':
                    for q in p[0].split('+'):s.note(inst,s.deg(int(q),o),b,d*leg,vol,pan)
                b+=d
    def chords(s,inst,prog,bar=0,o=0,vol=.3,size=3,spread=.5,every=1):
        for i,c in enumerate(prog):
            for k in range(size):
                m=s.deg(c+2*k,o)
                s.note(inst,m,(bar+i*every)*s.beats,every*s.beats*.98,vol,spread*(k/(max(1,size-1))*2-1))
    def arp(s,inst,prog,pat,step,bar=0,o=0,vol=.3,pan=0.,sw=.35):
        n=int(s.beats/step)
        for i,c in enumerate(prog):
            for j in range(n):
                p=pat[j%len(pat)]
                if p is None:continue
                s.note(inst,s.deg(c+p,o),(bar+i)*s.beats+j*step,step*.9,vol*(1. if j%4==0 else .8),pan+sw*np.sin(j*1.3))
    def beat(s,name,pat,step=.25,bar=0,bars=None,vol=.5,pan=0.):
        """x = accent, o = normal, . = ghost, - = rest"""
        for b in range(bars or s.bars-bar):
            for j,ch in enumerate(pat):
                if ch!='-':s.hit(name,(bar+b)*s.beats+j*step,vol*{'x':1.,'o':.7,'.':.35}[ch]*(1+.06*np.sin(j*7+b*3)),pan,(j+b)%3)
def menu():
    s=Song(72,12,50,'minor');P=[1,6,3,7,1,4,6,5,1,6,4,5]
    s.chords('strings',P,o=0,vol=.34);s.chords('choir',P,o=1,vol=.2,size=2);s.chords('pad',P,o=-1,vol=.26,size=2)
    s.arp('harp',P,[0,4,7,9,11,9,7,4],.5,o=1,vol=.34)
    for i,c in enumerate(P):s.note('bass',s.deg(c,-1),i*4,3.8,.5)
    s.mel('brass','1:1.5 5:.5 6 5 | 4:1.5 3:.5 1:2 | 3:1.5 5:.5 8 7 | 5:4',4,1,.34)
    s.mel('flute','8:1.5 7:.5 6 5 | 6:3 5 | 4:1.5 5:.5 6 4 | 5:4',8,1,.24,.3);s.mel('bell','1:4 | 6:4 | 5:4 | 7:4',0,2,.3,-.3)
    for b in (0,4,8):s.hit('gong',b*4,.35);s.hit('taiko',b*4,.7)
    s.beat('taiko','x-----o-o-------',bar=4,vol=.5);s.hit('swell',14,.3);s.hit('swell',30,.35);return s.render(3.2,.38,rms=.11)
def cutscene():
    s=Song(60,8,48,'minor');P=[1,6,4,5,1,3,4,5]
    s.chords('pad',P,o=0,vol=.36);s.chords('choir',P,o=1,vol=.26);s.mel('strings','5:3 6 | 5:4 | 4:3 3 | 2:4 | 5:3 8 | 7:4 | 6:2 4:2 | 5:4',0,1,.4)
    s.mel('bell','-:2 8:2 | -:4 | -:2 6:2 | -:4 | -:2 10:2 | -:4 | -:4 | -:4',0,1,.32,.4)
    for i,c in enumerate(P):s.note('bass',s.deg(c,-1),i*4,3.8,.55)
    s.hit('gong',0,.5);s.hit('taiko',0,.6);s.hit('taiko',16,.6);return s.render(3.8,.45,rms=.09)
def town_sakura():
    s=Song(84,12,57,'miyako')
    s.mel('koto','1 3:.5 4:.5 5 4 | 3:1.5 2:.5 1:2 | 6 5:.5 4:.5 5 3 | 4:3 -:1 | 1 3:.5 4:.5 6 5 | 4:.5 5:.5 4:.5 3:.5 2:2 | 3 2:.5 1:.5 2 -1:1 | 1:4',0,0,.85,-.2)
    s.mel('flute','6:2 8:.5 7:.5 6 | 5:3 4 | 3:1.5 4:.5 5:2 | 6:4',8,0,.34,.25)
    s.mel('koto','1:.5 4:.5 6:.5 4:.5 1:.5 4:.5 6:.5 4:.5 | -1:.5 3:.5 5:.5 3:.5 -1:.5 3:.5 5:.5 3:.5',0,-1,.42,.35,rep=6)
    for i in range(0,12,2):s.note('pad',s.deg(1,-1),i*4,8,.3,-.4);s.note('pad',s.deg(4,-1),i*4,8,.24,.4)
    s.beat('taiko','x-------..------',vol=.24);s.beat('shaker','--.---.---.---.-',vol=.3,pan=.4);s.mel('bell','6:8 | 4:8 | 5:8',0,1,.16,.5);return s.render(2.4,.3,rms=.085)
def town_sun():
    s=Song(104,14,55,'mixo');P=[1,7,4,1,1,7,4,5,6,4,1,5,4,1]
    s.arp('lute',P,[0,2,4,7,4,2],.5,vol=.72,pan=-.25);s.chords('strings',P,o=0,vol=.13)
    for i,c in enumerate(P):s.note('bass',s.deg(c,-1),i*4,1.4,.5);s.note('bass',s.deg(c+4,-2),i*4+2,1.4,.42)
    s.mel('flute','5 6:.5 5:.5 3 1 | 2:1.5 3:.5 2:2 | 4 5:.5 6:.5 8 6 | 5:3 - | 5 6:.5 5:.5 3 5 | 7:1.5 6:.5 5:2 | 4 6 5 4 | 2:3 - | 8 7:.5 6:.5 5 6 | 4:3 5 | 3 5:.5 3:.5 2 1 | 2:4 | 4 3 2 4 | 1:4',0,1,.36,.15)
    s.beat('clap','----o-------o---',vol=.2,pan=.3);s.beat('shaker','o-.-o-.-o-.-o-..',vol=.34,pan=-.4);s.beat('tom','x-----o---..----',vol=.28);return s.render(1.5,.2,5000,rms=.09)
def town_pumpkin():
    s=Song(138,24,52,'harm',3);P=[1,1,5,5,4,4,5,1,1,1,6,6,4,5,1,1,3,3,7,7,6,4,5,1]
    for i,c in enumerate(P):
        s.note('bass',s.deg(c,-1),i*3,.9,.5)
        for b in (1,2):
            for k in (0,2,4):s.note('lute',s.deg(c+k,0),i*3+b,.4,.34,-.3)
    s.mel('musette','1:2 3 | 5:2 4 | 2:2 5 | 7:3 | 6:2 5 | 4:2 6 | 5 4 2 | 1:3 | 8:2 7 | 5:2 3 | 6 7 8 | 6:3 | 4:2 6 | 7:2 5 | 8:3 | -:3',0,1,.2,.1)
    s.mel('glass','5 3 5 | 8:3 | 7 5 7 | 9:3 | 8 6 4 | 6:3 | 5 4 2 | 1:3',16,1,.36,.4);s.chords('choir',[3,7,6,5],16,1,.13,every=2)
    s.beat('shaker','--o-o-',.5,vol=.22,pan=.5);s.beat('taiko','x-----',.5,vol=.2);return s.render(2.,.28,3800,rms=.085)
def town_snow():
    s=Song(66,10,53,'lyd');P=[1,2,6,5,1,2,3,6,4,5]
    s.chords('pad',P,vol=.26);s.chords('strings',P,o=1,vol=.13,size=2);s.arp('glass',P,[7,4,9,7,11,9,4,2],.5,o=1,vol=.24)
    s.mel('bell','5:3 4 | 6:4 | 8:2 7 5 | 5:4 | 3:3 5 | 6:3 9 | 7:2 5:2 | 6:4 | 4:2 6:2 | 5:4',0,1,.34,-.2);s.mel('choir','5:4 | 6:4 | 6:4 | 7:4',4,0,.2)
    for i,c in enumerate(P):s.note('bass',s.deg(c,-1),i*4,3.8,.32)
    return s.render(3.6,.46,6000,rms=.075)
def lava():
    s=Song(76,10,38,'phryg');P=[1,1,2,1,1,1,6,2,1,2]
    for i,c in enumerate(P):s.note('growl',s.deg(c),i*4,2.6,.5);s.note('pad',s.deg(c,1),i*4,4,.3,-.4);s.note('pad',s.deg(c+4,1),i*4,4,.24,.4)
    s.chords('choir',P,o=2,vol=.2,size=2);s.beat('taiko','x-----o---x--.o-',vol=.62);s.beat('anvil','--------------o-',vol=.12,pan=.5)
    s.mel('strings','1:3 2 | 1:4 | 4:2 3 2 | 1:4 | 5:3 6 | 5:4 | 6:2 5 4 | 2:4 | 1:3 2 | -:4',0,2,.3);s.hit('gong',0,.5);s.hit('gong',20,.4);return s.render(2.8,.32,3000,rms=.1)
def explore():
    s=Song(92,14,50,'dorian');P=[1,1,7,4,1,3,7,4,6,3,4,1,4,5]
    s.arp('lowstr',P,[0,7,4,7,0,7,4,7],.5,vol=.2,pan=-.2);s.chords('strings',P,o=1,vol=.13);s.arp('harp',P,[0,4,7,9,None,7,4,None],.5,o=1,vol=.36,pan=.3)
    s.mel('flute','1:1.5 5:.5 6 5 | 4:1.5 3:.5 1:2 | 2:2 4 2 | 4:3 - | 5:1.5 8:.5 7 5 | 5:3 3 | 4:2 2:2 | 4:4 | 6:1.5 5:.5 3 6 | 5:4 | 4:1.5 5:.5 6 8 | 5:4 | 6:2 4:2 | 5:4',0,1,.32,.1)
    for i,c in enumerate(P):s.note('bass',s.deg(c,-1),i*4,3.6,.4)
    s.beat('taiko','x-------o-.-----',vol=.26);s.beat('shaker','..o...o...o...o.',vol=.18,pan=.5);return s.render(2.2,.28,rms=.085)
def battle():
    s=Song(140,16,45,'minor');P=[1,1,6,7,1,1,4,5,6,6,3,7,4,4,5,5]
    s.arp('lowstr',P,[0,0,7,0,4,0,7,2],.5,vol=.36);s.chords('strings',P,o=1,vol=.16);s.arp('growl',P,[0,None,None,None],.5,o=-1,vol=.42)
    s.mel('brass','1:1.5 5:.5 6 5 | 4 3 1:2 | 6:1.5 5:.5 3:2 | 2:3 - | 1:1.5 5:.5 8 7 | 5:3 3 | 4 5 6 4 | 5:4 | 8:2 6:2 | 5 6 8:2 | 7:1.5 5:.5 3:2 | 2:4 | 4:1.5 6:.5 8 6 | 4:3 6 | 5:2 7:2 | 5:4',0,2,.27)
    s.beat('taiko','x--o--x-x--o--oo',vol=.55);s.beat('snare','----x-------x--.',vol=.26);s.beat('hat','o.o.o.o.o.o.o.o.',vol=.18,pan=.3)
    for b in (0,8):s.hit('cym',b*4,.5)
    s.hit('swell',28,.3);s.hit('swell',60,.35);return s.render(1.7,.2,4500,rms=.125)
def dungeon():
    s=Song(58,8,43,'phryg');P=[1,1,6,2,1,4,2,1]
    s.chords('pad',P,vol=.34,size=2);s.chords('choir',P,o=1,vol=.18,size=2);s.mel('bell','5:3 - | -:2 6:2 | -:4 | 2:4 | -:1 5:3 | -:4 | 4:2 2:2 | 1:4',0,2,.26,.45)
    for i,c in enumerate(P):s.note('bass',s.deg(c,0),i*4,3.8,.5)
    s.beat('taiko','x.--------------',vol=.42);s.hit('gong',8,.3,-.4);s.hit('anvil',21,.05,.6);return s.render(4.5,.6,2600,rms=.085)
def citadel():
    s=Song(88,12,50,'major');P=[1,5,6,4,1,3,4,5,6,4,2,5]
    s.chords('strings',P,o=0,vol=.24);s.chords('choir',P,o=1,vol=.13,size=2);s.arp('harp',P,[0,4,7,9,11,9,7,4],.5,o=1,vol=.36,pan=.25)
    s.mel('brass','1:1.5 5:.5 6 5 | 5:2 2:2 | 3:1.5 5:.5 8 6 | 4:4 | 1:1.5 5:.5 6 8 | 7:3 5 | 6:1.5 5:.5 4 6 | 5:4',0,1,.3);s.mel('flute','8:1.5 7:.5 6 3 | 4:3 6 | 6:1.5 5:.5 4 2 | 5:4',8,1,.3,.2)
    for i,c in enumerate(P):s.note('bass',s.deg(c,-1),i*4,1.8,.46);s.note('bass',s.deg(c+4,-2),i*4+2,1.8,.4)
    s.beat('snare','x--.x-..x--.x...',vol=.09,pan=-.3);s.beat('taiko','x-------o-------',vol=.36);s.hit('cym',0,.3);return s.render(2.6,.32,5000,rms=.095)
# ---- bosses: stem 1 = phase 1, stem 2 = the same bars at full force (phases 2 and 3) ----
def boss_sakura(p):
    s=Song(150,12,45,'miyako')
    s.mel('koto','1:.5 1:.5 3:.5 4:.5 5:.5 4:.5 3:.5 2:.5 | 1:.5 1:.5 4:.5 5:.5 6:.5 5:.5 4:.5 2:.5',0,1,.85,-.2,rep=6);s.arp('lowstr',[1]*12,[0,0,2,0,3,0,1,0],.5,vol=.32)
    s.beat('taiko','x-----x---o-x---',vol=.6);s.mel('flute','6:3 7 | 6:2 5:2 | 4:3 5 | 6:4 | 8:3 7 | 6:2 4:2 | 5:2 4 2 | 1:4',4,1,.36,.2)
    if p==2:
        s.mel('strings','6:3 7 | 6:2 5:2 | 4:3 5 | 6:4 | 8:3 7 | 6:2 4:2 | 5:2 4 2 | 1:4',4,1,.42);s.beat('taiko','--oo----oo----oo',vol=.45,pan=.4);s.beat('snare','----x-------x-o-',vol=.26);s.chords('choir',[1,1,4,4,1,1],0,1,.26,2,every=2);s.beat('hat','o.o.o.o.o.o.o.o.',vol=.2)
    return s.render(1.8,.24,rms=.115+.015*(p-1))
def boss_sun(p):
    s=Song(136,12,43,'hijaz');P=[1,1,2,1,4,4,2,1,6,5,2,1]
    s.arp('lute',P,[0,4,7,4,8,7,4,2],.5,o=1,vol=.7,pan=-.2);s.arp('growl',P,[0,None,0,None,None,0,None,None],.5,o=0,vol=.4)
    s.mel('brass','5:1.5 6:.5 5 3 | 2:2 1:2 | 2:1.5 3:.5 4 3 | 1:4 | 4:1.5 5:.5 6 8 | 6:3 5 | 4 3 2 3 | 1:4 | 8:2 6:2 | 5:3 6 | 4 3 2:2 | 1:4',0,1,.3)
    s.beat('tom','x-.o--x-o.-ox-.-',vol=.55);s.beat('clap','----x--x----x---',vol=.28,pan=.3)
    if p==2:s.beat('taiko','x-x---x-x-x---xx',vol=.55);s.chords('choir',P,o=2,vol=.22,size=2);s.beat('shaker','oooooooooooooooo',vol=.3,pan=-.4);s.chords('brass',P,o=0,vol=.16);s.hit('cym',0,.5);s.hit('cym',24,.4)
    return s.render(1.5,.2,5000,rms=.115+.015*(p-1))
def boss_pumpkin(p):
    s=Song(184,20,40,'harm',3);P=[1,1,5,5,6,6,5,1,4,4,1,1,2,5,1,1,6,4,5,5]
    for i,c in enumerate(P):
        s.note('growl',s.deg(c,0),i*3,.9,.42)
        for b in (1,2):
            for k in (0,2,4):s.note('lowstr',s.deg(c+k,1),i*3+b,.35,.2)
    s.mel('musette','1 3 5 | 8:2 7 | 5 4 2 | 7:3 | 6 8 10 | 8:2 6 | 5 7 5 | 1:3 | 4 6 8 | 6:2 4 | 3 5 8 | 5:3 | 4 2 4 | 5 7 9 | 8:3 | -:3 | 8:2 10 | 11:2 8 | 9 7 5 | 5:3',0,2,.2,.1)
    s.beat('taiko','x---o-',.5,vol=.5);s.beat('snare','--.-.-',.5,vol=.2)
    if p==2:s.mel('glass','8 7 8 | 10:3 | 9 7 9 | 12:3 | 13 10 8 | 10:3 | 9 7 5 | 8:3',0,2,.36,.4,rep=2);s.chords('choir',[1,5,6,5,4,1,2,1,6,5],0,2,.2,2,every=2);s.beat('anvil','--o---',.5,vol=.14,pan=.4);s.beat('taiko','-oo-oo',.5,vol=.32)
    return s.render(1.7,.24,rms=.11+.015*(p-1))
def boss_yeti(p):
    s=Song(98,8,38,'minor');P=[1,1,6,7,1,4,2,5]
    s.chords('brass',P,o=0,vol=.26);s.arp('growl',P,[0,None,None,0,None,None,0,None],.5,o=0,vol=.46);s.beat('taiko','x-------x--o----',vol=.85);s.beat('anvil','----o-------o---',vol=.13,pan=.4)
    s.mel('strings','5:3 6 | 5:4 | 3:2 8:2 | 7:4 | 5:3 8 | 6:2 4:2 | 4:3 2 | 5:4',0,2,.32);s.arp('glass',P,[7,9,11,9],.5,o=2,vol=.13,pan=.3)
    if p==2:s.arp('lowstr',P,[0,0,7,0,0,4,0,7,0,0,7,0,9,7,4,2],.25,vol=.3);s.chords('choir',P,o=2,vol=.26);s.beat('taiko','--oo--oo---x-ooo',vol=.5,pan=-.3);s.hit('cym',0,.5);s.hit('cym',16,.5)
    return s.render(2.8,.34,4800,rms=.12+.012*(p-1))
def boss_malgrath(p):
    s=Song(132,14,38,'phryg');P=[1,1,2,1,1,6,2,1,4,4,1,6,2,2]
    s.arp('growl',P,[0,0,None,0,1,0,None,0],.5,o=0,vol=.46);s.beat('taiko','x--x--x-x--x-xoo',vol=.72);s.beat('kick','x-------x-------',vol=.6)
    s.mel('brass','1:1.5 5:.5 6 5 | 4:1.5 3:.5 1:2 | 2:2 4 2 | 1:4 | 5:1.5 8:.5 9 8 | 6:3 5 | 4 3 2:2 | 1:4 | 8:1.5 11:.5 12 11 | 10:2 8:2 | 5:1.5 8:.5 9 8 | 6:4 | 9:2 6:2 | 2:4',0,1,.34)
    s.chords('choir',P,o=2,vol=.16,size=2)
    if p==2:s.chords('choir',P,o=2,vol=.26);s.arp('lowstr',P,[0,7,4,7,0,8,7,4],.25,o=1,vol=.26);s.beat('snare','----x--.----x-oo',vol=.34);s.beat('anvil','--o---o---o---o-',vol=.17,pan=.45);s.beat('hat','o.oo.oo.o.oo.oo.',vol=.18);[s.hit('cym',b*4,.55) for b in (0,4,8,12)];s.hit('gong',0,.6)
    return s.render(2.2,.26,3800,rms=.128+.014*(p-1))
def boss_cult(p):
    s=Song(118,12,41,'harm');P=[1,4,5,1,6,4,5,5,1,6,2,5]
    s.chords('pad',P,o=1,vol=.32);s.chords('choir',P,o=1,vol=.28);s.mel('bell','1:4 | 4:4 | 5:4 | 1:4',0,1,.4,rep=3);s.arp('lowstr',P,[0,4,7,4],.5,vol=.3);s.beat('taiko','x-----x-----x-x-',vol=.55)
    s.mel('strings','5:2 6:2 | 8:3 6 | 7:2 5:2 | 8:4 | 10:2 8:2 | 6:3 8 | 7:4 | 5:4 | 8:2 10:2 | 8:3 6 | 4:2 2:2 | 5:4',0,1,.34)
    if p==2:s.mel('brass','1:1.5 1:.5 3 4 | 4:4 | 5:1.5 5:.5 7 5 | 8:4 | 6:1.5 8:.5 6:2 | 4:4 | 5:2 7:2 | 5:4 | 1:1.5 3:.5 5 8 | 6:4 | 4:2 2:2 | 5:4',0,1,.32);s.beat('snare','x..x..x.x..x..xx',vol=.22);s.beat('taiko','--x-o-----x-oooo',vol=.45);s.hit('gong',0,.5);s.hit('gong',24,.45)
    return s.render(3.4,.4,3600,rms=.112+.016*(p-1))
def boss_sin(p):
    """seven sins, seven beats to the bar"""
    s=Song(152,10,37,'phryg',7);P=[1,1,2,1,5,5,6,2,1,2]
    for i,c in enumerate(P):
        for j,q in enumerate((0,0,4,0,0,5,1)):s.note('growl',s.deg(c+q),i*7+j,.8,.38);s.note('lowstr',s.deg(c+q,1),i*7+j+.5,.4,.26)
    s.mel('strings','1:3 2:2 1:2 | 5:4 4:3 | 6:3 5:2 4:2 | 2:7 | 8:3 9:2 8:2 | 5:4 6:3 | 8:3 6:2 5:2 | 4:7 | 1:3 5:2 6:2 | 5:7',0,2,.34);s.beat('taiko','x-x-o-x',1,vol=.7);s.chords('choir',P,o=2,vol=.16,size=2)
    if p==2:s.mel('bell','1 2 3 4 5 6 7 | 7 6 5 4 3 2 1',0,2,.3,.35,rep=5);s.chords('choir',P,o=2,vol=.24);s.beat('taiko','-oo-oo-o-oo-oo',.5,vol=.45);s.beat('anvil','--x----',1,vol=.2,pan=-.4);s.beat('snare','-----x-------x',.5,vol=.3);[s.hit('gong',b*7,.5) for b in (0,5)]
    return s.render(3.,.34,3400,rms=.12+.016*(p-1))
TRACKS=dict(menu=menu,cutscene=cutscene,town_sakura=town_sakura,town_sun=town_sun,town_pumpkin=town_pumpkin,town_snow=town_snow,lava=lava,explore=explore,battle=battle,dungeon=dungeon,citadel=citadel)
for b in ('sakura','sun','pumpkin','yeti','malgrath','cult','sin'):
    f=globals()['boss_'+b]
    for p in (1,2):TRACKS[f'boss_{b}_{p}']=(lambda f=f,p=p:f(p))
