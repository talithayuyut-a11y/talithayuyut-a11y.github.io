"""Sound effects and ambience for Dungeon Lava: layered synthesis, no samples."""
from synth import *
def fit(*xs):
    n=max(len(x) for x in xs);y=np.zeros(n)
    for x in xs:y[:len(x)]+=x
    return y
def at(x,t):return np.concatenate([np.zeros(int(t*SR)),x])
def room(y,secs=.7,wet=.25,dark=4000):
    n=len(y)+int(secs*SR);x=np.zeros((2,n));x[:,:len(y)]=y;return reverb(x,secs,dark,wet,3).mean(0)
def sweep(d,f0,f1,k=1.,sd=0,q=.5,shape='bell'):
    """band-passed noise whose centre glides f0->f1: air, blades, wind"""
    t=T(d);x=noise(len(t),sd);y=np.zeros(len(t));N=24;h=len(t)//N+1
    w=np.hanning(2*h)
    for i in range(-1,N):
        a=max(0,i*h);b=min(len(t),(i+2)*h)
        if b-a<64:continue
        c=f0*(f1/f0)**((i+1)/N);s=filt(x[a:b],c*(1-q*.6),c*(1+q),1);ww=w[a-i*h:a-i*h+b-a];y[a:b]+=s*ww
    e=np.sin(np.pi*np.clip(t/d,0,1)**.6)**2 if shape=='bell' else np.exp(-t*5/d);return norm(y*e,k)
def modal(fs,ks,amps,d,strike=.3,sd=0):
    t=T(d);y=sum(a*np.sin(TAU*f*t+i)*np.exp(-t*k) for i,(f,k,a) in enumerate(zip(fs,ks,amps)));return y+strike*filt(noise(len(t),sd),1500,9000)*np.exp(-t*140)
def metal(f,d=.8,k=6,sd=0,b=1.):
    r=(1,1.52,2.41,3.17,4.23,5.76,7.1);g=rng(sd);return norm(modal([f*x*(1+.01*g.standard_normal()) for x in r],[k*(1+.35*i) for i in range(7)],[b**i/(1+.4*i) for i in range(7)],d,.5,sd))
def thump(f=60,d=.35,drop=90,drive=1.6):
    t=T(d);return np.tanh(np.sin(TAU*np.cumsum(f+drop*np.exp(-t*34))/SR)*drive)*np.exp(-t*4.5/d)
def crack(d=.12,lo=700,hi=6000,sd=0):
    t=T(d);return norm(filt(noise(len(t),sd),lo,hi)*np.exp(-t*7/d))
def grains(d,n,f0,f1,sd=0,k=60,up=0):
    """many tiny resonant pops: gravel, sparks, ice, leaves, bubbles"""
    g=rng(sd);y=np.zeros(int((d+.12)*SR));m=T(.1)
    for _ in range(n):
        i=int(g.beta(1.3,2.2)*d*SR);f=f0*(f1/f0)**g.random();y[i:i+len(m)]+=np.sin(TAU*f*m*(1+up*m))*np.exp(-m*k*(.6+g.random()))*g.uniform(.2,1)
    return norm(y)
def voice(f0,f1,d,form=((600,1.),(1100,.6),(2500,.25)),rough=.35,breath=.25,sd=0,vib=0.,sub=0.):
    """creature throat: rough glottal pulses through moving resonances"""
    t=T(d);g=rng(sd);j=np.interp(t,np.linspace(0,d,max(4,int(d*32))),g.standard_normal(max(4,int(d*32))));f=f0*(f1/f0)**(t/d)*(1+.035*rough*j+vib*np.sin(TAU*7*t));ph=np.cumsum(f)/SR
    s=2*(ph%1)-1;s=s*(1+rough*np.sign(np.sin(TAU*ph*.5)))+sub*np.sin(TAU*ph*.5)*1.5+breath*noise(len(t),sd+1)
    y=sum(filt(s,F*.82,F*1.2,1)*a for F,a in form)+.25*filt(s,hi=max(200,f0*2));return norm(np.tanh(norm(y)*(1.5+2*rough))*env(len(t),min(.05,d*.15),d*.45))
# ---- elemental layer: colours any weapon, skill or monster ----
def elem(e,d=.6,sd=0,p=1.):
    t=T(d)
    if e=='fire':return norm(filt(noise(len(t),sd),90,1500)*(.6+.4*np.abs(filt(noise(len(t),sd+1),hi=14)*9))*np.sin(np.pi*(t/d)**.5)+.35*fit(np.zeros(len(t)),grains(d*.9,int(26*d)+3,900,4200,sd,90))[:len(t)])
    if e in('ice','snow'):return fit(grains(d,int(34*d)+6,2600,9000,sd,38),.4*sweep(d,5200,2100,1,sd,.7))
    if e=='water':return fit(grains(d,int(30*d)+5,320,1500,sd,24,up=5),.5*sweep(d,900,380,1,sd,.9))
    if e=='lightning':
        y=np.zeros(len(t));g=rng(sd)
        for i in range(int(7*d)+3):
            a=int(g.random()**1.5*d*SR*.8);c=crack(.05+.05*g.random(),1200,13000,sd+i);y[a:a+len(c)]+=(c*g.uniform(.4,1))[:len(y)-a]
        return norm(y+.3*np.sign(np.sin(TAU*97*t))*filt(noise(len(t),sd),1000)*np.exp(-t*5/d))
    if e=="light":return fit(*[at(glass(f*p,.2)*.45,i*d*.1) for i,f in enumerate((784,988,1175,1568))])
    if e=='dark':return norm(np.sin(TAU*np.cumsum(150*p*(.45)**(t/d))/SR+3*np.sin(TAU*31*t))*np.sin(np.pi*t/d)+.5*sweep(d,300,1500,1,sd,.8)[::-1])
    if e=='arcane':return norm(sum(np.sin(TAU*np.cumsum(f*p*(1+.5*t/d))/SR+2.4*np.sin(TAU*f*.51*t))/(i+1) for i,f in enumerate((330,497,745)))*np.sin(np.pi*(t/d)**.7)+.25*sweep(d,1500,6000,1,sd))
    if e=='wind':return sweep(d,420,2300,1,sd,.6)
    if e=='poison':return fit(grains(d,int(40*d)+4,140,700,sd,18,up=7),.35*sweep(d,2600,900,1,sd,.4))
    raise KeyError(e)
# ---- weapons: 21 models, each with its own body, edge and element ----
WEAPONS=dict(w1=('sword','dark',.86),w2=('greatsword','fire',1.),w3=('katana','arcane',1.2),v29_iron_sword=('sword',None,1.),v29_battle_axe=('axe',None,1.),v29_steel_spear=('spear',None,1.),v29_wood_bow=('bow',None,1.),v29_pistol=('pistol',None,1.),v29_magic_staff=('staff','arcane',1.),v29_dragon_sword=('greatsword','fire',.78),v29_demon_axe=('axe','dark',.8),v29_ice_spear=('spear','ice',1.2),v29_wind_bow=('bow','wind',1.25),v29_energy_gun=('rifle','arcane',1.),v29_light_staff=('staff','light',1.15),v29_flame_sword=('greatsword','fire',1.16),v29_titan_axe=('axe','light',.64),v29_thunder_spear=('spear','lightning',.9),v29_moon_bow=('bow','dark',.8),v29_divine_gun=('rifle','light',.72),v29_heaven_staff=('staff','light',.82))
def weapon(kind,el,p,sd):
    if kind=='sword':y=fit(sweep(.24,900*p,3600*p,.8,sd),.32*at(metal(2100*p,.5,9,sd),.05))
    elif kind=='greatsword':y=fit(sweep(.42,260*p,1500*p,1,sd,.8),.7*at(thump(58*p,.3,60),.2),.25*at(metal(980*p,.7,6,sd),.16))
    elif kind=='katana':y=fit(sweep(.15,2200*p,7000*p,.85,sd,.35),.4*at(metal(3300*p,.9,5,sd,.8),.03))
    elif kind=='axe':y=fit(sweep(.34,180*p,900*p,1,sd,.9),at(thump(50*p,.36,110,2.2),.18),.3*at(crack(.1,300,2400,sd),.18))
    elif kind=='spear':y=fit(sweep(.17,1400*p,4200*p,.8,sd,.3),.35*at(metal(1650*p,.45,11,sd),.1),.35*at(thump(95*p,.16),.09))
    elif kind=='bow':
        t=T(.4);y=fit(.9*pluck(132*p,.1,.6,.96)[:int(.4*SR)],.5*crack(.05,400,3000,sd),.75*at(sweep(.3,3200*p,1300*p,.8,sd,.25),.03))
    elif kind=='pistol':y=room(fit(crack(.09,500,9000,sd),.95*thump(82*p,.16,200,2.6),.22*at(metal(2600,.16,30,sd),.09)),.6,.35)
    elif kind=='rifle':
        t=T(.42);z=np.sin(TAU*np.cumsum(260*p+2100*p*np.exp(-t*17))/SR+1.4*np.sin(TAU*180*t))*np.exp(-t*8);y=room(fit(z,.6*thump(64*p,.25,160,2),.4*crack(.06,1500,11000,sd)),.8,.35)
    else:
        t=T(.55);z=np.sin(TAU*np.cumsum(420*p*(1+1.1*t/.55))/SR+1.8*np.sin(TAU*211*p*t))*np.sin(np.pi*(t/.55)**.6);y=fit(.6*z,.45*sweep(.5,700*p,3800*p,1,sd,.5),.3*at(bell(880*p,.05)[:int(.9*SR)],.24))
    return y if not el else fit(y,.55*at(elem(el,.5 if kind!='staff' else .7,sd+9,p),.04))
def step(mat,v):
    s=v*17+3;heel=thump(78+v*7,.09,40,1.1)
    if mat=='stone':return fit(.6*heel,.55*crack(.05,900,4200,s),.28*at(crack(.04,1800,6500,s+1),.055))
    if mat=='grass':return fit(.35*heel,.6*sweep(.13,2200,4200,1,s,.9),.25*grains(.12,7,1800,5200,s,120))
    if mat=='snow':return fit(.35*heel,.8*grains(.17,46,900,3400,s,150),.4*sweep(.16,1500,2600,1,s,.7))
    if mat=='leaves':return fit(.3*heel,.7*grains(.18,30,2200,8000,s,170),.35*sweep(.14,2600,5200,1,s,.8))
    if mat=='basalt':return fit(.9*heel,.45*crack(.07,300,2000,s),.35*grains(.13,12,500,2400,s,110),.12*at(elem('fire',.2,s),.03))
    if mat=='wood':return fit(.9*modal((190+v*9,410,760),(26,34,48),(1,.5,.25),.16,.3,s))
MATS=('stone','grass','snow','leaves','basalt','wood')
def seq(inst,ms,gap,d=.12,vol=.7):return fit(*[at(inst(hz(m),d)*vol,i*gap) for i,m in enumerate(ms)])
def coin(p=1.):return fit(.7*metal(2600*p,.35,14,3),.7*at(metal(3480*p,.45,11,4),.07))
UI=dict(
 tap=lambda:fit(.5*modal((720,1510),(60,80),(1,.4),.09,.25)),open=lambda:fit(.5*sweep(.22,500,1900,1,1,.7),.4*at(modal((523,784),(16,18),(1,.7),.3,.1),.06)),close=lambda:fit(.5*sweep(.2,1700,480,1,2,.7),.35*modal((392,),(22,),(1,),.2,.1)),
 error=lambda:fit(.6*modal((196,207),(12,13),(1,.9),.3,.2),.5*at(modal((165,174),(12,13),(1,.9),.35,.2),.13)),notify=lambda:seq(glass,(76,83),.11,.05,.5),quest=lambda:room(fit(seq(harp,(62,69,71,74),.08,.2,.8),.4*at(bell(hz(86),.1),.3)),.9,.3),
 quest_done=lambda:room(fit(seq(brass,(62,69,74),.13,.16,.55),.5*at(bell(hz(86),.3),.36),.4*thump(60,.3)),1.,.3),chat=lambda:seq(lambda f,d:modal((f,2*f),(30,40),(1,.3),.13,.1),(79,84),.07,.05,.5),dialog=lambda:.45*modal((310,640),(70,90),(1,.4),.05,.2),
 coin=lambda:coin(),buy=lambda:fit(coin(.9),.8*at(coin(1.1),.13),.35*at(thump(120,.12),.2)),sell=lambda:fit(.4*thump(120,.12),*[.6*at(coin(1.15-.05*i),.06+i*.07) for i in range(4)]),equip=lambda:fit(.5*metal(740,.35,13,5),.6*at(crack(.06,400,2600,6),.09),.4*at(metal(1180,.4,12,7),.1)),
 craft=lambda:room(fit(*[at(fit(.8*metal(880+90*i,.6,8,i),.6*thump(90,.14)),i*.27) for i in range(3)],.6*at(elem('fire',.5,8),.8),.5*at(glass(1046,.2),.95)),.8,.3),upgrade=lambda:room(fit(.7*metal(990,.6,7,2),.6*at(elem('light',.6,3),.12)),.9,.3),
 potion=lambda:fit(.5*modal((980,1720),(20,26),(1,.5),.18,.5),*[.6*at(modal((300+60*i,),(20,),(1,),.12,.05),.14+i*.1) for i in range(4)]),pickup=lambda:fit(.5*sweep(.14,900,2600,1,4,.6),.5*at(glass(1318,.05),.05)),gem=lambda:room(seq(glass,(84,88,91,96),.055,.06,.45),.8,.35),
 summon=lambda:room(fit(.7*elem('arcane',1.5,5),.6*at(drum('swell')[:int(1.6*SR)],0),.8*at(elem('light',1.,6),1.5),.8*at(thump(48,.6,80),1.5)),1.6,.4),
 levelup=lambda:room(fit(seq(brass,(62,66,69,74),.11,.2,.5),.5*at(brass(hz(78),.7),.46),.5*at(elem('light',.8,7),.42),.5*at(thump(55,.4),.46)),1.4,.35),
 victory=lambda:room(fit(seq(brass,(50+12,57+12,59+12,57+12),.2,.22,.5),*[.42*at(brass(hz(m),1.5),.86) for m in (62,66,69,74)],.4*at(choir(hz(74),1.4),.86),.8*at(drum('taiko'),0),at(drum('taiko'),.86),.5*at(drum('cym'),.86)),2.2,.4),
 defeat=lambda:room(fit(*[.5*at(lowstr(hz(m),.5),i*.45) for i,m in enumerate((57,53,50,45))],.45*at(choir(hz(57),1.6),1.3),.7*at(drum('gong')[:int(3*SR)],1.35)),2.4,.45),
 mute=lambda:.4*modal((440,),(40,),(1,),.08,.1))
WORLD=dict(
 armor_light=lambda:.4*fit(metal(2900,.12,38,1),.5*at(metal(3700,.1,44,2),.04)),armor_heavy=lambda:fit(.4*metal(900,.18,26,3),.3*at(metal(1450,.16,30,4),.05),.3*thump(110,.1)),dodge=lambda:fit(.8*sweep(.26,600,2800,1,5,.7),.3*at(sweep(.12,2600,1200,1,6,.5),.14)),
 chest=lambda:room(fit(.6*metal(620,.2,24,1),.6*at(voice(120,190,.45,((420,1.),(900,.5)),.9,.1,2),.1),.6*at(thump(80,.25),.5),.6*at(elem('light',.8,3),.55)),1.,.3),door=lambda:room(fit(.7*voice(62,88,1.1,((300,1.),(640,.6),(1300,.2)),1.,.3,5),1.*at(thump(46,.5,70,2.2),1.),.4*at(metal(410,.8,8,6),1.)),1.6,.4),
 gate=lambda:room(fit(.6*elem('dark',1.1,4),.5*at(elem('arcane',.8,5),.5),.8*at(thump(42,.7,60),1.05)),1.8,.45),portal=lambda:room(fit(.7*elem('arcane',1.1,8),.5*elem('wind',1.,9),.5*at(elem('light',.6,2),.9)),1.6,.4),
 hit_flesh=lambda:fit(.9*thump(92,.16,70),.6*crack(.07,300,2200,1)),hit_flesh2=lambda:fit(.9*thump(80,.18,80),.6*crack(.08,260,1800,2)),hit_metal=lambda:fit(.6*thump(110,.12),.6*metal(1320,.4,11,3),.3*crack(.05,1500,8000,4)),hit_stone=lambda:fit(.9*thump(70,.2,60),.6*grains(.2,22,400,2600,5,90)),hit_magic=lambda:fit(.5*thump(120,.14),.6*elem('arcane',.3,6,1.4)),
 crit=lambda:room(fit(thump(54,.4,150,2.6),.7*crack(.1,600,9000,7),.6*metal(1760,.7,6,8),.35*at(sweep(.2,4200,1500,1,9),.02)),.7,.3),block=lambda:room(fit(metal(560,.9,6,10),.6*metal(1230,.6,9,11),.7*thump(95,.18)),.6,.25),miss=lambda:.7*sweep(.2,1300,3800,1,12,.5),hero_hurt=lambda:fit(.8*thump(105,.14),.5*voice(250,170,.2,((700,1.),(1250,.7)),.2,.35,13)),hero_down=lambda:room(fit(.7*voice(280,120,.6,((650,1.),(1150,.6)),.2,.4,14),.8*at(thump(58,.4),.42),.3*at(metal(900,.4,12,15),.45)),.8,.3),
 heal=lambda:room(fit(*[.5*at(glass(hz(m),.25),i*.08) for i,m in enumerate((69,73,76,81))],.25*choir(hz(69),.5)),1.1,.4),shield=lambda:room(fit(.5*metal(480,1.,4,16),.5*choir(hz(57),.5),.4*elem('light',.5,17,.7)),.9,.35),debuff=lambda:room(fit(.7*elem('dark',.8,18),.3*bell(hz(54),.2)[:SR]),.9,.35),charge=lambda:fit(.6*elem('arcane',.8,19,.7),.4*drum('swell')[int(1.1*SR):]),telegraph=lambda:fit(.55*brass(hz(41),.45),.5*at(drum('swell')[int(1.3*SR):],0),.5*thump(48,.5,40)),slam=lambda:room(fit(1.1*drum('taiko')[:SR],.7*crack(.25,120,1800,20),.6*elem('fire',.9,21),.4*grains(.7,40,200,1500,22,50)),1.4,.35),phase=lambda:room(fit(drum('gong')[:int(2.4*SR)],.8*brass(hz(38),.8),.7*drum('taiko')),1.8,.4))
# ---- skills: every hero and ultimate pattern has a separate recipe ----
HERO=dict(knight=('slash','light'),berserker=('nova','fire'),rogue=('dash','dark'),archer=('rain','wind'),mage=('meteor','arcane'),cleric=('holy','light'),hx_spear=('wall','water'),hx_brawler=('quake','fire'),hx_thief=('dash','wind'),hx_hunter=('beam','wind'),hx_apprentice=('meteor','fire'),hx_nun=('holy','light'),hx_samurai=('dash','water'),hx_paladin=('pillar','light'),hx_gunner=('cannon','fire'),hx_druid=('vines','poison'),hx_valkyrie=('bolt','lightning'),hx_archmage=('stars','arcane'),hy_lancer=('vortex','water'),hy_berserker=('quake','fire'),hy_gunner=('bolt','lightning'),hy_alchemist=('flask','poison'),hy_engineer=('laser','arcane'),hy_healer=('holy','water'),hy_dragonknight=('breath','fire'),hy_icemage=('blizzard','ice'),hy_shadow=('vortex','dark'),hy_holypriest=('wings','light'),hy_dragonlord=('stars','fire'),hy_archangel=('dawn','light'))
def pattern(k,e,p,sd):
    E=lambda d=.8,q=1.:elem(e,d,sd,p*q)
    if k=='slash':return fit(sweep(.3,500*p,4200*p,.9,sd),.6*at(sweep(.26,700*p,5200*p,.9,sd+1),.16),.5*at(metal(1500*p,.8,6,sd),.2),.7*at(E(),.18))
    if k=='nova':return fit(*[.7*at(fit(thump(60*p,.3,100,2.),.7*E(.45,1+.15*i)),i*.17) for i in range(3)])
    if k=='dash':return fit(*[.7*at(sweep(.13,900*p*(1+.12*i),5200*p,.9,sd+i,.4),i*.075) for i in range(5)],.6*at(metal(2500*p,.5,9,sd),.36),.6*at(E(.5),.3))
    if k=='rain':return fit(*[.5*at(sweep(.2,3800*p,900*p,.9,sd+i,.3),.05+i*.06) for i in range(9)],*[.4*at(thump(120+9*i,.09),.24+i*.06) for i in range(9)],.5*E())
    if k=='meteor':return fit(.6*sweep(.62,2600*p,260*p,1,sd,.8),1.1*at(drum('taiko')[:SR],.56),.9*at(E(.8),.56),.5*at(crack(.2,150,2500,sd),.56))
    if k=='stars':return fit(*[fit(.45*at(sweep(.3,4200*p,500*p,1,sd+i),i*.17),.7*at(thump(70-6*i,.3,90,2),.28+i*.17),.5*at(E(.45,1+.2*i),.28+i*.17)) for i in range(4)])
    if k=='holy':return fit(*[.4*at(glass(hz(m)*p,.3),i*.07) for i,m in enumerate((74,78,81,86,90))],.5*choir(hz(62)*p,.8),.4*E(.7))
    if k=='wall':return fit(.8*metal(340*p,.9,5,sd),.9*E(.9),.7*thump(64*p,.3))
    if k=='quake':return fit(1.1*thump(40*p,.7,110,2.6),.8*at(grains(.8,60,130*p,1300*p,sd,42),.05),.6*E(.7),.5*crack(.2,100,1400,sd))
    if k=='beam':return fit(.4*sweep(.25,600,3500,1,sd),.7*at(sweep(.55,5200*p,900*p,1,sd,.3),.2),.6*at(E(.7),.2),.6*at(thump(90*p,.2),.2))
    if k=='cannon':return fit(1.2*thump(44*p,.6,240,3.),.9*crack(.18,200,5000,sd),.7*at(E(.8),.06),.4*at(sweep(.5,1800,300,1,sd),.1))
    if k=='pillar':return fit(.5*choir(hz(50)*p,.7),.9*at(drum('taiko')[:SR],.16),.8*at(metal(300*p,1.2,3.5,sd),.16),.6*at(E(),.16))
    if k=='vines':return fit(.8*grains(.9,46,160*p,900*p,sd,26,3),.6*E(.9),.4*voice(80,130,.7,((350,1.),(700,.5)),.9,.2,sd))
    if k=='bolt':return fit(.9*E(.7),1.*at(crack(.3,200,9000,sd),.04),.9*at(thump(50*p,.6,120,2.4),.05))
    if k=='vortex':
        y=fit(*[.6*at(sweep(.32,380*p*(1+.25*i),1500*p*(1+.25*i),1,sd+i,.6),i*.15) for i in range(5)]);return fit(y,.7*E(1.))
    if k=='flask':return fit(.5*sweep(.2,900,2200,1,sd),.7*at(grains(.15,24,2600,8000,sd,60),.2),.9*at(E(.8),.24),.6*at(thump(80,.2),.22))
    if k=='laser':
        t=T(.8);z=np.sin(TAU*620*p*t+5*np.sin(TAU*93*t))*np.minimum(1,t/.03)*np.exp(-t*2.2);return fit(.4*sweep(.2,400,3000,1,sd),.55*at(z,.15),.4*at(E(.6),.15))
    if k=='breath':return fit(.7*voice(70*p,48*p,1.1,((260,1.),(620,.7),(1500,.3)),.9,.5,sd,sub=.8),1.*at(E(1.1),.12),.5*at(sweep(1.,300,1400,1,sd,.9),.1))
    if k=='blizzard':return fit(.8*sweep(1.1,500*p,2600*p,1,sd,.6),.8*E(1.),.5*at(metal(2300*p,.8,5,sd,.8),.5))
    if k=='wings':return fit(*[.8*at(sweep(.24,220*p,760*p,1,sd+i,.9),i*.2) for i in range(3)],.5*choir(hz(66)*p,.7),.4*at(E(.6),.3))
    if k=='dawn':return fit(*[.34*choir(hz(m)*p,1.1) for m in (62,69,74)],.5*at(E(.9),.3),.6*at(drum('taiko')[:SR],.32),.35*at(brass(hz(74)*p,.6),.32))
    raise KeyError(k)
def skill(i,h,big=False):
    k,e=HERO[h];p=(.82+.06*(i%7)) if not big else (.66+.045*(i%7));y=pattern(k,e,p,100+i*5+(50 if big else 0))
    if not big:return room(y,.7,.22)[:int(1.15*SR)]
    return room(fit(.55*elem(e,.5,300+i,p*.8),.5*drum('swell')[int(1.4*SR):],at(y,.42),.8*at(drum('taiko'),.42),.35*at(drum('cym')[:2*SR],.42)),1.6,.35)[:int(2.5*SR)]
# ---- creatures: throat size, resonances, texture and element per species ----
MON=dict(imp=(420,.2,((900,1.),(1900,.8),(3300,.4)),.6,'fire'),golem=(48,.55,((180,1.),(420,.7),(900,.3)),1.,'stone'),wraith=(300,.6,((500,1.),(1500,.6),(2800,.5)),.15,'dark'),slime=(150,.25,((350,1.),(800,.8)),.2,'water'),bat=(1500,.14,((2600,1.),(4600,.8)),.5,'wind'),skeleton=(130,.25,((900,1.),(2100,.6)),.9,'bone'),goblin=(260,.24,((750,1.),(1500,.9),(2700,.4)),.7,None),mushroom=(105,.32,((300,1.),(650,.6)),.3,'poison'),icegolem=(56,.5,((240,1.),(560,.7),(2200,.3)),.9,'ice'),firewolf=(125,.42,((480,1.),(1050,.7),(2300,.4)),.9,'fire'),ent=(62,.6,((210,1.),(520,.8),(1100,.3)),1.,'wood'),darkknight=(92,.36,((330,1.),(780,.7),(1900,.4)),.5,'metal'),witch=(340,.4,((650,1.),(1250,.9),(2900,.5)),.35,'arcane'),lv_m=(150,.3,((560,1.),(1050,.7),(2400,.3)),.3,'fire'),lv_f=(235,.3,((680,1.),(1300,.7),(2700,.3)),.3,'metal'),thug=(120,.3,((500,1.),(950,.7),(2300,.3)),.5,'fire'))
def tex(e,d,sd):
    if e is None:return np.zeros(8)
    if e=='stone':return grains(d,34,160,1200,sd,60)
    if e=='bone':return grains(d,14,900,2600,sd,130)
    if e=='wood':return grains(d,26,180,900,sd,45)
    if e=='metal':return metal(700,d+.2,14,sd)
    return elem(e,d,sd)
def monster(k,act,i):
    f,d,form,r,e=MON[k];sd=700+i*11;q={'attack':0,'hurt':1,'die':2}[act]
    if act=='attack':y=fit(voice(f*.85,f*1.25,d,form,r,.25,sd,sub=.4 if f<140 else 0),.45*at(sweep(.18,500,2400,1,sd),d*.45),.4*at(tex(e,.3,sd),d*.3))
    elif act=='hurt':y=fit(voice(f*1.45,f*1.05,d*.6,form,r,.3,sd+3),.35*tex(e,.16,sd+3))
    else:y=room(fit(voice(f*1.25,f*.42,d*1.9,form,r,.4,sd+6,.02),.55*at(tex(e,.55,sd+6),d*.7),.5*at(thump(70 if f<140 else 110,.22),d*1.5)),.6,.25)
    return y
BOSS=dict(boss=(38,'fire',((150,1.),(360,.9),(820,.6),(1900,.25)),1.),g_sakura=(150,'wind',((420,1.),(980,.8),(2600,.5)),.3),g_sun=(74,'light',((330,1.),(720,.8),(1600,.3)),.6),g_pumpkin=(118,'fire',((520,1.),(1180,.9),(2500,.5)),.8),g_yeti=(52,'ice',((230,1.),(560,.9),(1300,.4)),.9),lk_king=(82,'arcane',((300,1.),(680,.8),(2100,.4)),.45),lk_queen=(190,'dark',((560,1.),(1240,.9),(2900,.5)),.45),g_sin=(44,'dark',((190,1.),(470,.9),(1050,.7),(2600,.4)),.8))
def boss(k,act,i):
    f,e,form,r=BOSS[k];sd=1500+i*13
    if act=='roar':
        y=fit(voice(f*.9,f*1.35,.7,form,r,.35,sd,.01,.9),at(voice(f*1.35,f*.6,1.2,form,r,.45,sd+1,.015,.9),.55),.5*at(elem(e,1.4,sd),.3),.6*at(drum('taiko'),.55))
        if k=='g_sin':y=fit(y,*[.28*at(voice(f*(2+.7*j),f*(1.5+.6*j),1.1,form,.4,.3,sd+j),.35+j*.05) for j in range(7)])
        return room(y,2.,.4)[:int(3*SR)]
    if act=='attack':return room(fit(voice(f,f*1.4,.45,form,r,.3,sd+4,0,.7),.5*at(sweep(.35,200,1300,1,sd,.8),.15),.4*at(elem(e,.4,sd),.2)),.8,.25)
    if act=='hurt':return fit(voice(f*1.5,f*1.1,.3,form,r,.3,sd+7,0,.5),.4*thump(80,.15))
    return room(fit(voice(f*1.4,f*.35,2.1,form,r,.45,sd+9,.02,1.),.7*at(elem(e,1.6,sd+3),.6),1.*at(drum('taiko'),1.7),.8*at(drum('gong')[:int(2.6*SR)],1.75)),2.2,.4)[:int(4*SR)]
def GROUPS():
    g={}
    g['ui']={k:f for k,f in UI.items()}
    w={f'step_{m}_{v}':(lambda m=m,v=v:step(m,v)) for m in MATS for v in range(3)};w.update(WORLD);g['world']=w
    g['weapon']={f'atk_{k}':(lambda a=a,i=i:weapon(*a,40+i*3)) for i,(k,a) in enumerate(WEAPONS.items())}
    g['skill']={f'skill_{h}':(lambda i=i,h=h:skill(i,h)) for i,h in enumerate(HERO)}
    g['ult']={f'ult_{h}':(lambda i=i,h=h:skill(i,h,True)) for i,h in enumerate(HERO)}
    g['monster']={f'{k}_{a}':(lambda k=k,a=a,i=i:monster(k,a,i)) for i,k in enumerate(MON) for a in ('attack','hurt','die')}
    g['boss']={f'{k}_{a}':(lambda k=k,a=a,i=i:boss(k,a,i)) for i,k in enumerate(BOSS) for a in ('roar','attack','hurt','die')}
    return g
# ---- ambience loops ----
def loopify(x,L):
    y=x[:,:L].copy();n=x.shape[1]-L;w=np.sqrt(np.linspace(0,1,n));y[:,:n]=y[:,:n]*w+x[:,L:]*w[::-1];return y
def bed(L,lo,hi,sd,slow=.12,depth=.6):
    n=L+2*SR;t=np.arange(n)/SR;out=[]
    for c in (0,1):
        g=rng(sd+c);m=1-depth/2+depth/2*sum(np.sin(TAU*slow*k*t+g.uniform(0,6))/k for k in (1,2.3,3.7))/1.6;out.append(filt(noise(n,sd+10+c),lo,hi,1)*np.clip(m,.05,2))
    return norm(np.array(out))
def sprinkle(x,make,n,sd,vol):
    g=rng(sd)
    for k in range(n):
        y=make(k,g);i=int(g.uniform(0,x.shape[1]-len(y)-1));p=g.uniform(.1,.9);v=vol*g.uniform(.35,1);x[0,i:i+len(y)]+=y*v*(1-p);x[1,i:i+len(y)]+=y*v*p
    return x
def chirp(k,g):
    t=T(.5);f=g.uniform(2300,4200);y=np.zeros(len(t))
    for j in range(int(g.integers(2,5))):
        a=int(j*.1*SR);m=T(.07);y[a:a+len(m)]+=np.sin(TAU*np.cumsum(f*(1+.25*np.sin(np.pi*m/.07)*g.choice([-1,1])))/SR)*np.sin(np.pi*m/.07)
    return y
AMB=dict(
 sakura=lambda L:sprinkle(sprinkle(bed(L,250,1500,1)*.42,chirp,12,2,.22),lambda k,g:grains(.6,16,2500,7000,k,120),6,3,.09),
 sun=lambda L:sprinkle(bed(L,500,2600,11)*.3,lambda k,g:.5*np.sin(TAU*4700*T(1.2))*(np.sin(TAU*31*T(1.2))>.2)*env(int(1.2*SR),.2,.3),9,12,.13),
 autumn=lambda L:sprinkle(sprinkle(bed(L,180,1100,21,.09,.9)*.6,lambda k,g:grains(1.1,40,2200,8000,k+50,150),12,22,.2),lambda k,g:voice(520,410,.35,((1100,1.),(1900,.8)),.9,.4,k),3,23,.1),
 snow=lambda L:fit2(bed(L,300,900,31,.07,1.)*.7,bed(L,1500,3800,33,.11,1.)*.16),
 lava=lambda L:sprinkle(sprinkle(fit2(bed(L,35,170,41,.1,.7)*.9,bed(L,300,1300,43,.2,.8)*.13),lambda k,g:modal((g.uniform(70,170),),(9,),(1,),.4,.02)*np.minimum(1,T(.4)/.06),26,44,.5),lambda k,g:grains(.5,14,900,4000,k,100),14,45,.14),
 wild=lambda L:sprinkle(bed(L,220,1300,51,.08,.8)*.5,chirp,4,52,.09),
 town=lambda L:sprinkle(sprinkle(bed(L,200,700,61,.3,.6)*.22,lambda k,g:voice(g.uniform(95,210),g.uniform(90,220),g.uniform(.12,.3),((500,1.),(1200,.5)),.1,.2,k),60,62,.075),lambda k,g:metal(g.uniform(700,1300),.5,9,k),4,63,.07),
 dungeon=lambda L:wet2(sprinkle(bed(L,40,220,71,.06,.7)*.5,lambda k,g:modal((g.uniform(900,2100),),(16,),(1,),.25,.05),9,72,.4)),
 fire=lambda L:sprinkle(bed(L,120,900,81,.5,.6)*.32,lambda k,g:grains(.3,9,1100,5200,k,130),46,82,.3),
 water=lambda L:sprinkle(bed(L,500,3000,91,.25,.4)*.3,lambda k,g:grains(.5,16,350,1500,k,26,6),40,92,.22))
def fit2(a,b):return a+b
def wet2(x):return reverb(x,3.5,2600,.7,9)
def ambience(k,secs=11):
    L=int(secs*SR);x=AMB[k](L);y=loopify(x[:,:L+2*SR],L);return y*.1/np.sqrt((y**2).mean())
